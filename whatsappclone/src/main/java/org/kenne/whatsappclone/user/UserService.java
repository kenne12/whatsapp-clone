package org.kenne.whatsappclone.user;

import org.kenne.whatsappclone.user.response.UserResponse;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface UserService {

    List<UserResponse> getAllUsersExceptSelf(Authentication authentication);
}
