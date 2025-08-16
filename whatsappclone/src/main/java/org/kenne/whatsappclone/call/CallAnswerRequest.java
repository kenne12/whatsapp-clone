package org.kenne.whatsappclone.call;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CallAnswerRequest {

    private String chatId;

    private String callerId;

    private String receiverId;

    private Object answer;  // RTCSessionDescription
}