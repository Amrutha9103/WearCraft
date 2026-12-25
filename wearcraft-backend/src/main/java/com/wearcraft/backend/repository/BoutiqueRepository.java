package com.wearcraft.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.Boutique;

/** Reads the boutiques. */
public interface BoutiqueRepository extends JpaRepository<Boutique, Long> {
}
