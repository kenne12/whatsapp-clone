import { Component, inject, input, InputSignal, output, signal } from '@angular/core';
import { DatePipe } from "@angular/common";
import { KeycloakService } from "../../utils/keycloak/keycloak.service";
import { ChatService, UserService } from "../../services/services";
import { ChatResponse } from "../../services/models/chat-response";
import { UserResponse } from "../../services/models/user-response";


@Component({
    selector: 'app-chat-list',
    imports: [
        DatePipe
    ],
    templateUrl: './chat-list.component.html',
    styleUrl: './chat-list.component.scss'
})
export class ChatListComponent {

    private userService = inject(UserService);

    private chatService = inject(ChatService);

    private keyCloakService = inject(KeycloakService);

    public chats: InputSignal<ChatResponse[]> = input<ChatResponse[]>([]);

    public contacts = signal<UserResponse[]>([]);

    public selectedChat = input<ChatResponse | undefined>();

    public searchNewContact = signal(false);

    public chatSelected = output<ChatResponse>();

    public searchContact() {
        this.userService.getAllUsers().subscribe(users => {
            this.contacts.set(users);
            this.searchNewContact.set(true);
        });
    }

    public onChatClick(chat: ChatResponse) {
        this.chatSelected.emit(chat);
    }

    public wrapMessage(lastMessage: string | undefined): string {
        if (lastMessage && lastMessage.length <= 20) {
            return lastMessage;
        }
        return lastMessage?.length && lastMessage?.substring(0, 17) + "..." || "";
    }

    public onSelectContact(contact: UserResponse) {
        this.chatService.createChat({
            "sender-id": this.keyCloakService.userId,
            "receiver-id": contact.id!
        }).subscribe({
            next: (response) => {
                const chat: ChatResponse = {
                    id: response.response,
                    name: contact.firstName + " " + contact.lastName,
                    recipientOnline: contact.online,
                    unreadCount: 0,
                    lastMessage: "",
                    lastMessageTime: contact.lastSeen,
                    senderId: this.keyCloakService.userId,
                    receiverId: contact.id!
                };

                this.searchNewContact.set(false);
                this.chats().unshift(chat);

                this.chatSelected.emit(chat);
            }
        });
    }
}
