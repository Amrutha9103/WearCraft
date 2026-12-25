package com.wearcraft.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** The new quantity for a line in the bag. */
public record QuantityRequest(
        @NotNull(message = "Please choose a quantity.")
        @Min(value = 1, message = "Quantity must be 1 to 10.")
        @Max(value = 10, message = "Quantity must be 1 to 10.")
        Integer quantity) {
}
