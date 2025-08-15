package org.kenne.whatsappclone.message;

import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.kenne.whatsappclone.file.FileStorageService;
import org.kenne.whatsappclone.file.FileType;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MessageMapper {

    private final FileStorageService fileStorageService;

    public @NonNull MessageResponse toMessageResponse(@NonNull Message message) {
        return MessageResponse.builder()
                .id(message.getId())
                .content(message.getContent())
                .state(message.getState())
                .type(message.getType())
                .chatId(message.getChat().getId())
                .senderId(message.getSenderId())
                .receiverId(message.getReceiverId())
                .createdAt(message.getCreatedAt())
                .media(fileStorageService.getFileContent(message.getMediaFilePath(), FileType.MESSAGE_IMAGE))
                .build();
    }
}
