package com.wearcraft.backend.dto;

import java.util.Locale;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** What the Register page sends. */
public record RegisterRequest(
        @NotNull(message = "Please enter your name.")
        @Size(min = 2, max = 100, message = "Name must be 2 to 100 characters.")
        String name,

        @NotNull(message = "Please enter a valid email address.")
        @Size(max = 150, message = "Email is too long.")
        @Pattern(regexp = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", message = "Please enter a valid email address.")
        String email,

        @NotNull(message = "Password must be at least 8 characters.")
        @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters.")
        String password) {

    public RegisterRequest {
        name = name == null ? null : name.trim();
        email = email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    /** Keeps the password out of logs. */
    @Override
    public String toString() {
        return "RegisterRequest[email=" + email + "]";
    }
}
