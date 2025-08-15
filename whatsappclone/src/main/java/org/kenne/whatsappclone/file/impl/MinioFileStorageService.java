package org.kenne.whatsappclone.file.impl;

import io.minio.*;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.kenne.whatsappclone.config.BucketConfig;
import org.kenne.whatsappclone.file.FileStorageService;
import org.kenne.whatsappclone.file.FileType;
import org.kenne.whatsappclone.file.FileUtils;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Profile;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.util.UUID;

@Service
@Slf4j
@Qualifier("minio")
@Profile("prod")
@RequiredArgsConstructor
public class MinioFileStorageService implements FileStorageService {

    private final MinioClient minioClient;

    private final BucketConfig bucketConfig;

    @PostConstruct
    public void init() {
        try {
            final boolean chatFilesBucketExists = minioClient.bucketExists(BucketExistsArgs.builder()
                    .bucket(bucketConfig.cloud().get(FileType.MESSAGE_IMAGE))
                    .build());

            final boolean userFilesBucketExists = minioClient.bucketExists(BucketExistsArgs.builder()
                    .bucket(bucketConfig.cloud().get(FileType.USER_IMAGE))
                    .build());

            if (!chatFilesBucketExists) {
                minioClient.makeBucket(MakeBucketArgs.builder()
                        .bucket(bucketConfig.cloud().get(FileType.MESSAGE_IMAGE))
                        .build());
                log.info("Bucket '{}' created successfully", bucketConfig.cloud().get(FileType.USER_IMAGE));
            }

            if (!userFilesBucketExists) {
                minioClient.makeBucket(MakeBucketArgs.builder()
                        .bucket(bucketConfig.cloud().get(FileType.USER_IMAGE))
                        .build());
                log.info("Bucket '{}' created successfully", bucketConfig.cloud().get(FileType.USER_IMAGE));
            }
        } catch (Exception e) {
            log.error("Error initializing MinIO bucket: {}", e.getMessage());
            throw new RuntimeException("Could not initialize MinIO storage", e);
        }
    }

    @Override
    public String saveFile(@NonNull MultipartFile sourceFile, @NonNull String senderId, FileType fileType) {
        try {
            final String fileExtension = FileUtils.getFileExtension(sourceFile.getOriginalFilename());

            final String objectName = String.format("%s/%s.%s",
                    senderId,
                    UUID.randomUUID(),
                    fileExtension
            );

            ObjectWriteResponse objectWriteResponse = minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketConfig.cloud().get(fileType))
                            .object(objectName)
                            .stream(new ByteArrayInputStream(sourceFile.getBytes()), sourceFile.getSize(), -1)
                            .contentType(sourceFile.getContentType())
                            .build()
            );

            return objectWriteResponse.object();
        } catch (Exception e) {
            log.error("Error uploading file to MinIO: {}", e.getMessage());
            return null;
        }
    }

    @Override
    public byte[] getFileContent(@NonNull String objectName, FileType fileType) {
        try {
            GetObjectResponse response = minioClient.getObject(
                    GetObjectArgs.builder()
                            .bucket(bucketConfig.cloud().get(fileType))
                            .object(objectName)
                            .build()
            );

            return response.readAllBytes();

        } catch (Exception e) {
            log.error("Error retrieving file from MinIO: {}", e.getMessage());
            return null;
        }
    }
}
