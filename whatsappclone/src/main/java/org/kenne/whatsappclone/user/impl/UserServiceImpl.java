package org.kenne.whatsappclone.user.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.kenne.whatsappclone.user.UserMapper;
import org.kenne.whatsappclone.user.UserRepository;
import org.kenne.whatsappclone.user.UserService;
import org.kenne.whatsappclone.user.response.UserResponse;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public List<UserResponse> getAllUsersExceptSelf(Authentication authentication) {
        return userRepository.findAllUsersExceptSelf(authentication.getName())
                .stream()
                .map(userMapper::toUserResponse)
                .toList();
    }
}
