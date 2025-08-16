package org.kenne.whatsappclone.notification;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.kenne.whatsappclone.common.TypingNotification;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
@Slf4j
public class NotificationController {

    private final NotificationService notificationService;

    @MessageMapping("/chat.typing")
    public void typing(TypingNotification notification) {
        log.info("Typing notification received from {} to {}", notification.senderId(), notification.receiverId());

        notificationService.sendNotification(
                notification.receiverId(),
                Notification.builder()
                        .type(notification.type())
                        .chatId(notification.chatId())
                        .senderId(notification.senderId())
                        .receiverId(notification.receiverId())
                        .build()
        );
    }
}
