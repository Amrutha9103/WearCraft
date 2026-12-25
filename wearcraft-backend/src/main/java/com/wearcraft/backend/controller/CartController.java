package com.wearcraft.backend.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.AddToCartRequest;
import com.wearcraft.backend.dto.CartResponse;
import com.wearcraft.backend.dto.QuantityRequest;
import com.wearcraft.backend.service.CartService;

import jakarta.validation.Valid;

/** The shopping bag of the logged-in user. Every answer is the whole bag with its new total. */
@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponse view(@AuthenticationPrincipal Jwt token) {
        return cartService.view(userId(token));
    }

    @PostMapping("/items")
    public CartResponse add(@AuthenticationPrincipal Jwt token, @Valid @RequestBody AddToCartRequest request) {
        return cartService.add(userId(token), request);
    }

    @PatchMapping("/items/{itemId}")
    public CartResponse changeQuantity(@AuthenticationPrincipal Jwt token, @PathVariable Long itemId,
            @Valid @RequestBody QuantityRequest request) {
        return cartService.changeQuantity(userId(token), itemId, request.quantity());
    }

    @DeleteMapping("/items/{itemId}")
    public CartResponse remove(@AuthenticationPrincipal Jwt token, @PathVariable Long itemId) {
        return cartService.remove(userId(token), itemId);
    }

    private static Long userId(Jwt token) {
        return Long.valueOf(token.getSubject());
    }
}
