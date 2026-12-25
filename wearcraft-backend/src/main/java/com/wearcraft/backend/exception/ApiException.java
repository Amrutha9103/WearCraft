package com.wearcraft.backend.exception;

import org.springframework.http.HttpStatus;

/** Thrown when a request cannot be done. Holds the HTTP status and a message for the user. */
public class ApiException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
