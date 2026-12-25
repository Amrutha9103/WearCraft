package com.wearcraft.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import com.wearcraft.backend.entity.CustomizedOutfit;

/** A design with its picked choices. img is the photo of the outfit, picture is the photo of the dress form. */
public record SavedDesignResponse(Long id, Long outfitId, String outfit, String img, String picture, Instant date,
        BigDecimal total, List<ChoiceResponse> choices) {

    public static SavedDesignResponse from(CustomizedOutfit d) {
        List<ChoiceResponse> choices = d.getChoices().entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(e -> new ChoiceResponse(e.getKey(), e.getValue().getLabel(), e.getValue().getOptionId(),
                e.getValue().getOptionName(), e.getValue().getPrice()))
            .toList();
        return new SavedDesignResponse(d.getId(), d.getCategory().getId(), d.getCategory().getName(),
            d.getCategory().getImageUrl(), d.getPicture(), d.getCreatedAt(), d.getTotalPrice(), choices);
    }
}
