import {
    AfterViewChecked,
    ChangeDetectorRef,
    Component,
    ElementRef,
    EventEmitter,
    inject,
    OnDestroy,
    OnInit,
    signal,
    ViewChild
} from '@angular/core';
import {ChatListComponent} from "../../components/chat-list/chat-list.component";
import {KeycloakService} from "../../utils/keycloak/keycloak.service";
import {AsyncPipe, DatePipe, NgIf} from "@angular/common";
import {PickerComponent} from "@ctrl/ngx-emoji-mart";
import {FormControl, ReactiveFormsModule} from "@angular/forms";
import {EmojiData} from "@ctrl/ngx-emoji-mart/ngx-emoji";

import SockJS from "sockjs-client";

import * as Stomp from "stompjs";
import {Notification} from "./notification";
import {debounceTime, distinctUntilChanged, tap} from "rxjs";
import {toSignal} from "@angular/core/rxjs-interop";
import {environment} from "../../../environments/environment";
import {VideoCallService} from "../../utils/services/video-call.service";
import {ChatService, MessageService} from "../../services/services";
import {ChatResponse} from "../../services/models/chat-response";
import {MessageResponse} from "../../services/models/message-response";
import {MessageRequest} from "../../services/models/message-request";
import {VideoCallComponent} from "../../components/video-call/video-call.component";
import {IncomingCallComponent} from "../../components/incoming-call/incoming-call.component";
import {filter, map} from "rxjs/operators";
import {CallState} from "../../models/call-state";
import {OutgoingCallComponent} from "../../components/outgoing-call/outgoing-call.component";
import {ChatHeaderComponent} from "../../components/chat-header/chat-header.component";


@Component({
    selector: "app-main",
    imports: [
        ChatListComponent,
        DatePipe,
        PickerComponent,
        ReactiveFormsModule,
        VideoCallComponent,
        IncomingCallComponent,
        NgIf,
        AsyncPipe,
        OutgoingCallComponent,
        ChatHeaderComponent,
    ],
    templateUrl: './main.component.html',
    styleUrl: './main.component.scss'
})
export class MainComponent implements OnInit, OnDestroy, AfterViewChecked {

    private keyCloakService = inject(KeycloakService);
    private chatService = inject(ChatService);
    private messageService = inject(MessageService);
    private videoCallService = inject(VideoCallService);

    private cdr = inject(ChangeDetectorRef);

    public chats = signal<ChatResponse[]>([]);

    public chatMessages = signal<MessageResponse[]>([]);

    public selectedChat: ChatResponse | undefined;

    public showEmoji = signal<boolean>(false);

    public messageFormControl = new FormControl<string>("");

    private typingTimeout: any;

    private socketClient: any = null;
    private notificationSubscription: any = null;
    public callState$ = this.videoCallService.callState$;
    public currentCall$ = this.videoCallService.currentCall$;

    public callerName = toSignal(this.currentCall$.pipe(
        filter(Boolean),
        map(callData => callData.callerName!)
    ));

    public callState = toSignal<CallState>(this.callState$.pipe(
        filter(state => state !== null),
        map(state => state)
    ));

    private onScrollEventEmitter = new EventEmitter<void>();

    // private scrollableDiv = viewChild<HTMLDivElement>("scrollableDiv");

    @ViewChild("scrollableDiv") scrollableDiv!: ElementRef<HTMLDivElement>;

    public notificationSignal = toSignal(
        this.messageFormControl.valueChanges.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            tap(() => this.sendTypingNotification())
        )
    )

    constructor() {

    }

    ngOnInit(): void {
        this.initWebSocket();
        this.getAllChats();

        this.videoCallService.onCallAccepted.subscribe(({chatId, callerId, answer}) => {
            if (chatId?.length || callerId?.length || answer) {
                this.socketClient.send('/app/chat.call.answer', {}, JSON.stringify({
                    chatId: chatId,
                    callerId: callerId,
                    receiverId: this.keyCloakService.userId,
                    answer
                }));
            }
        });

        this.onScrollEventEmitter.subscribe(() => this.scrollBottom());
    }

    ngAfterViewChecked(): void {
        // this.scrollBottom();
    }

    ngOnDestroy(): void {
        if (this.socketClient !== null) {
            this.socketClient.disconnect();
            this.notificationSubscription.unsubscribe();
            this.socketClient = null;
        }
        this.onScrollEventEmitter.unsubscribe();
    }

    private getAllChats() {
        this.chatService.getChatsByReceiverId()
            .subscribe(chats => this.chats.set(chats));
    }

    public logout() {
        this.keyCloakService.logout()
            .then();
    }

    public userProfile() {
        this.keyCloakService.accountManagement()
            .then();
    }

    public onSelectChat(chatResponse: ChatResponse) {
        if (this.chatMessages().length === 0 || this.selectedChat?.id !== chatResponse.id) {
            this.selectedChat = chatResponse;
            this.getAllChatMessages(chatResponse.id as string);
            this.setMessagesToSeen();
            this.selectedChat.unreadCount = 0;
            this.onScrollEventEmitter.emit();
        }
    }

    private getAllChatMessages(chatId: string) {
        this.messageService.findChatMessages({"chat-id": chatId})
            .subscribe(messages => this.chatMessages.set(messages));
    }

    private setMessagesToSeen() {
        this.messageService.setMessagesToSeenByChat({
            "chat-id": this.selectedChat!.id as string,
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
                        "chat-id": this.selectedChat!.id as string,
                        body: {
                            "file": file,
                        }
                    }).subscribe({
                        next: () => {
                            const message: MessageResponse = {
                                content: "📸 Attachment",
                                state: "SENT",
                                type: "IMAGE",
                                chatId: this.selectedChat!.id as string,
                                senderId: this.getSenderId(),
                                receiverId: this.getReceiverId(),
                                createdAt: new Date().toString(),
                                media: [mediaLines]
                            };
                            this.chatMessages.update((messages) => [...messages, message]);
                            this.onScrollEventEmitter.emit();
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
        this.messageFormControl.setValue(this.messageFormControl.value! + emoji.native);
    }

    public onClick() {
        this.setMessagesToSeen();
        this.onScrollEventEmitter.emit();
    }

    public sendMessage() {
        if (this.messageFormControl.value?.length) {
            const messageRequest: MessageRequest = {
                senderId: this.getSenderId(),
                receiverId: this.getReceiverId(),
                content: this.messageFormControl.value,
                type: "TEXT",
                chatId: this.selectedChat!.id as string
            };

            this.messageService.saveMessage({
                body: messageRequest
            }).subscribe({
                next: () => {
                    const messageResponse: MessageResponse = {
                        content: this.messageFormControl.value!,
                        state: "SENT",
                        type: "TEXT",
                        chatId: this.selectedChat!.id as string,
                        senderId: this.getSenderId(),
                        receiverId: this.getReceiverId(),
                        createdAt: new Date().toString()
                    };
                    this.selectedChat = {...this.selectedChat, lastMessage: messageResponse.content};

                    this.chatMessages.update((messages) => [...messages, messageResponse]);

                    this.messageFormControl.setValue("");
                }
            });
            this.onScrollEventEmitter.emit();
        }
    }

    private sendTypingNotification() {
        if (this.typingTimeout) {
            clearTimeout(this.typingTimeout);
        }

        if (this.selectedChat && this.messageFormControl.value!.length) {
            this.socketClient.send("/app/chat.typing", {}, JSON.stringify({
                chatId: this.selectedChat!.id,
                senderId: this.keyCloakService.keycloak.tokenParsed?.sub,
                receiverId: this.getReceiverId(),
                type: "WRITING"
            }));
        }

        this.typingTimeout = setTimeout(() => {
            if (this.selectedChat) {
                this.socketClient.send("/app/chat.typing", {}, JSON.stringify({
                    chatId: this.selectedChat!.id,
                    senderId: this.keyCloakService.keycloak.tokenParsed?.sub,
                    receiverId: this.getReceiverId(),
                    type: "STOPPED_WRITING"
                }));
            }
        }, 3000);
    }

    public onKeyDown(event: KeyboardEvent) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            this.sendMessage();
        }
    }

    private getSenderId(): string {
        if (this.selectedChat!.senderId === this.keyCloakService.userId) {
            return this.selectedChat!.senderId as string;
        }

        return this.selectedChat!.receiverId as string;
    }

    private getReceiverId(): string {
        if (this.selectedChat!.senderId === this.keyCloakService.userId) {
            return this.selectedChat!.receiverId as string;
        }

        return this.selectedChat!.senderId as string;
    }

    private initWebSocket() {
        if (this.keyCloakService.keycloak.tokenParsed?.sub) {
            const ws = new SockJS(`${ environment.serverUrl }/ws`);
            this.socketClient = Stomp.over(ws);
            this.videoCallService.setSocketClient(this.socketClient);

            const subUrl = `/user/${ this.keyCloakService.keycloak.tokenParsed?.sub }/chat`;

            this.socketClient.connect({
                "Authorisation": `Bearer ${ this.keyCloakService.keycloak.token }`,
            }, () => {
                this.notificationSubscription = this.socketClient.subscribe(subUrl, (message: any) => {
                    const notification: Notification = JSON.parse(message.body);
                    this.handleNotification(notification).then();
                }, () => {
                    console.log("Error while connecting to the server");
                });
            })
        }
    }

    private async handleNotification(notification: Notification) {
        if (!notification) return;

        if (this.selectedChat && this.selectedChat!.id === notification.chatId) {
            switch (notification.type) {
                case "MESSAGE":
                case "IMAGE":
                    const messageResponse: MessageResponse = {
                        content: notification.content,
                        state: "SEEN",
                        type: notification.messageType,
                        chatId: notification.chatId,
                        senderId: notification.senderId,
                        receiverId: notification.receiverId,
                        createdAt: new Date().toString(),
                        media: notification.media
                    };

                    this.selectedChat = {
                        ...this.selectedChat,
                        lastMessage: notification.type === "IMAGE" ? "📸 Attachment" : messageResponse.content,
                        isTyping: false
                    };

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
                case "STOPPED_WRITING":
                    this.chats.update(chats => chats.map(chat =>
                        chat.id === notification.chatId
                            ? {...chat, isTyping: notification.type === "WRITING"}
                            : chat
                    ));
                    break;
                case "CALL_OFFER":
                    await this.handleIncomingCall(notification).then();
                    break;
                case "CALL_ANSWER":
                    this.handleCallAnswer(notification).then();
                    break;
                case "CALL_ICE_CANDIDATE":
                    await this.handleIceCandidate(notification).then();
                    break;
                case "CALL_END":
                    this.videoCallService.endCall(false);
                    break;
            }
            this.selectedChat = {...this.selectedChat, isTyping: notification.type === "WRITING"};
        } else {
            const destChat = this.chats().find(c => c.id === notification.chatId);
            if (destChat && notification.type !== "SEEN") {
                switch (notification.type) {
                    case "MESSAGE":
                    case "IMAGE":
                        destChat.lastMessage = notification.type === "IMAGE" ? "📸 Attachment" : notification.content;
                        destChat.lastMessageTime = new Date().toString();
                        destChat.unreadCount! += 1;
                        break;
                    case "WRITING":
                    case "STOPPED_WRITING":
                        destChat.isTyping = notification.type === "WRITING";
                        break;
                    case "CALL_OFFER":
                        await this.handleIncomingCall(notification).then();
                        break;
                    case "CALL_ANSWER":
                        this.handleCallAnswer(notification).then();
                        break;
                    case "CALL_ICE_CANDIDATE":
                        await this.handleIceCandidate(notification).then();
                        break;
                    case "CALL_END":
                        this.videoCallService.endCall(false);
                        break;
                }

                this.chats.update((chats) => chats.map(chat =>
                    chat.id === destChat.id
                        ? {...destChat}
                        : chat
                ));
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

    private async handleIncomingCall(notification: Notification) {
        try {
            await this.videoCallService.handleIncomingCall(
                notification!.callData!,
                notification.offer
            );

            this.cdr.detectChanges();
        } catch (error) {
            console.error('Error handling incoming call:', error);
            this.videoCallService.endCall();
        }
    }

    private async handleCallAnswer(notification: Notification) {
        try {
            await this.videoCallService.handleAnswer(notification.answer);
        } catch (error) {
            console.error('Error handling call answer:', error);
        }
    }

    private async handleIceCandidate(notification: Notification) {
        try {
            await this.videoCallService.handleIceCandidate(notification.candidate);
        } catch (error) {
            console.error("Error handling ICE candidate :", error);
        }
    }

    public async startVideoCall() {
        if (!this.selectedChat) return;

        try {
            const offer = await this.videoCallService.startCall(
                this.getReceiverId(),
                this.selectedChat.id as string
            );

            this.cdr.detectChanges();

            this.socketClient.send("/app/chat.call.offer", {}, JSON.stringify({
                chatId: this.selectedChat.id,
                callerId: this.keyCloakService.userId,
                callerName: this.keyCloakService.fullName,
                receiverId: this.getReceiverId(),
                offer
            }));
        } catch (error) {
            console.error("Error starting video call:", error);
            this.videoCallService.endCall();
        }
    }

    private scrollBottom() {
        if (this.scrollableDiv) {
            const div = this.scrollableDiv.nativeElement;
            div.scrollTop = div.scrollHeight;
        }
    }
}
