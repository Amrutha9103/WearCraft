package com.wearcraft.backend.dto;

import java.util.Map;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * A design to save. choices holds the id of the picked choice for each box position, such as {"1": 57}.
 * Prices are never sent: the backend works them out.
 */
public record SaveDesignRequest(

        @NotNull(message = "Please choose an outfit first.")
        Long outfitId,

        @NotNull(message = "Please choose something first.")
        @Size(min = 1, max = 8, message = "Please choose something first.")
        Map<Integer, Long> choices,

        /** A small JPEG photo of the dress form. It may be missing. */
        @Size(max = 300000, message = "The picture is too big.")
        @Pattern(regexp = "data:image/jpeg;base64,[A-Za-z0-9+/=]++", message = "The picture could not be read.")
        String picture) {
}
