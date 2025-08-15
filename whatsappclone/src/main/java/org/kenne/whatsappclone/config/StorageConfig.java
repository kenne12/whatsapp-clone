package org.kenne.whatsappclone.config;

import io.minio.MinioClient;
import org.kenne.whatsappclone.file.FileType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Map;

@Configuration
public class StorageConfig {

    @Value("${minio.endpoint}")
    private String endpoint;

    @Value("${minio.access-key}")
    private String accessKey;

    @Value("${minio.secret-key}")
    private String secretKey;

    @Value("${minio.bucket.chat-files}")
    private String chatFilesBucket;

    @Value("${minio.bucket.user-profile}")
    private String userProfileBucket;

    @Value("${application.file.upload.chat-files-output-path}")
    private String legacyChatFilesOutputPath;

    @Value("${application.file.upload.media-output-path}")
    private String legacyUserProfileOutputPath;

    @Bean
    public MinioClient minioClient() {
        return MinioClient.builder()
                .endpoint(endpoint)
                .credentials(accessKey, secretKey)
                .build();
    }

    @Bean
    public BucketConfig bucketConfig() {
        return new BucketConfig(
                Map.of(
                        FileType.MESSAGE_IMAGE, this.chatFilesBucket,
                        FileType.USER_IMAGE, this.userProfileBucket
                ),
                Map.of(
                        FileType.MESSAGE_IMAGE, this.legacyChatFilesOutputPath,
                        FileType.USER_IMAGE, this.legacyUserProfileOutputPath
                )
        );
    }

}
