package org.kenne.whatsappclone.chat;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatResponse {

    private String id;

    private String name;

    private long unreadCount;

    private String lastMessage;

    private LocalDateTime lastMessageTime;

    private String senderId;

    private String receiverId;

    private boolean isRecipientOnline;
}
