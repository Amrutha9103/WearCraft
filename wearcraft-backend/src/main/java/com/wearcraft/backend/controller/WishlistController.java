package com.wearcraft.backend.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.WishlistRequest;
import com.wearcraft.backend.service.WishlistService;

import jakarta.validation.Valid;

/** The wishlist of the logged-in user. Every answer is the whole list of names. */
@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<String> view(@AuthenticationPrincipal Jwt token) {
        return wishlistService.view(userId(token));
    }

    @PostMapping
    public List<String> add(@AuthenticationPrincipal Jwt token, @Valid @RequestBody WishlistRequest request) {
        return wishlistService.add(userId(token), request.names());
    }

    @DeleteMapping
    public List<String> remove(@AuthenticationPrincipal Jwt token, @RequestParam String name) {
        return wishlistService.remove(userId(token), name);
    }

    private static Long userId(Jwt token) {
        return Long.valueOf(token.getSubject());
    }
}
