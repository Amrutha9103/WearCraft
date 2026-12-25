package com.wearcraft.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** The stars a user gives to the boutique of an order. */
public record RatingRequest(

        @NotNull(message = "Please choose 1 to 5 stars.")
        @Min(value = 1, message = "Please choose 1 to 5 stars.")
        @Max(value = 5, message = "Please choose 1 to 5 stars.")
        Integer stars) {
}
