package com.wearcraft.backend.dto;

import java.math.BigDecimal;

import com.wearcraft.backend.entity.CartItem;

/** One line in the bag. */
public record CartItemResponse(Long id, Long productId, String name, String size, int quantity,
        BigDecimal price, BigDecimal lineTotal, String img) {

    public static CartItemResponse from(CartItem i) {
        return new CartItemResponse(i.getId(), i.getProduct().getId(), i.getProduct().getName(), i.getSizeLabel(),
            i.getQuantity(), i.getUnitPrice(), i.getLineTotal(), i.getProduct().getImageUrl());
    }
}
