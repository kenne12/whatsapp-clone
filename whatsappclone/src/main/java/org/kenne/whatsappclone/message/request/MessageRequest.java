package org.kenne.whatsappclone.message.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.kenne.whatsappclone.message.MessageType;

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
