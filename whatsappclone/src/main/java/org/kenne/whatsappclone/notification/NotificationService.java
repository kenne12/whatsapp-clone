package org.kenne.whatsappclone.notification;

import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendNotification(
            @NonNull String userId,
            @NonNull Notification notification
    ) {
        log.info("Sending WS notification type {} to user {} from user {}", notification.getType(), userId, notification.getSenderId());

        messagingTemplate.convertAndSendToUser(
                userId,
                "/chat",
                notification
        );
    }
}
