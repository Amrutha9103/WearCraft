package com.wearcraft.backend.dto;

/** The answer after register or login. The website sends the token back to prove who is logged in. */
public record AuthResponse(String token, UserResponse user) {
}
