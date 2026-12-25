package com.wearcraft.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.MeasurementsRequest;
import com.wearcraft.backend.dto.MeasurementsResponse;
import com.wearcraft.backend.service.MeasurementsService;

import jakarta.validation.Valid;

/** The body sizes of the logged-in user. Everyone can see and change only their own. */
@RestController
@RequestMapping("/api/measurements")
public class MeasurementsController {

    private final MeasurementsService measurementsService;

    public MeasurementsController(MeasurementsService measurementsService) {
        this.measurementsService = measurementsService;
    }

    /** Answers 204 (no content) when the user has not saved any sizes yet. */
    @GetMapping
    public ResponseEntity<MeasurementsResponse> view(@AuthenticationPrincipal Jwt token) {
        return measurementsService.view(userId(token))
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping
    public MeasurementsResponse save(@AuthenticationPrincipal Jwt token,
            @Valid @RequestBody MeasurementsRequest request) {
        return measurementsService.save(userId(token), request);
    }

    private static Long userId(Jwt token) {
        return Long.valueOf(token.getSubject());
    }
}
