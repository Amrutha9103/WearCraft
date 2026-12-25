package com.wearcraft.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.OutfitBox;

/** Reads the 8 boxes of each outfit. */
public interface OutfitBoxRepository extends JpaRepository<OutfitBox, Long> {

    List<OutfitBox> findByCategoryIdOrderByPosition(Long categoryId);
}
