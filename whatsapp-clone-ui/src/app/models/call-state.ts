import { CallType } from "./enums/call.enum";

export type CallState = 'idle' | 'calling' | 'receiving' | 'ongoing';

export interface CallData {
    callerId: string;
    callerName: string;
    receiverId: string;
    chatId: string;
    type: CallType;
}