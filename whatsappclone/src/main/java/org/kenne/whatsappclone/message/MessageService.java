package org.kenne.whatsappclone.message;

import jakarta.persistence.EntityNotFoundException;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.kenne.whatsappclone.chat.Chat;
import org.kenne.whatsappclone.chat.ChatRepository;
import org.kenne.whatsappclone.file.FileStorageService;
import org.kenne.whatsappclone.file.FileType;
import org.kenne.whatsappclone.notification.Notification;
import org.kenne.whatsappclone.notification.NotificationService;
import org.kenne.whatsappclone.notification.NotificationType;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;

    private final ChatRepository chatRepository;

    private final MessageMapper mapper;

    private final FileStorageService fileStorageService;

    private final NotificationService notificationService;

    public void saveMessage(MessageRequest request) {

        final Chat chat = chatRepository.findById(request.getChatId())
                .orElseThrow(() -> new EntityNotFoundException(String.format("Chat with id %s not found", request.getChatId())));

        Message message = Message.builder()
                .chat(chat)
                .content(request.getContent())
                .type(request.getType())
                .senderId(request.getSenderId())
                .receiverId(request.getReceiverId())
                .state(MessageState.SENT)
                .build();

        messageRepository.save(message);

        Notification notification = Notification.builder()
                .chatId(request.getChatId())
                .messageType(request.getType())
                .content(request.getContent())
                .senderId(request.getSenderId())
                .receiverId(request.getReceiverId())
                .type(NotificationType.MESSAGE)
                .chatName(chat.getChatName(request.getSenderId()))
                .isTyping(false)
                .build();

        notificationService.sendNotification(request.getReceiverId(), notification);
    }

    public List<MessageResponse> findChatMessages(@NonNull String chatId) {
        return messageRepository.findMessagesByChatId(chatId)
                .stream()
                .map(mapper::toMessageResponse)
                .toList();
    }

    @Transactional
    public void setMessagesToSeenByChat(String chatId, Authentication authentication) {
        Chat chat = chatRepository.findById(chatId)
                .orElseThrow(() -> new EntityNotFoundException(String.format("Chat with id '%s' not found.", chatId)));

        final String recipientId = getRecipientId(chat, authentication);

        messageRepository.setMessagesToSeenByChat(chatId, MessageState.SEEN);

        Notification notification = Notification.builder()
                .chatId(chat.getId())
                .senderId(getSenderId(chat, authentication))
                .receiverId(recipientId)
                .type(NotificationType.SEEN)
                .build();

        notificationService.sendNotification(recipientId, notification);
    }

    public void uploadMediaMessage(String chatId, MultipartFile file, Authentication authentication) {
        Chat chat = chatRepository.findById(chatId)
                .orElseThrow(() -> new EntityNotFoundException(String.format("Chat with id %s not found", chatId)));

        final String senderId = getSenderId(chat, authentication);
        final String recipientId = getRecipientId(chat, authentication);

        final String filePath = fileStorageService.saveFile(file, senderId, FileType.MESSAGE_IMAGE);

        Message message = Message.builder()
                .chat(chat)
                .type(MessageType.IMAGE)
                .senderId(senderId)
                .receiverId(recipientId)
                .state(MessageState.SENT)
                .mediaFilePath(filePath)
                .build();

        messageRepository.save(message);

        Notification notification = Notification.builder()
                .chatId(chat.getId())
                .type(NotificationType.IMAGE)
                .senderId(senderId)
                .receiverId(recipientId)
                .messageType(MessageType.IMAGE)
                .chatName(chat.getTargetChatName(senderId))
                .media(fileStorageService.getFileContent(filePath, FileType.MESSAGE_IMAGE))
                .isTyping(false)
                .build();

        notificationService.sendNotification(recipientId, notification);
    }

    private String getSenderId(Chat chat, Authentication authentication) {
        if (chat.getSender().getId().equals(authentication.getName())) {
            return chat.getSender().getId();
        }

        return chat.getRecipient().getId();
    }

    private String getRecipientId(Chat chat, Authentication authentication) {
        if (chat.getSender().getId().equals(authentication.getName())) {
            return chat.getRecipient().getId();
        }

        return chat.getSender().getId();
    }
}
