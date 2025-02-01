package org.kenne.whatsappclone.common;

import org.kenne.whatsappclone.notification.NotificationType;

public record TypingNotification(
        String chatId,
        String senderId,
        String receiverId,
        NotificationType type) {
}
