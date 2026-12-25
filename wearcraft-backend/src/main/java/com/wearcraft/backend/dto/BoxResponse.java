package com.wearcraft.backend.dto;

import java.util.List;

import com.wearcraft.backend.entity.OptionType;
import com.wearcraft.backend.entity.OutfitBox;

/** One box on the design page with all its choices. When soldByMetre is true, prices are for 1 metre. */
public record BoxResponse(int position, String label, OptionType type, boolean soldByMetre, Long firstOptionId,
        List<OptionResponse> options) {

    public static BoxResponse from(OutfitBox box, List<OptionResponse> options) {
        return new BoxResponse(box.getPosition(), box.getLabel(), box.getOptionType(),
            box.getOptionType().isSoldByMetre(), box.getFirstOptionId(), options);
    }
}
