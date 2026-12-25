package com.wearcraft.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/** A boutique with its average rating, and the delivery date if the user orders today. */
public record BoutiqueResponse(Long id, String name, String city, String service, BigDecimal stars, long ratings,
        int deliveryDays, LocalDate deliveryDate) {
}
