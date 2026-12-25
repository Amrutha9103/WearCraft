package com.wearcraft.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.OutfitFabric;

/** Reads how many metres of cloth each outfit needs. */
public interface OutfitFabricRepository extends JpaRepository<OutfitFabric, Long> {
}
