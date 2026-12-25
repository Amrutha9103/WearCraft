package com.wearcraft.backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** One of the 12 outfits that can be customized, such as Anarkali. */
@Entity
@Table(name = "outfit_categories")
public class OutfitCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "collection_id")
    private OutfitCollection collection;

    private String name;

    private String description;

    private String imageUrl;

    private BigDecimal basePrice;

    public Long getId() {
        return id;
    }

    public OutfitCollection getCollection() {
        return collection;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public BigDecimal getBasePrice() {
        return basePrice;
    }
}
