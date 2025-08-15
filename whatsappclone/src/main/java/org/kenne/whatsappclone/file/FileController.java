package org.kenne.whatsappclone.file;

import io.swagger.v3.oas.annotations.Parameter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
@Slf4j
public class FileController {

    private final FileStorageService fileStorageService;

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<String> uploadFile(
            @Parameter(description = "The file to upload")
            @RequestParam("file") MultipartFile file,
            @RequestParam("senderId") String senderId
    ) {
        try {
            String filePath = fileStorageService.saveFile(file, senderId, FileType.MESSAGE_IMAGE);
            if (filePath != null) {
                return ResponseEntity.ok(filePath);
            }
            return ResponseEntity.internalServerError().body("Failed to upload file");
        } catch (Exception e) {
            log.error("Error uploading file: {}", e.getMessage());
            return ResponseEntity.internalServerError().body("Error uploading file: " + e.getMessage());
        }
    }

    @GetMapping()
    public ResponseEntity<InputStreamResource> getFileContent(
            @RequestParam(value = "fileName", required = true) String fileName
    ) {
        try {
            byte[] fileContent = fileStorageService.getFileContent(fileName, FileType.MESSAGE_IMAGE);

            if (fileContent != null) {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.IMAGE_JPEG);
                headers.setContentDispositionFormData("attachment", fileName);

                return ResponseEntity.ok()
                        .headers(headers)
                        .body(new InputStreamResource(new ByteArrayInputStream(fileContent)));
            }

            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error retrieving file: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
}
