package com.wearcraft.backend.dto;

import java.math.BigDecimal;

import com.wearcraft.backend.entity.OutfitCategory;

/** One outfit that can be customized. */
public record OutfitResponse(Long id, String name, String description, String img, BigDecimal basePrice) {

    public static OutfitResponse from(OutfitCategory o) {
        return new OutfitResponse(o.getId(), o.getName(), o.getDescription(), o.getImageUrl(), o.getBasePrice());
    }
}
