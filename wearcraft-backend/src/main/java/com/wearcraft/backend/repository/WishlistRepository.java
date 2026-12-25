package com.wearcraft.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.wearcraft.backend.entity.WishlistItem;

/** Reads and saves the wishlists. The website sends names, and the database finds the outfit with that name. */
public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {

    @EntityGraph(attributePaths = {"product", "category"})
    List<WishlistItem> findByUserIdOrderById(Long userId);

    // A name that is already in the list stays there once.
    @Modifying
    @Query(nativeQuery = true, value = """
        INSERT INTO wishlist_items (user_id, product_id)
        SELECT :userId, p.id FROM products p WHERE p.name = :name
        ON DUPLICATE KEY UPDATE user_id = :userId""")
    int addProduct(Long userId, String name);

    @Modifying
    @Query(nativeQuery = true, value = """
        INSERT INTO wishlist_items (user_id, category_id)
        SELECT :userId, c.id FROM outfit_categories c WHERE c.name = :name
        ON DUPLICATE KEY UPDATE user_id = :userId""")
    int addOutfit(Long userId, String name);

    @Modifying
    @Query(nativeQuery = true, value = """
        DELETE w FROM wishlist_items w
        LEFT JOIN products p ON p.id = w.product_id
        LEFT JOIN outfit_categories c ON c.id = w.category_id
        WHERE w.user_id = :userId AND (p.name = :name OR c.name = :name)""")
    int removeByName(Long userId, String name);
}
