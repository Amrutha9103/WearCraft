package com.wearcraft.backend.dto;

import java.math.BigDecimal;

import com.wearcraft.backend.entity.Product;

/** One ready-made outfit for the Shop page. */
public record ProductResponse(Long id, String name, String collection, BigDecimal price, String img) {

    public static ProductResponse from(Product p) {
        return new ProductResponse(p.getId(), p.getName(), p.getCategory().getCollection().getName(),
            p.getPrice(), p.getImageUrl());
    }
}
