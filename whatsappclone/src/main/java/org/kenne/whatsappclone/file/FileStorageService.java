package org.kenne.whatsappclone.file;

import org.springframework.lang.NonNull;
import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {

    String saveFile(@NonNull MultipartFile sourceFile, @NonNull String senderId, FileType fileType);

    byte[] getFileContent(@NonNull String filePath, FileType fileType);

}
