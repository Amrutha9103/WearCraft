package com.wearcraft.backend.dto;

import java.math.BigDecimal;

import com.wearcraft.backend.entity.CustomizationOption;

/** One choice and the price it adds. */
public record OptionResponse(Long id, String name, String hexCode, BigDecimal price) {

    public static OptionResponse from(CustomizationOption o) {
        return new OptionResponse(o.getId(), o.getName(), o.getHexCode(), o.getPriceAdjustment());
    }
}
