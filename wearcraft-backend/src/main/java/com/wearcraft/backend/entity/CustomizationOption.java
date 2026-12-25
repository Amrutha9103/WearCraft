package com.wearcraft.backend.entity;

import java.math.BigDecimal;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** One choice, such as Puff sleeves, with the extra price it adds. */
@Entity
@Table(name = "customization_options")
public class CustomizationOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private OptionType optionType;

    private String name;

    /** Only colours have a hex code, such as #8b1838. */
    private String hexCode;

    private BigDecimal priceAdjustment;

    /** Empty means the choice is for every outfit. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private OutfitCategory category;

    public Long getId() {
        return id;
    }

    public OptionType getOptionType() {
        return optionType;
    }

    public String getName() {
        return name;
    }

    public String getHexCode() {
        return hexCode;
    }

    public BigDecimal getPriceAdjustment() {
        return priceAdjustment;
    }

    public OutfitCategory getCategory() {
        return category;
    }
}
