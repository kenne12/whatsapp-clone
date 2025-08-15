package org.kenne.whatsappclone.config;

import org.kenne.whatsappclone.file.FileType;

import java.util.Map;

public record BucketConfig(Map<FileType, String> cloud, Map<FileType, String> legacy) {

}
