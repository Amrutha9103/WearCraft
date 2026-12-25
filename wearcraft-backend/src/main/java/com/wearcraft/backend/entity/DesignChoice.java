package com.wearcraft.backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Embeddable;

/** What is picked in one box of a design. The name and price are copied, so old orders never change. */
@Embeddable
public class DesignChoice {

    private String label;

    private Long optionId;

    private String optionName;

    /** For cloth this is the price of 1 metre x the metres. */
    private BigDecimal price;

    /** Needed by Hibernate. */
    protected DesignChoice() {
    }

    public DesignChoice(String label, Long optionId, String optionName, BigDecimal price) {
        this.label = label;
        this.optionId = optionId;
        this.optionName = optionName;
        this.price = price;
    }

    public String getLabel() {
        return label;
    }

    public Long getOptionId() {
        return optionId;
    }

    public String getOptionName() {
        return optionName;
    }

    public BigDecimal getPrice() {
        return price;
    }
}
