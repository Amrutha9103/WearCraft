package com.wearcraft.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.OrderResponse;
import com.wearcraft.backend.dto.PlaceOrderRequest;
import com.wearcraft.backend.dto.RatingRequest;
import com.wearcraft.backend.service.OrderService;

import jakarta.validation.Valid;

/** Orders of the logged-in user. */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    /** Orders everything in the bag. Payment is a demo, so no money moves. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse place(@AuthenticationPrincipal Jwt token, @Valid @RequestBody PlaceOrderRequest request) {
        return orderService.place(userId(token), request);
    }

    /** Orders one saved design from a boutique, such as /api/orders/design?designId=5&boutiqueId=2. */
    @PostMapping("/design")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse placeDesign(@AuthenticationPrincipal Jwt token, @RequestParam Long designId,
            @RequestParam Long boutiqueId, @Valid @RequestBody PlaceOrderRequest request) {
        return orderService.placeDesign(userId(token), designId, boutiqueId, request);
    }

    /** The user gives 1 to 5 stars to the boutique of an order. */
    @PutMapping("/{orderId}/rating")
    public OrderResponse rate(@AuthenticationPrincipal Jwt token, @PathVariable Long orderId,
            @Valid @RequestBody RatingRequest request) {
        return orderService.rate(userId(token), orderId, request.stars());
    }

    @GetMapping
    public List<OrderResponse> history(@AuthenticationPrincipal Jwt token) {
        return orderService.history(userId(token));
    }

    private static Long userId(Jwt token) {
        return Long.valueOf(token.getSubject());
    }
}
