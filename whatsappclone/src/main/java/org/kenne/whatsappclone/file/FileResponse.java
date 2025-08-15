package org.kenne.whatsappclone.file;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.InputStream;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FileResponse {
    private InputStream inputStream;
    private String contentType;
    private long size;
}