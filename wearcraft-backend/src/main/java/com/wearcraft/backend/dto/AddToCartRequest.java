package com.wearcraft.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** What "Add to Cart" sends. There is no price here, because the server looks it up. */
public record AddToCartRequest(
        @NotNull(message = "Please choose a product.")
        Long productId,

        @NotNull(message = "Please choose a size.")
        @Pattern(regexp = "S|M|L|XL", message = "Size must be S, M, L or XL.")
        String size,

        @NotNull(message = "Please choose a quantity.")
        @Min(value = 1, message = "Quantity must be 1 to 10.")
        @Max(value = 10, message = "Quantity must be 1 to 10.")
        Integer quantity) {
}
