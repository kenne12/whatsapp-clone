package org.kenne.whatsappclone.call;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CallOfferRequest {

    private String chatId;

    private String callerId;

    private String callerName;

    private String receiverId;

    private Object offer;  // RTCSessionDescription

    private CallType type;
}
