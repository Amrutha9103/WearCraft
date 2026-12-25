package com.wearcraft.backend.dto;

import java.time.Instant;

import com.wearcraft.backend.entity.User;

/** User details that are safe to send to the website. The password hash is never included. */
public record UserResponse(Long id, String name, String email, Instant joined) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getCreatedAt());
    }
}
