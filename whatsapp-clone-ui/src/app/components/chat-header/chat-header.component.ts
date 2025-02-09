import {Component, input, output} from '@angular/core';
import {ChatResponse} from "../../services/models/chat-response";

@Component({
    selector: 'app-chat-header',
    imports: [],
    templateUrl: './chat-header.component.html',
    styleUrl: './chat-header.component.scss'
})
export class ChatHeaderComponent {
    public chat = input.required<ChatResponse>();

    public onCall = output<void>();

    public startVideoCall() {
        this.onCall.emit();
    }
}
