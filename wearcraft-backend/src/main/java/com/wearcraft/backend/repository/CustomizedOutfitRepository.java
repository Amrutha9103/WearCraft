package com.wearcraft.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.CustomizedOutfit;

/** Reads and saves designs. */
public interface CustomizedOutfitRepository extends JpaRepository<CustomizedOutfit, Long> {

    /** The Saved Designs of one user. The newest comes first. */
    @EntityGraph(attributePaths = {"category", "choices"})
    List<CustomizedOutfit> findByUserIdAndSavedTrueOrderByIdDesc(Long userId);

    /** One saved design, only if it belongs to this user. */
    Optional<CustomizedOutfit> findByIdAndUserIdAndSavedTrue(Long id, Long userId);
}
