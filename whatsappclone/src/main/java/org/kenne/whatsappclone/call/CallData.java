package org.kenne.whatsappclone.call;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CallData {

    private String callerId;

    private String callerName;

    private String receiverId;

    private String chatId;

    private CallType type;  // "video" or "audio"
}