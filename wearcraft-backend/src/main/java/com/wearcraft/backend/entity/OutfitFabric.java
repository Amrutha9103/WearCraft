package com.wearcraft.backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** How many metres of cloth one outfit needs, such as 3 metres for an Anarkali. */
@Entity
@Table(name = "outfit_fabric")
public class OutfitFabric {

    /** The same number as the outfit's id. */
    @Id
    private Long categoryId;

    private BigDecimal metres;

    public Long getCategoryId() {
        return categoryId;
    }

    public BigDecimal getMetres() {
        return metres;
    }
}
