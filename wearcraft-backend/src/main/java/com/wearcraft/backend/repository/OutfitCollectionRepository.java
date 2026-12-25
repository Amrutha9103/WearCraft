package com.wearcraft.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.OutfitCollection;

/** Reads the three collections together with their outfits. */
public interface OutfitCollectionRepository extends JpaRepository<OutfitCollection, Long> {

    @EntityGraph(attributePaths = "outfits")
    List<OutfitCollection> findAllByOrderById();
}
