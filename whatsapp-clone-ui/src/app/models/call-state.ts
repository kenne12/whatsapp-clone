export type CallState = 'idle' | 'calling' | 'receiving' | 'ongoing';

export interface CallData {
    callerId: string;
    callerName: string;
    receiverId: string;
    chatId: string;
    type: 'video' | 'audio';
}