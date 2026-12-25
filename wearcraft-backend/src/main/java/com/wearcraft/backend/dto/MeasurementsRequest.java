package com.wearcraft.backend.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

/** The sizes that the size form sends, in inches. */
public record MeasurementsRequest(
        @NotNull(message = "Please enter your bust size.")
        @DecimalMin(value = "26", message = "Bust must be 26 to 60 inches.")
        @DecimalMax(value = "60", message = "Bust must be 26 to 60 inches.")
        @Digits(integer = 3, fraction = 2, message = "Please use at most 2 digits after the dot.")
        BigDecimal bust,

        @NotNull(message = "Please enter your waist size.")
        @DecimalMin(value = "20", message = "Waist must be 20 to 56 inches.")
        @DecimalMax(value = "56", message = "Waist must be 20 to 56 inches.")
        @Digits(integer = 3, fraction = 2, message = "Please use at most 2 digits after the dot.")
        BigDecimal waist,

        @NotNull(message = "Please enter your hip size.")
        @DecimalMin(value = "28", message = "Hips must be 28 to 66 inches.")
        @DecimalMax(value = "66", message = "Hips must be 28 to 66 inches.")
        @Digits(integer = 3, fraction = 2, message = "Please use at most 2 digits after the dot.")
        BigDecimal hips,

        @NotNull(message = "Please choose your height.")
        @DecimalMin(value = "48", message = "Height must be 4 feet to 6 feet 6 inches.")
        @DecimalMax(value = "78", message = "Height must be 4 feet to 6 feet 6 inches.")
        @Digits(integer = 3, fraction = 2, message = "Please use at most 2 digits after the dot.")
        BigDecimal height) {
}
