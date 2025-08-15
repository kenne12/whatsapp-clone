package org.kenne.whatsappclone.chat;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.NamedQueries;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.kenne.whatsappclone.common.BaseAuditingEntity;
import org.kenne.whatsappclone.message.Message;
import org.kenne.whatsappclone.message.MessageState;
import org.kenne.whatsappclone.message.MessageType;
import org.kenne.whatsappclone.user.User;
import org.springframework.lang.Nullable;
import org.springframework.util.CollectionUtils;

import java.time.LocalDateTime;
import java.util.List;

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
            return String.format("%s %s", sender.getFirstName(), sender.getLastName());
        }

        return String.format("%s %s", recipient.getFirstName(), recipient.getLastName());
    }

    @Transient
    public String getTargetChatName(String senderId) {
        if (sender.getId().equals(senderId)) {
            return String.format("%s %s", sender.getFirstName(), sender.getLastName());
        }

        return String.format("%s %s", recipient.getFirstName(), recipient.getLastName());
    }

    @Transient
    public long getUnreadMessagesCount(final String senderId) {
        return messages.stream()
                .filter(message -> message.getReceiverId().equals(senderId))
                .filter(message -> message.getState() == MessageState.SENT)
                .count();
    }

    @Transient
    public @Nullable String getLastMessage() {
        if (CollectionUtils.isEmpty(messages)) {
            return null;
        }

        if (messages.getFirst().getType() != MessageType.TEXT) {
            return "Attachment";
        }

        return messages.getFirst().getContent();
    }

    @Transient
    public @Nullable LocalDateTime getLastMessageDate() {
        if (CollectionUtils.isEmpty(messages)) {
            return null;
        }

        return messages.getFirst().getCreatedAt();
    }
}
