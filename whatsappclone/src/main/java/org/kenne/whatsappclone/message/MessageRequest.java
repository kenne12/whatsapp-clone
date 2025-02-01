package org.kenne.whatsappclone.message;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageRequest {

    private String senderId;

    private String receiverId;

    private String content;

    private MessageType type;

    private String chatId;
}
