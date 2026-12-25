package com.wearcraft.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** The delivery form. Payment is only a demo, so no card or UPI details are ever sent. */
public record PlaceOrderRequest(
        @NotNull(message = "Please enter your name.")
        @Size(min = 2, max = 100, message = "Name must be 2 to 100 characters.")
        String name,

        @NotNull(message = "Please enter a 10-digit mobile number.")
        @Pattern(regexp = "[6-9][0-9]{9}", message = "Please enter a 10-digit mobile number.")
        String phone,

        @NotNull(message = "Please enter your address.")
        @Size(min = 5, max = 255, message = "Address must be 5 to 255 characters.")
        String address,

        @NotNull(message = "Please enter your city.")
        @Size(min = 2, max = 100, message = "City must be 2 to 100 characters.")
        String city,

        @NotNull(message = "Please enter a 6-digit pincode.")
        @Pattern(regexp = "[1-9][0-9]{5}", message = "Please enter a 6-digit pincode.")
        String pincode,

        @NotNull(message = "Please choose a payment method.")
        @Pattern(regexp = "COD|DEMO_CARD|DEMO_UPI", message = "Please choose a payment method.")
        String paymentMethod) {

    public PlaceOrderRequest {
        name = trim(name);
        phone = trim(phone);
        address = trim(address);
        city = trim(city);
        pincode = trim(pincode);
    }

    private static String trim(String text) {
        return text == null ? null : text.trim();
    }
}
