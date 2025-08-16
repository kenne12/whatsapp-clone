package org.kenne.whatsappclone.chat.impl;

import lombok.RequiredArgsConstructor;
import org.kenne.whatsappclone.chat.Chat;
import org.kenne.whatsappclone.chat.ChatMapper;
import org.kenne.whatsappclone.chat.ChatRepository;
import org.kenne.whatsappclone.chat.dto.ChatResponse;
import org.kenne.whatsappclone.chat.ChatService;
import org.kenne.whatsappclone.user.User;
import org.kenne.whatsappclone.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatRepository chatRepository;

    private final UserRepository userRepository;

    private final ChatMapper chatMapper;

    @Transactional(readOnly = true)
    public List<ChatResponse> getChatsByReceiver(Authentication currentUser) {
        final String userId = currentUser.getName();

        return chatRepository.findChatsBySenderId(userId)
                .stream()
                .map(c -> chatMapper.toChatResponse(c, userId))
                .toList();
    }

    public String createChat(String senderId, String receiverId) {
        Optional<Chat> existingChat = chatRepository.findChatBySenderAndReceiver(senderId, receiverId);
        if (existingChat.isPresent()) {
            return existingChat.get().getId();
        }

        User sender = userRepository.findByPublicId(senderId)
                .orElseThrow(() -> new RuntimeException(String.format("User with id %s not found", senderId)));

        User receiver = userRepository.findByPublicId(receiverId)
                .orElseThrow(() -> new RuntimeException(String.format("User with id %s not found", receiverId)));

        Chat chat = new Chat();
        chat.setSender(sender);
        chat.setRecipient(receiver);

        return chatRepository.save(chat).getId();
    }
}
