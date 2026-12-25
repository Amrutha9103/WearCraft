package com.wearcraft.backend.dto;

import java.util.List;

import com.wearcraft.backend.entity.OutfitCollection;

/** One collection with its outfits. */
public record CollectionResponse(Long id, String name, String description, String img, List<OutfitResponse> outfits) {

    public static CollectionResponse from(OutfitCollection c) {
        return new CollectionResponse(c.getId(), c.getName(), c.getDescription(), c.getImageUrl(),
            c.getOutfits().stream().map(OutfitResponse::from).toList());
    }
}
