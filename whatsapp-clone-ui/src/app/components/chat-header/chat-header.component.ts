import { Component, input, output } from '@angular/core';
import { ChatResponse } from "../../services/models/chat-response";
import { CallType } from "../../models/enums/call.enum";

@Component({
    selector: "app-chat-header",
    imports: [],
    templateUrl: "./chat-header.component.html",
    styleUrl: "./chat-header.component.scss"
})
export class ChatHeaderComponent {
    public chat = input.required<ChatResponse>();

    public onCall = output<CallType>();

    public startVideoCall() {
        this.onCall.emit(CallType.Video);
    }

    public startAudioCall() {
        this.onCall.emit(CallType.Audio);
    }
}
