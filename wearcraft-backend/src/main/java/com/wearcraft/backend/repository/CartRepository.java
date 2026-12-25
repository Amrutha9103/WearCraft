package com.wearcraft.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.wearcraft.backend.entity.Cart;

import jakarta.persistence.LockModeType;

/** Reads and saves shopping bags. */
public interface CartRepository extends JpaRepository<Cart, Long> {

    @EntityGraph(attributePaths = "items.product")
    Optional<Cart> findByUserId(Long userId);

    /** Makes the user's bag if there is none yet. Safe when two requests arrive together. */
    @Modifying
    @Query(value = "INSERT INTO cart (user_id, created_at) VALUES (:userId, UTC_TIMESTAMP()) "
            + "ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)", nativeQuery = true)
    void createIfMissing(Long userId);

    /** Locks the bag until the change is finished, so a double click cannot order twice. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Cart c where c.userId = :userId")
    Optional<Cart> findAndLock(Long userId);
}
