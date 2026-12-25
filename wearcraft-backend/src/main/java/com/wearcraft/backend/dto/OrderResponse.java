package com.wearcraft.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import com.wearcraft.backend.entity.CustomerOrder;
import com.wearcraft.backend.entity.DesignOrder;

/**
 * An order, for the confirmation page and the order history.
 * boutique, boutiqueCity, deliveryDate and stars are only for orders of a design. stars is empty until the user rates.
 */
public record OrderResponse(Long id, Instant date, String status, String paymentMethod, BigDecimal total,
        String name, String phone, String address, String city, String pincode, List<OrderItemResponse> items,
        String boutique, String boutiqueCity, LocalDate deliveryDate, Integer stars) {

    public static OrderResponse from(CustomerOrder o, DesignOrder d) {
        return new OrderResponse(o.getId(), o.getCreatedAt(), o.getStatus(), o.getPaymentMethod(), o.getTotalAmount(),
            o.getShippingName(), o.getShippingPhone(), o.getShippingAddress(), o.getShippingCity(),
            o.getShippingPincode(), o.getItems().stream().map(OrderItemResponse::from).toList(),
            d == null ? null : d.getBoutique().getName(), d == null ? null : d.getBoutique().getCity(),
            d == null ? null : d.getDeliveryDate(), d == null ? null : d.getStars());
    }
}
