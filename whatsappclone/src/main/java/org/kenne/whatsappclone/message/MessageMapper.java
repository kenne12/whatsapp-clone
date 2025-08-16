package org.kenne.whatsappclone.message;

import org.kenne.whatsappclone.file.FileUtils;
import org.kenne.whatsappclone.message.response.MessageResponse;
import org.springframework.stereotype.Service;

@Service
public class MessageMapper {
    public MessageResponse toMessageResponse(Message message) {
        return MessageResponse.builder()
                .id(message.getId())
                .content(message.getContent())
                .state(message.getState())
                .type(message.getType())
                .chatId(message.getChat().getId())
                .senderId(message.getSenderId())
                .receiverId(message.getReceiverId())
                .createdAt(message.getCreatedAt())
                .media(FileUtils.readFileFromLocation(message.getMediaFilePath()))
                .build();
    }
}
