package org.kenne.whatsappclone.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserSynchronizer {

    private final UserRepository userRepository;

    private final UserMapper userMapper;

    public void synchronizeUserWithIdp(@NonNull Jwt token) {
//        log.info("Synchronizing user with idp");
        getUserEmail(token).ifPresent(userEmail -> {
            //Optional<User> optUser = userRepository.findByEmail(userEmail);
            User user = userMapper.fromTokenAttributes(token.getClaims());

            //optUser.ifPresent(value -> user.setId(value.getId()));
            userRepository.save(user);
        });
    }

    private Optional<String> getUserEmail(Jwt token) {
        return Optional.ofNullable(token.getClaimAsString("email"));
    }
}
