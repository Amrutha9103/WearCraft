package com.wearcraft.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** What the Contact page sends. */
public record ContactRequest(
        @NotNull(message = "Please enter your name.")
        @Size(min = 2, max = 100, message = "Name must be 2 to 100 characters.")
        String name,

        @NotNull(message = "Please enter a valid email address.")
        @Size(max = 150, message = "Email is too long.")
        @Pattern(regexp = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", message = "Please enter a valid email address.")
        String email,

        @NotNull(message = "Please enter a subject.")
        @Size(min = 3, max = 150, message = "Subject must be 3 to 150 characters.")
        String subject,

        @NotNull(message = "Please write a message.")
        @Size(min = 10, max = 2000, message = "Message must be 10 to 2000 characters.")
        String message) {

    public ContactRequest {
        name = trim(name);
        email = trim(email);
        subject = trim(subject);
        message = trim(message);
    }

    private static String trim(String text) {
        return text == null ? null : text.trim();
    }
}
