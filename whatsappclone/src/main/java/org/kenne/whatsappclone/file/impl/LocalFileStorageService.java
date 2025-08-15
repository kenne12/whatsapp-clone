package org.kenne.whatsappclone.file.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.kenne.whatsappclone.config.BucketConfig;
import org.kenne.whatsappclone.file.FileStorageService;
import org.kenne.whatsappclone.file.FileType;
import org.kenne.whatsappclone.file.FileUtils;
import org.springframework.context.annotation.Profile;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
@Slf4j
@Profile("!prod")
@RequiredArgsConstructor
public class LocalFileStorageService implements FileStorageService {

    private final BucketConfig bucketConfig;

    @Override
    public String saveFile(@NonNull MultipartFile sourceFile, @NonNull String senderId, @NonNull FileType fileType) {

        final String fileUploadSubPath = this.bucketConfig.legacy().get(fileType) + File.separator + senderId;
        return uploadFile(sourceFile, fileUploadSubPath);
    }

    @Override
    public byte[] getFileContent(@NonNull String filePath, FileType fileType) {
        return readFileFromLocation(filePath);
    }

    private static byte[] readFileFromLocation(String filePath) {
        if (StringUtils.isBlank(filePath)) {
            return new byte[0];
        }

        try {
            Path file = new File(filePath).toPath();
            return Files.readAllBytes(file);
        } catch (IOException e) {
            log.error("No file found at {}", filePath);
        }

        return new byte[0];
    }

    private String uploadFile(@NonNull MultipartFile sourceFile, @NonNull String fileUploadSubPath) {
        final String finalUploadPath = File.separator + fileUploadSubPath;

        File file = new File(finalUploadPath);
        if (!file.exists()) {
            boolean folderCreated = file.mkdirs();
            if (!folderCreated) {
                log.error("Unable to create folder {}", file.getAbsolutePath());
                return null;
            }
        }

        final String fileExtension = FileUtils.getFileExtension(sourceFile.getOriginalFilename());
        final var targetFilePath = finalUploadPath + File.separator + System.currentTimeMillis() + "." + fileExtension;

        Path targetPath = Paths.get(targetFilePath);
        try {
            Files.write(targetPath, sourceFile.getBytes());
            return targetFilePath;
        } catch (IOException e) {
            log.error("Unable to write file {}", e.getMessage());
            return null;
        }
    }

}
