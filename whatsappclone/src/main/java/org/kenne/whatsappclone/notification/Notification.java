package org.kenne.whatsappclone.notification;

import lombok.*;
import org.kenne.whatsappclone.call.CallData;
import org.kenne.whatsappclone.message.MessageType;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
public class Notification {

    private String chatId;

    private String content;

    private String senderId;

    private String receiverId;

    private String chatName;

    private MessageType messageType;

    private NotificationType type;

    private byte[] media;

    private boolean isTyping;

    private Object offer;

    private CallData callData;

    private Object answer;

    private Object candidate;
}
