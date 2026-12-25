package com.wearcraft.backend.dto;

import java.math.BigDecimal;

import com.wearcraft.backend.entity.OrderItem;

/** One line of an order. design is empty for outfits from the Shop. */
public record OrderItemResponse(String name, String size, int quantity, BigDecimal price,
        BigDecimal lineTotal, String img, SavedDesignResponse design) {

    public static OrderItemResponse from(OrderItem i) {
        SavedDesignResponse design = i.getDesign() == null ? null : SavedDesignResponse.from(i.getDesign());
        String img = design != null ? design.img() : i.getProduct() == null ? null : i.getProduct().getImageUrl();
        return new OrderItemResponse(i.getItemName(), i.getSizeLabel(), i.getQuantity(), i.getUnitPrice(),
            i.getLineTotal(), img, design);
    }
}
