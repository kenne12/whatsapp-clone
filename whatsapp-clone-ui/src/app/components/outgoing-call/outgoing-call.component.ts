import { Component, inject, input } from "@angular/core";
import { VideoCallService } from "../../utils/services/video-call.service";

@Component({
    selector: 'app-outgoing-call',
    standalone: true,
    templateUrl: './outgoing-call.component.html',
    styleUrls: ['./outgoing-call.component.scss']
})
export class OutgoingCallComponent {
    public receiverName = input.required<string>();
    private videoCallService = inject(VideoCallService);

    public getInitials(name: string): string {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase();
    }

    public cancelCall() {
        this.videoCallService.endCall(true);
    }
}