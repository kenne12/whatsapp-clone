import { CallData } from "../../models/call-state";

export interface Notification {
    chatId?: string;
    content?: string;
    senderId?: string;
    receiverId?: string;
    chatName?: string;
    messageType?: 'TEXT' | 'IMAGE' | 'AUDIO' | 'VIDEO';
    type?: 'SEEN' | 'MESSAGE' | 'IMAGE' | 'AUDIO' | 'VIDEO' | 'WRITING' | 'STOPPED_WRITING' | 'CALL_OFFER' | 'CALL_ANSWER' | 'CALL_ICE_CANDIDATE' | "CALL_END" ;
    isTyping?: boolean;
    media?: Array<string>;
    candidate?: any;
    answer?: any;
    callData?: CallData;
    offer?: any;
}
