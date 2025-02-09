import { Component, inject, input } from '@angular/core';
import { VideoCallService } from "../../utils/services/video-call.service";

@Component({
    selector: 'app-incoming-call',
    standalone: true,
    templateUrl: './incoming-call.component.html',
})
export class IncomingCallComponent {

    private videoCallService = inject(VideoCallService);

    public callerName = input.required<string>();

    public chatId = input.required<string>();

    public callerId = input.required<string>();

    public getInitials(name: string): string {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase();
    }

    public async acceptCall() {
        const answer = (await this.videoCallService.acceptIncomingCall()) as RTCSessionDescriptionInit;
        if (answer) {
            this.videoCallService.onCallAccepted.emit({
                chatId: this.chatId(),
                callerId: this.callerId(),
                answer
            });
        }
    }

    public rejectCall() {
        this.videoCallService.endCall(true);
    }
}