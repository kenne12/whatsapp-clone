package org.kenne.whatsappclone.chat;

import jakarta.persistence.*;
import lombok.*;
import org.kenne.whatsappclone.common.BaseAuditingEntity;
import org.kenne.whatsappclone.message.Message;
import org.kenne.whatsappclone.message.MessageState;
import org.kenne.whatsappclone.message.MessageType;
import org.kenne.whatsappclone.user.User;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "chat")
@NamedQueries({
        @NamedQuery(
                name = ChatConstants.FIND_CHATS_BY_SENDER_ID,
                query = "SELECT DISTINCT c FROM Chat c WHERE c.sender.id = :senderId OR c.recipient.id = :senderId ORDER BY createdAt DESC"
        ),
        @NamedQuery(
                name = ChatConstants.FIND_CHATS_BY_SENDER_ID_AND_RECIPIENT_ID,
                query = "SELECT DISTINCT c FROM Chat c WHERE (c.sender.id = :senderId AND c.recipient.id = :recipientId) OR (c.sender.id = :recipientId AND c.recipient.id = :senderId) ORDER BY createdAt DESC"
        )
})
public class Chat extends BaseAuditingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne
    @JoinColumn(name = "sender_id")
    private User sender;

    @ManyToOne
    @JoinColumn(name = "recipient_id")
    private User recipient;

    @OneToMany(mappedBy = "chat", fetch = FetchType.EAGER)
    @OrderBy("createdAt DESC")
    private List<Message> messages;

    @Transient
    public String getChatName(String senderId) {
        if (recipient.getId().equals(senderId)) {
            return sender.getFirstName() + " " + sender.getLastName();
        }
        return recipient.getFirstName() + " " + recipient.getLastName();
    }

    @Transient
    public String getTargetChatName(String senderId) {
        if (sender.getId().equals(senderId)) {
            return sender.getFirstName() + " " + sender.getLastName();
        }
        return recipient.getFirstName() + " " + recipient.getLastName();
    }

    @Transient
    public long getUnreadMessagesCount(final String senderId) {
        return messages.stream()
                .filter(message -> message.getReceiverId().equals(senderId))
                .filter(message -> message.getState() == MessageState.SENT)
                .count();
    }

    @Transient
    public String getLastMessage() {
        if (Objects.nonNull(messages) && !messages.isEmpty()) {
            if (messages.getFirst().getType() != MessageType.TEXT) {
                return "Attachment";
            }
            return messages.getFirst().getContent();
        }
        return null;
    }

    @Transient
    public LocalDateTime getLastMessageDate() {
        if (Objects.nonNull(messages) && !messages.isEmpty()) {
            return messages.getFirst().getCreatedAt();
        }
        return null;
    }
}
