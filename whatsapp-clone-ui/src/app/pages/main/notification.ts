export interface Notification {
    chatId?: string;
    content?: string;
    senderId?: string;
    receiverId?: string;
    chatName?: string;
    messageType?: 'TEXT' | 'IMAGE' | 'AUDIO' | 'VIDEO';
    type?: 'SEEN' | 'MESSAGE' | 'IMAGE' | 'AUDIO' | 'VIDEO' | 'WRITING' | 'STOPPED_WRITING';
    isTyping?: boolean;
    media?: Array<string>;
}