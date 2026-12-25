package com.wearcraft.backend.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One of the 8 boxes on the design page of an outfit, such as "Neckline" for an Anarkali. */
@Entity
@Table(name = "outfit_boxes")
public class OutfitBox {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long categoryId;

    /** 1 to 4 are on the left, 5 to 8 on the right. */
    private Integer position;

    private String label;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private OptionType optionType;

    /** The choice that is picked at the start. Empty means nothing is picked yet. */
    private Long firstOptionId;

    public Long getId() {
        return id;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public Integer getPosition() {
        return position;
    }

    public String getLabel() {
        return label;
    }

    public OptionType getOptionType() {
        return optionType;
    }

    public Long getFirstOptionId() {
        return firstOptionId;
    }
}
