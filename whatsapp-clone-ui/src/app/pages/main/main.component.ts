import {
    AfterViewChecked,
    Component,
    ElementRef,
    inject,
    OnDestroy,
    OnInit,
    signal,
    ViewChild,
    viewChild
} from '@angular/core';
import {ChatListComponent} from "../../components/chat-list/chat-list.component";
import {ChatService, MessageService} from "../../services/services";
import {ChatResponse} from "../../services/models/chat-response";
import {KeycloakService} from "../../utils/keycloak/keycloak.service";
import {MessageResponse} from "../../services/models/message-response";
import {DatePipe} from "@angular/common";
import {PickerComponent} from "@ctrl/ngx-emoji-mart";
import {FormControl, FormsModule} from "@angular/forms";
import {EmojiData} from "@ctrl/ngx-emoji-mart/ngx-emoji";
import {MessageRequest} from "../../services/models/message-request";

import SockJS from "sockjs-client";

import * as Stomp from "stompjs";
import {Notification} from "./notification";
import {toSignal} from "@angular/core/rxjs-interop";
import {debounceTime, distinctUntilChanged, of, tap} from "rxjs";

@Component({
    selector: 'app-main',
    imports: [
        ChatListComponent,
        DatePipe,
        PickerComponent,
        FormsModule
    ],
    templateUrl: './main.component.html',
    styleUrl: './main.component.scss'
})
export class MainComponent implements OnInit, OnDestroy, AfterViewChecked {

    private keyCloakService = inject(KeycloakService);
    private chatService = inject(ChatService);
    private messageService = inject(MessageService);

    public chats = signal<ChatResponse[]>([]);
    public chatMessages = signal<MessageResponse[]>([]);

    public selectedChat = signal<ChatResponse>({});
    public showEmoji = signal<boolean>(false);
    public messageContent = "";

    public messageFormControl = new FormControl<string>("");

    private typingTimeout: any;

    private socketClient: any = null;
    private notificationSubscription: any = null;

    // private scrollableDiv1 = viewChild<HTMLDivElement>("scrollableDiv");

    @ViewChild("scrollableDiv") scrollableDiv!: ElementRef<HTMLDivElement>;

    public obs = of(this.messageContent)
        .pipe(
            debounceTime(300),
            distinctUntilChanged(),
            tap((value) => {
                // send the message
                console.log("message", value);
            })
        ).subscribe();

    /*public sendMessageSignal = toSignal(
        this.messageFormControl.valueChanges.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            tap(() => {

            })
        )
    );*/

    constructor() {
    }

    ngAfterViewChecked(): void {
        this.scrollBottom();
    }

    ngOnDestroy(): void {
        if (this.socketClient !== null) {
            this.socketClient.disconnect();
            this.notificationSubscription.unsubscribe();
            this.socketClient = null;
        }
    }

    ngOnInit(): void {
        this.initWebSocket();
        this.getAllChats();
    }

    private getAllChats() {
        this.chatService.getChatsByReceiverId().subscribe(chats => {
            this.chats.set(chats);
        });
    }

    logout() {
        this.keyCloakService.logout()
            .then(() => console.log("logout"));
    }

    userProfile() {
        this.keyCloakService.accountManagement()
            .then(() => console.log("go to profile"));
    }

    public chatSelected(chatResponse: ChatResponse) {
        if (this.chatMessages().length === 0 || this.selectedChat().id !== chatResponse.id) {
            this.selectedChat.set({...chatResponse, unreadCount: 0});
            this.getAllChatMessages(chatResponse.id as string);
            this.setMessagesToSeen();
        }
    }

    private getAllChatMessages(chatId: string) {
        this.messageService.findChatMessages({'chat-id': chatId})
            .subscribe(messages => this.chatMessages.set(messages));
    }

    private setMessagesToSeen() {
        this.messageService.setMessagesToSeenByChat({
            'chat-id': this.selectedChat().id as string,
        }).subscribe({
            next: () => {
            }
        })
    }

    public isSelfMessage(message: MessageResponse) {
        return message.senderId === this.keyCloakService.userId;
    }

    public uploadMedia(target: EventTarget | null) {
        const file = this.extractFileFromTarget(target);
        if (file !== null) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (reader.result) {
                    const mediaLines = reader.result.toString().split(",")[1];
                    this.messageService.uploadMediaMessage({
                        "chat-id": this.selectedChat().id as string,
                        body: {
                            "file": file,
                        }
                    }).subscribe({
                        next: () => {
                            const message: MessageResponse = {
                                content: "Attachment",
                                state: 'SENT',
                                type: 'IMAGE',
                                chatId: this.selectedChat().id as string,
                                senderId: this.getSenderId(),
                                receiverId: this.getReceiverId(),
                                createdAt: new Date().toString(),
                                media: [mediaLines]
                            };
                            this.chatMessages.update((messages) => [...messages, message]);
                        }
                    });
                }
            }
            reader.readAsDataURL(file);
        }
    }

    private extractFileFromTarget(target: EventTarget | null): File | null {
        const htmlInputTarget = target as HTMLInputElement;
        if (target === null || htmlInputTarget.files === null) {
            return null;
        }
        return htmlInputTarget.files[0];
    }

    public onSelectEmojis(selectedEmoji: any) {
        const emoji: EmojiData = selectedEmoji.emoji;
        this.messageContent += emoji.native;
    }

    public onClick() {
        this.setMessagesToSeen();
    }

    public sendMessage() {
        if (this.messageContent?.length) {
            const messageRequest: MessageRequest = {
                senderId: this.getSenderId(),
                receiverId: this.getReceiverId(),
                content: this.messageContent,
                type: 'TEXT',
                chatId: this.selectedChat().id as string
            };

            this.messageService.saveMessage({
                body: messageRequest
            }).subscribe({
                next: () => {
                    const messageResponse: MessageResponse = {
                        content: this.messageContent,
                        state: 'SENT',
                        type: 'TEXT',
                        chatId: this.selectedChat().id as string,
                        senderId: this.getSenderId(),
                        receiverId: this.getReceiverId(),
                        createdAt: new Date().toString()
                    };
                    this.selectedChat.update((chat) => ({...chat, lastMessage: messageResponse.content}));

                    this.chatMessages.update((messages) => [...messages, messageResponse]);

                    this.messageContent = "";
                }
            })
        }
    }

    onKeyDown(event: KeyboardEvent) {
        if (this.typingTimeout) {
            clearTimeout(this.typingTimeout);
        }
        // Send WRITING notification

        if (this.selectedChat()) {
            this.socketClient.send("/app/chat.typing", {}, JSON.stringify({
                chatId: this.selectedChat().id,
                senderId: this.keyCloakService.keycloak.tokenParsed?.sub,
                receiverId: this.getReceiverId(),
                type: "WRITING"
            }));
        }

        // Set timeout to send STOPPED_WRITING after 2 seconds of no typing

        this.typingTimeout = setTimeout(() => {
            if (this.selectedChat()) {
                this.socketClient.send("/app/chat.typing", {}, JSON.stringify({
                    chatId: this.selectedChat().id,
                    senderId: this.keyCloakService.keycloak.tokenParsed?.sub,
                    receiverId: this.getReceiverId(),
                    type: "STOPPED_WRITING"
                }));
            }
        }, 6000);

        // if (event.key === "Enter" && !event.shiftKey) {
        //     event.preventDefault();
        //     this.sendMessage();
        // }
    }

    private getSenderId(): string {
        if (this.selectedChat().senderId === this.keyCloakService.userId) {
            return this.selectedChat().senderId as string;
        }

        return this.selectedChat().receiverId as string;
    }

    private getReceiverId(): string {
        if (this.selectedChat().senderId === this.keyCloakService.userId) {
            return this.selectedChat().receiverId as string;
        }

        return this.selectedChat().senderId as string;
    }

    private initWebSocket() {
        if (this.keyCloakService.keycloak.tokenParsed?.sub) {
            let ws = new SockJS('http://localhost:8080/ws');
            this.socketClient = Stomp.over(ws);

            const subUrl = `/user/${ this.keyCloakService.keycloak.tokenParsed?.sub }/chat`;

            this.socketClient.connect({
                "Authorisation": `Bearer ${ this.keyCloakService.keycloak.token }`,
            }, () => {
                this.notificationSubscription = this.socketClient.subscribe(subUrl, (message: any) => {
                    const notification: Notification = JSON.parse(message.body);
                    this.handleNotification(notification);
                }, () => {
                    console.log("Error while connecting to the server");
                });
            })
        }
    }

    private handleNotification(notification: Notification) {
        if (!notification) return;

        if (this.selectedChat() && this.selectedChat().id === notification.chatId) {
            switch (notification.type) {
                case "MESSAGE":
                case "IMAGE":
                    const messageResponse: MessageResponse = {
                        content: notification.content,
                        state: 'SEEN',
                        type: notification.messageType,
                        chatId: notification.chatId,
                        senderId: notification.senderId,
                        receiverId: notification.receiverId,
                        createdAt: new Date().toString(),
                        media: notification.media
                    };

                    if (notification.type === "IMAGE") {
                        this.selectedChat.update((chat) => ({
                                ...chat,
                                lastMessage: "Attachment",
                                isTyping: false
                            }
                        ));
                    } else {
                        this.selectedChat.update((chat) => ({
                            ...chat,
                            lastMessage: messageResponse.content,
                            isTyping: false
                        }));
                    }

                    this.chatMessages.update((messages) => [...messages, messageResponse]);
                    break;
                case "SEEN":
                    this.chatMessages.update((messages) => messages.map(item => ({
                            ...item,
                            state: "SEEN"
                        }))
                    );
                    break;
                case "WRITING":
                    this.chats.update(chats => chats.map(chat =>
                        chat.id === notification.chatId
                            ? {...chat, isTyping: true}
                            : chat
                    ));
                    break;
                case "STOPPED_WRITING":
                    this.chats.update(chats => chats.map(chat =>
                        chat.id === notification.chatId
                            ? {...chat, isTyping: false}
                            : chat
                    ));
                    break;
            }
            this.selectedChat.update((chat) => ({...chat, isTyping: notification.type === "WRITING"}));
        } else {
            const destChat = this.chats().find(c => c.id === notification.chatId);
            if (destChat && notification.type !== "SEEN") {
                if (notification.type === "MESSAGE") {
                    destChat.lastMessage = notification.content;
                } else if (notification.type === "IMAGE") {
                    destChat.lastMessage = "Attachment";
                } else if (notification.type === "WRITING") {
                    destChat.isTyping = true;
                } else if (notification.type === "STOPPED_WRITING") {
                    destChat.isTyping = false;
                }

                if (notification.type === "MESSAGE" || notification.type === "IMAGE") {
                    destChat.lastMessageTime = new Date().toString();
                    destChat.unreadCount! += 1;
                }
            } else if (notification.type === "MESSAGE") {
                const newChat: ChatResponse = {
                    id: notification.chatId,
                    name: notification.chatName,
                    recipientOnline: true,
                    unreadCount: 1,
                    lastMessage: notification.content,
                    lastMessageTime: new Date().toString(),
                    senderId: notification.senderId,
                    receiverId: notification.receiverId
                };
                this.chats.update((chats) => {
                    chats.unshift(newChat);
                    return chats;
                });
            }
        }
    }

    private scrollBottom() {
        if (this.scrollableDiv) {
            const div = this.scrollableDiv.nativeElement;
            div.scrollTop = div.scrollHeight;
        }
    }
}
