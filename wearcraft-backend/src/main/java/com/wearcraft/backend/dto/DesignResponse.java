package com.wearcraft.backend.dto;

import java.math.BigDecimal;
import java.util.List;

/** What the design page needs for one outfit. */
public record DesignResponse(BigDecimal metres, List<BoxResponse> boxes) {
}
