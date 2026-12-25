package com.wearcraft.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.wearcraft.backend.entity.CustomizationOption;

/** Reads the colours, fabrics, necks, sleeves and laces. */
public interface CustomizationOptionRepository extends JpaRepository<CustomizationOption, Long> {

    /**
     * Choices for every outfit, plus any that are only for the given outfit.
     * Choices that do not suit the outfit are left out, such as a zari border on a western skirt.
     */
    @Query(nativeQuery = true, value = """
            SELECT o.* FROM customization_options o
            WHERE (o.category_id IS NULL OR o.category_id = :outfitId)
              AND NOT EXISTS (SELECT 1 FROM outfit_hidden_options h
                              WHERE h.category_id = :outfitId AND h.option_id = o.id)
            ORDER BY o.id
            """)
    List<CustomizationOption> findForOutfit(Long outfitId);
}
