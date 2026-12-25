package com.wearcraft.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.OutfitCategory;

/** Reads the 12 outfits. */
public interface OutfitCategoryRepository extends JpaRepository<OutfitCategory, Long> {
}
