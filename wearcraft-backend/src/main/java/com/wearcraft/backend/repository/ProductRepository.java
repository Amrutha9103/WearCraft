package com.wearcraft.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.Product;

/** Reads the ready-made outfits. */
public interface ProductRepository extends JpaRepository<Product, Long> {

    @EntityGraph(attributePaths = "category.collection")
    List<Product> findAllByOrderById();
}
