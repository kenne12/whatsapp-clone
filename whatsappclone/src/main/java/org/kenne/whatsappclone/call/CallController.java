package org.kenne.whatsappclone.call;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.kenne.whatsappclone.notification.Notification;
import org.kenne.whatsappclone.notification.NotificationService;
import org.kenne.whatsappclone.notification.NotificationType;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
@Slf4j
public class CallController {

    private final NotificationService notificationService;

    @MessageMapping("/chat.call.offer")
    public void handleCallOffer(CallOfferRequest request) {
        log.info("Call offer received: from {} to {} chat-id {}", request.getCallerId(), request.getReceiverId(), request.getChatId());

        notificationService.sendNotification(
                request.getReceiverId(),
                Notification.builder()
                        .type(NotificationType.CALL_OFFER)
                        .chatId(request.getChatId())
                        .senderId(request.getCallerId())
                        .receiverId(request.getReceiverId())
                        .offer(request.getOffer())
                        .callData(CallData.builder()
                                .callerId(request.getCallerId())
                                .callerName(request.getCallerName())
                                .receiverId(request.getReceiverId())
                                .chatId(request.getChatId())
                                .type(request.getType())
                                .build())
                        .build()
        );
    }

    @MessageMapping("/chat.call.answer")
    public void handleCallAnswer(CallAnswerRequest request) {
        log.info("Call answer received: from {} to {} chat-id {}", request.getReceiverId(), request.getCallerId(), request.getChatId());

        notificationService.sendNotification(
                request.getCallerId(),
                Notification.builder()
                        .type(NotificationType.CALL_ANSWER)
                        .chatId(request.getChatId())
                        .senderId(request.getReceiverId())
                        .receiverId(request.getCallerId())
                        .answer(request.getAnswer())
                        .build()
        );
    }

    @MessageMapping("/chat.call.ice-candidate")
    public void handleIceCandidate(IceCandidateRequest request) {
        log.info("ICE candidate received: from {} to {} chat-id {}", request.getSenderId(), request.getReceiverId(), request.getChatId());

        notificationService.sendNotification(
                request.getReceiverId(),
                Notification.builder()
                        .type(NotificationType.CALL_ICE_CANDIDATE)
                        .chatId(request.getChatId())
                        .senderId(request.getSenderId())
                        .receiverId(request.getReceiverId())
                        .candidate(request.getCandidate())
                        .build()
        );
    }

    @MessageMapping("/chat.call.end")
    public void handleCallEnd(CallEndRequest request) {
        log.info("Call end received: from {} to {} chat-id {}", request.getSenderId(), request.getReceiverId(), request.getChatId());

        notificationService.sendNotification(
                request.getReceiverId(),
                Notification.builder()
                        .type(NotificationType.CALL_END)
                        .chatId(request.getChatId())
                        .senderId(request.getSenderId())
                        .receiverId(request.getReceiverId())
                        .build()
        );
    }
}
