package com.wearcraft.backend.entity;

import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/** One row of the "collections" table: Indian Wear, Western Wear or Korean Wear. */
@Entity
@Table(name = "collections")
public class OutfitCollection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String description;

    private String imageUrl;

    @OneToMany(mappedBy = "collection")
    @OrderBy("id")
    private List<OutfitCategory> outfits;

    public Long getId() {
        return id;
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

    public List<OutfitCategory> getOutfits() {
        return outfits;
    }
}
