package com.pillion.module.auth;

import com.pillion.common.AppException;
import com.pillion.common.DtoMapper;
import com.pillion.module.notification.NotificationService;
import com.pillion.module.user.User;
import com.pillion.module.user.UserRepository;
import com.pillion.module.user.UserRole;
import com.pillion.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;
    private final String ownerAdminEmail;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            NotificationService notificationService,
            @Value("${pillion.admin.owner-email:kaviarasudevs@gmail.com}") String ownerAdminEmail
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
        this.ownerAdminEmail = ownerAdminEmail.trim().toLowerCase();
    }

    @Transactional
    public Map<String, Object> register(AuthController.RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Passwords do not match.", "PASSWORD_MISMATCH");
        }

        String emailLower = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(emailLower)) {
            throw new AppException(HttpStatus.CONFLICT, "An account with this email already exists.", "EMAIL_EXISTS");
        }

        User user = new User();
        user.setUid("local:" + UUID.randomUUID());
        user.setFullName(request.fullName().trim());
        user.setEmail(emailLower);
        user.setPhone(request.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(emailLower.equals(ownerAdminEmail) ? UserRole.ADMIN : UserRole.PASSENGER);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return Map.of(
                "token", token,
                "user", DtoMapper.toUserDto(saved)
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> login(AuthController.LoginRequest request) {
        String emailLower = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(emailLower)
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "Invalid email or password.", "INVALID_CREDENTIALS"));

        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Invalid email or password.", "INVALID_CREDENTIALS");
        }

        if (user.isSuspended()) {
            throw new AppException(HttpStatus.FORBIDDEN, "Your account has been suspended by an administrator.", "ACCOUNT_SUSPENDED");
        }

        String token = jwtService.generateToken(user);
        return Map.of(
                "token", token,
                "user", DtoMapper.toUserDto(user)
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> currentSession(User user) {
        long unread = notificationService.countUnread(user.getId());
        return Map.of(
                "user", DtoMapper.toUserDto(user),
                "unreadNotifications", unread
        );
    }
}
