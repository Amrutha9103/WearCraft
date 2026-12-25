package com.wearcraft.backend.service;

import java.nio.charset.StandardCharsets;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.wearcraft.backend.dto.AuthResponse;
import com.wearcraft.backend.dto.LoginRequest;
import com.wearcraft.backend.dto.RegisterRequest;
import com.wearcraft.backend.dto.UserResponse;
import com.wearcraft.backend.entity.User;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.UserRepository;

/** The rules for register and login. */
@Service
public class AuthService {

    /** BCrypt can only use the first 72 bytes of a password. */
    private static final int BCRYPT_MAX_BYTES = 72;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, TokenService tokenService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password is too long. Please use a shorter one.");
        }
        if (userRepository.existsByEmail(request.email())) {
            throw emailTaken();
        }
        User user = new User(request.name(), request.email(), passwordEncoder.encode(request.password()));
        try {
            user = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            // Two people sent the same email at the same moment. MySQL refused the second one.
            throw emailTaken();
        }
        return answerFor(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
            .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
            // The same message for a wrong email and a wrong password, so it gives no hints.
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Wrong email or password. Please try again."));
        return answerFor(user);
    }

    public UserResponse currentUser(Long userId) {
        return userRepository.findById(userId)
            .map(UserResponse::from)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Please log in again."));
    }

    private AuthResponse answerFor(User user) {
        return new AuthResponse(tokenService.createToken(user), UserResponse.from(user));
    }

    private static ApiException emailTaken() {
        return new ApiException(HttpStatus.CONFLICT, "An account with this email already exists. Please log in.");
    }
}
