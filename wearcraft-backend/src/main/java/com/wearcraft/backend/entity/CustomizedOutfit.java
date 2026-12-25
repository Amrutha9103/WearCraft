package com.wearcraft.backend.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.TreeMap;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.Table;

/**
 * A design made on the design page.
 * When a design is ordered, the order gets its own copy. So the user can change or delete the saved design later.
 */
@Entity
@Table(name = "customized_outfits")
public class CustomizedOutfit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id")
    private OutfitCategory category;

    private BigDecimal bust;

    private BigDecimal waist;

    private BigDecimal hips;

    private BigDecimal height;

    private BigDecimal totalPrice;

    /** A small photo of the dress form, as text that a web page can show. Empty when 3D did not work. */
    @Column(columnDefinition = "MEDIUMTEXT")
    private String picture;

    /** True for Saved Designs. False for the copy that belongs to an order. */
    private boolean saved;

    @CreationTimestamp
    private Instant createdAt;

    /** The picked choices by box position (1 to 8). A box where nothing is picked is missing. */
    @ElementCollection
    @CollectionTable(name = "design_choices", joinColumns = @JoinColumn(name = "design_id"))
    @MapKeyColumn(name = "position")
    private Map<Integer, DesignChoice> choices = new TreeMap<>();

    /** Needed by Hibernate. */
    protected CustomizedOutfit() {
    }

    public CustomizedOutfit(Long userId, OutfitCategory category, boolean saved) {
        this.userId = userId;
        this.category = category;
        this.saved = saved;
    }

    /** Puts in the picked choices and adds up the total. */
    public void setChoices(Map<Integer, DesignChoice> picked) {
        choices.clear();
        choices.putAll(picked);
        totalPrice = picked.values().stream().map(DesignChoice::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public void setSizes(UserMeasurements sizes) {
        bust = sizes.getBust();
        waist = sizes.getWaist();
        hips = sizes.getHips();
        height = sizes.getHeight();
    }

    public void setPicture(String picture) {
        this.picture = picture;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public OutfitCategory getCategory() {
        return category;
    }

    public BigDecimal getBust() {
        return bust;
    }

    public BigDecimal getWaist() {
        return waist;
    }

    public BigDecimal getHips() {
        return hips;
    }

    public BigDecimal getHeight() {
        return height;
    }

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public String getPicture() {
        return picture;
    }

    public boolean isSaved() {
        return saved;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Map<Integer, DesignChoice> getChoices() {
        return choices;
    }
}
