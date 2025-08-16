package org.kenne.whatsappclone.call;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IceCandidateRequest {

    private String chatId;

    private String senderId;

    private String receiverId;

    private Object candidate;  // RTCIceCandidate
}
