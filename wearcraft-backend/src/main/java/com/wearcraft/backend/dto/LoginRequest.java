package com.wearcraft.backend.dto;

import java.util.Locale;

import jakarta.validation.constraints.NotBlank;

/** What the Login page sends. */
public record LoginRequest(
        @NotBlank(message = "Please enter your email.")
        String email,

        @NotBlank(message = "Please enter your password.")
        String password) {

    public LoginRequest {
        email = email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    /** Keeps the password out of logs. */
    @Override
    public String toString() {
        return "LoginRequest[email=" + email + "]";
    }
}
