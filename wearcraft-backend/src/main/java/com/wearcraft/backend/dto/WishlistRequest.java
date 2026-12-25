package com.wearcraft.backend.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The names of the outfits that got a heart. */
public record WishlistRequest(
    @NotEmpty(message = "Please choose an outfit.")
    @Size(max = 100, message = "These are too many outfits at once.")
    List<@NotNull(message = "Please choose an outfit.") String> names) {
}
