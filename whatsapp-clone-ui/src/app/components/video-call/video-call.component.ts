import { AfterViewInit, Component, ElementRef, inject, OnDestroy, ViewChild } from '@angular/core';
import { VideoCallService } from "../../utils/services/video-call.service";

@Component({
    selector: 'app-video-call',
    standalone: true,
    templateUrl: './video-call.component.html',
    imports: [],
})
export class VideoCallComponent implements OnDestroy, AfterViewInit {

    @ViewChild("localVideo") localVideo!: ElementRef<HTMLVideoElement>;
    @ViewChild("remoteVideo") remoteVideo!: ElementRef<HTMLVideoElement>;

    private videoCallService = inject(VideoCallService);

    public isVideoEnabled = true;
    public isAudioEnabled = true;

    ngAfterViewInit() {
        setTimeout(() => {
            const localStream = this.videoCallService.getLocalStream();
            const remoteStream = this.videoCallService.getRemoteStream();

            if (localStream && this.localVideo) {
                this.localVideo.nativeElement.srcObject = localStream;
            }

            if (remoteStream && this.remoteVideo) {
                this.remoteVideo.nativeElement.srcObject = remoteStream;
            }
        }, 500);
    }

    ngOnDestroy() {
        this.videoCallService.endCall(true);
    }

    public toggleVideo() {
        const videoTrack = this.videoCallService.getLocalStream()?.getVideoTracks()[0];

        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            this.isVideoEnabled = videoTrack.enabled;
        }
    }

    public toggleAudio() {
        const audioTrack = this.videoCallService.getLocalStream()?.getAudioTracks()[0];

        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            this.isAudioEnabled = audioTrack.enabled;
        }
    }

    public endCall() {
        this.videoCallService.endCall(true);
    }
}
