package com.wearcraft.backend.dto;

import java.math.BigDecimal;
import java.util.List;

import com.wearcraft.backend.entity.Cart;
import com.wearcraft.backend.entity.CartItem;

/** The whole bag. "count" is the number shown on the bag icon. */
public record CartResponse(List<CartItemResponse> items, int count, BigDecimal total) {

    public static CartResponse empty() {
        return new CartResponse(List.of(), 0, BigDecimal.ZERO);
    }

    public static CartResponse from(Cart cart) {
        return new CartResponse(
            cart.getItems().stream().map(CartItemResponse::from).toList(),
            cart.getItems().stream().mapToInt(CartItem::getQuantity).sum(),
            cart.getItems().stream().map(CartItem::getLineTotal).reduce(BigDecimal.ZERO, BigDecimal::add));
    }
}
