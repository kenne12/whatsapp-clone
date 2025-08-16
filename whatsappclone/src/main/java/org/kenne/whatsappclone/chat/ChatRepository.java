package org.kenne.whatsappclone.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRepository extends JpaRepository<Chat, String> {

    @Query(name = ChatConstants.FIND_CHATS_BY_SENDER_ID)
    List<Chat> findChatsBySenderId(@Param("senderId") String senderId);

    @Query(name = ChatConstants.FIND_CHATS_BY_SENDER_ID_AND_RECIPIENT_ID)
    Optional<Chat> findChatBySenderAndReceiver(@Param("senderId") String senderId, @Param("recipientId") String receiverId);
}
