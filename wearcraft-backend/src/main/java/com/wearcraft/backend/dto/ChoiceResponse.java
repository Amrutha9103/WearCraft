package com.wearcraft.backend.dto;

import java.math.BigDecimal;

/** What is picked in one box of a design, such as Neckline: Sweetheart. */
public record ChoiceResponse(int position, String label, Long optionId, String name, BigDecimal price) {
}
