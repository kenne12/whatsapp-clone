package org.kenne.whatsappclone.message;

import org.kenne.whatsappclone.message.request.MessageRequest;
import org.kenne.whatsappclone.message.response.MessageResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface MessageService {

    void saveMessage(MessageRequest request);

    List<MessageResponse> findChatMessages(String chatId);

    void setMessagesToSeenByChat(String chatId, Authentication authentication);

    void uploadMediaMessage(String chatId, MultipartFile file, Authentication authentication);
}