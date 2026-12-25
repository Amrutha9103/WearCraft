package com.wearcraft.backend.entity;

import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** What an order of a design has more than an order from the Shop: the boutique, the delivery date and the rating. */
@Entity
@Table(name = "design_orders")
public class DesignOrder {

    /** The same number as the order's id. */
    @Id
    private Long orderId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "boutique_id")
    private Boutique boutique;

    private LocalDate deliveryDate;

    /** 1 to 5 stars from the user. Empty until the user rates the boutique. */
    private Integer stars;

    /** Needed by Hibernate. */
    protected DesignOrder() {
    }

    public DesignOrder(Long orderId, Boutique boutique, LocalDate deliveryDate) {
        this.orderId = orderId;
        this.boutique = boutique;
        this.deliveryDate = deliveryDate;
    }

    public void setStars(Integer stars) {
        this.stars = stars;
    }

    public Long getOrderId() {
        return orderId;
    }

    public Boutique getBoutique() {
        return boutique;
    }

    public LocalDate getDeliveryDate() {
        return deliveryDate;
    }

    public Integer getStars() {
        return stars;
    }
}
