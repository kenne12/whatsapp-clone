package org.kenne.whatsappclone.chat;

import org.kenne.whatsappclone.chat.dto.ChatResponse;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface ChatService {

    List<ChatResponse> getChatsByReceiver(Authentication currentUser);

    String createChat(String senderId, String receiverId);
}
