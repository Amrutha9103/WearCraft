package com.wearcraft.backend.dto;

import java.util.Map;

/** Every error has the same shape. "errors" holds one message for each wrong field. */
public record ErrorResponse(String message, Map<String, String> errors) {

    public static ErrorResponse of(String message) {
        return new ErrorResponse(message, Map.of());
    }
}
