import { EventEmitter, inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { KeycloakService } from "../keycloak/keycloak.service";
import { CallData, CallState } from "../../models/call-state";
import { CallType } from "../../models/enums/call.enum";

@Injectable({
    providedIn: "root"
})
export class VideoCallService {

    private keycloakService = inject(KeycloakService);

    private peerConnection?: RTCPeerConnection;
    private localStream?: MediaStream;
    private remoteStream = new MediaStream();

    private callState = new BehaviorSubject<CallState>("idle");
    private currentCall = new BehaviorSubject<CallData | null>(null);

    private socketClient: any;

    private pendingOffer?: RTCSessionDescriptionInit;
    private pendingCallData?: CallData;

    public callState$ = this.callState.asObservable();
    public currentCall$ = this.currentCall.asObservable();

    public onCallAccepted = new EventEmitter<{
        chatId: string;
        callerId: string;
        answer: RTCSessionDescriptionInit;
    }>();

    constructor() {
        this.initializePeerConnection();
    }

    public setSocketClient(client: any) {
        this.socketClient = client;
    }

    private initializePeerConnection() {
        if (this.peerConnection) {
            this.peerConnection.close();
        }

        this.peerConnection = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        });

        this.peerConnection.ontrack = ({ streams: [stream] }) => {
            stream.getTracks().forEach(track => {
                this.remoteStream.addTrack(track);
            });
        };

        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                // Implémenter l'envoi du candidat ICE
            }
        };
    }

    private async releaseMediaStream() {
        if (this.localStream) {

            this.localStream.getTracks().forEach(track => {
                track.stop();
            });

            await new Promise(resolve => setTimeout(resolve, 500));

            this.localStream = undefined;
            console.log("✅ Flux média libéré avec succès !");
        } else {
            console.log("⚠️ Aucun flux média à libérer.");
        }
    }

    private async getMediaStream(callType: CallType): Promise<MediaStream> {
        try {
            console.log("📸 Détection des périphériques...");
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(d => d.kind === "videoinput");
            const audioDevices = devices.filter(d => d.kind === "audioinput");

            console.log('📸 Périphériques vidéo:', videoDevices);
            console.log('🎤 Périphériques audio:', audioDevices);

            await this.releaseMediaStream();

            const constraints: MediaStreamConstraints = {
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true
                },
                video: callType === CallType.Video ? {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    frameRate: { ideal: 30 }
                } : false
            };

            if (callType === CallType.Video) {
                let videoDevice: MediaDeviceInfo | undefined;
                if (navigator.userAgent.includes("Edg/132")) {
                    videoDevice = videoDevices.find(device => device.label.includes("FHD")) || videoDevices[0];
                } else if (navigator.userAgent.includes("Chrome/132.0.0")) {
                    videoDevice = videoDevices.find(device => device.label.includes("A54")) || videoDevices[0];
                } else {
                    videoDevice = videoDevices[0];
                }

                if (!videoDevice) throw new Error("❌ Aucune caméra détectée");
                console.log(`🎥 Utilisation de la caméra : ${ videoDevice.label }`);

                if (constraints.video && typeof constraints.video !== 'boolean') {
                    constraints.video.deviceId = { exact: videoDevice.deviceId };
                }
            }

            const audioDevice = audioDevices[0];
            if (audioDevice && constraints.audio && typeof constraints.audio !== 'boolean') {
                constraints.audio.deviceId = { exact: audioDevice.deviceId };
            }

            const stream = await navigator.mediaDevices.getUserMedia(constraints);

            this.localStream = stream;
            console.log(`✅ Flux média ${ callType } obtenu avec succès !`);
            return stream;

        } catch (error: any) {
            console.error("❌ Erreur lors de l'obtention du flux média:", error);

            if (error.name === "NotReadableError") {
                alert("⚠️ Le périphérique est déjà utilisé par une autre application !");
            } else if (error.name === "NotAllowedError") {
                alert("⚠️ Accès au périphérique refusé. Vérifiez vos permissions !");
            } else if (error.name === "OverconstrainedError") {
                alert("⚠️ Le périphérique sélectionné n'est pas disponible avec ces paramètres !");
            }

            throw error;
        }
    }

    public async startCall(receiverId: string, chatId: string, callType: CallType) {
        try {
            this.localStream = await this.getMediaStream(callType);

            this.localStream.getTracks().forEach(track => {
                this.peerConnection?.addTrack(track, this.localStream!);
            });

            const offer = await this.peerConnection?.createOffer({
                offerToReceiveAudio: true,
                offerToReceiveVideo: callType === CallType.Video
            });

            await this.peerConnection?.setLocalDescription(offer);

            const callData: CallData = {
                callerId: this.keycloakService.userId,
                callerName: this.keycloakService.fullName,
                receiverId,
                chatId,
                type: callType
            };

            this.currentCall.next(callData);
            this.callState.next('calling');

            return offer;
        } catch (error) {
            console.error('Error starting call:', error);
            this.endCall();
            throw error;
        }
    }

    public async handleIncomingCall(callData: CallData, offer: RTCSessionDescriptionInit) {
        try {
            this.pendingOffer = offer;
            this.pendingCallData = callData;

            this.currentCall.next(callData);
            this.callState.next("receiving");
        } catch (error) {
            console.error("Error handling incoming call:", error);
            this.endCall();
            throw error;
        }
    }

    public async acceptIncomingCall() {
        if (!this.pendingOffer || !this.pendingCallData) {
            throw new Error("No pending call to accept");
        }

        try {
            this.initializePeerConnection();

            await this.peerConnection?.setRemoteDescription(
                new RTCSessionDescription(this.pendingOffer)
            );

            this.localStream = await this.getMediaStream(this.pendingCallData.type as CallType);

            this.localStream.getTracks().forEach(track => {
                this.peerConnection?.addTrack(track, this.localStream!);
            });

            const answer = await this.peerConnection?.createAnswer();
            await this.peerConnection?.setLocalDescription(answer);

            this.callState.next("ongoing");

            this.pendingOffer = undefined;
            this.pendingCallData = undefined;

            return answer;
        } catch (error) {
            console.error("Error accepting call:", error);
            this.endCall();
            throw error;
        }
    }

    public async handleAnswer(answer: RTCSessionDescriptionInit) {
        try {
            await this.peerConnection?.setRemoteDescription(new RTCSessionDescription(answer));
            this.callState.next("ongoing");
        } catch (error) {
            console.error("Error handling answer:", error);
            this.endCall();
            throw error;
        }
    }

    public async handleIceCandidate(candidate: RTCIceCandidateInit) {
        try {
            if (this.peerConnection?.remoteDescription) {
                await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            }
        } catch (error) {
            console.error("Error handling ICE candidate:", error);
        }
    }

    public endCall(notifyPeer: boolean = false) {
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
            this.localStream = undefined;
        }

        this.remoteStream.getTracks().forEach(track => track.stop());

        if (this.peerConnection) {
            this.peerConnection.close();
        }

        const currentCallData = this.currentCall.value;

        if (currentCallData && this.socketClient && notifyPeer) {
            this.socketClient.send("/app/chat.call.end", {}, JSON.stringify({
                chatId: currentCallData.chatId,
                senderId: this.keycloakService.userId,
                receiverId: currentCallData.callerId === this.keycloakService.userId
                    ? currentCallData.receiverId
                    : currentCallData.callerId
            }));
        }

        this.callState.next("idle");
        this.currentCall.next(null);
        this.initializePeerConnection();
    }

    public getLocalStream() {
        return this.localStream;
    }

    public getRemoteStream() {
        return this.remoteStream;
    }
}
