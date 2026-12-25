package com.wearcraft.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.SaveDesignRequest;
import com.wearcraft.backend.dto.SavedDesignResponse;
import com.wearcraft.backend.service.DesignService;

import jakarta.validation.Valid;

/** The Saved Designs of the logged-in user. */
@RestController
@RequestMapping("/api/designs")
public class DesignController {

    private final DesignService designService;

    public DesignController(DesignService designService) {
        this.designService = designService;
    }

    @GetMapping
    public List<SavedDesignResponse> list(@AuthenticationPrincipal Jwt token) {
        return designService.list(userId(token));
    }

    @GetMapping("/{designId}")
    public SavedDesignResponse view(@AuthenticationPrincipal Jwt token, @PathVariable Long designId) {
        return designService.view(userId(token), designId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavedDesignResponse create(@AuthenticationPrincipal Jwt token,
            @Valid @RequestBody SaveDesignRequest request) {
        return designService.create(userId(token), request);
    }

    @PutMapping("/{designId}")
    public SavedDesignResponse change(@AuthenticationPrincipal Jwt token, @PathVariable Long designId,
            @Valid @RequestBody SaveDesignRequest request) {
        return designService.change(userId(token), designId, request);
    }

    @DeleteMapping("/{designId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt token, @PathVariable Long designId) {
        designService.delete(userId(token), designId);
    }

    private static Long userId(Jwt token) {
        return Long.valueOf(token.getSubject());
    }
}
