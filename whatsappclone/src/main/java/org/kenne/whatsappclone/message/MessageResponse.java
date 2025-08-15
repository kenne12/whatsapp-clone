package org.kenne.whatsappclone.message;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageResponse {

    private Long id;

    private String content;

    private MessageState state;

    private MessageType type;

    private String chatId;

    private String senderId;

    private String receiverId;

    private LocalDateTime createdAt;

    private byte[] media;
}
