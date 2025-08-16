package org.kenne.whatsappclone.chat;

import org.kenne.whatsappclone.chat.dto.ChatResponse;
import org.springframework.stereotype.Service;

@Service
public class ChatMapper {
    public ChatResponse toChatResponse(Chat c, String senderId) {
        return ChatResponse.builder()
                .id(c.getId())
                .name(c.getChatName(senderId))
                .unreadCount(c.getUnreadMessagesCount(senderId))
                .lastMessage(c.getLastMessage())
                .lastMessageTime(c.getLastMessageDate())
                .senderId(c.getSender().getId())
                .receiverId(c.getRecipient().getId())
                .isRecipientOnline(c.getRecipient().isOnline())
                .build();
    }
}
