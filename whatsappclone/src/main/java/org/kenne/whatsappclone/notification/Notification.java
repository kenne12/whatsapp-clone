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

     String chatId;

     String content;

     String senderId;

     String receiverId;

     String chatName;

     MessageType messageType;

     NotificationType type;

     byte[] media;

     boolean isTyping;

     Object offer;

     CallData callData;

     Object answer;

     Object candidate;
}
