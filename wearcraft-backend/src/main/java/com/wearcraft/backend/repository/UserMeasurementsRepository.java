package com.wearcraft.backend.repository;

import java.math.BigDecimal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.wearcraft.backend.entity.UserMeasurements;

/** Reads and saves body sizes. */
public interface UserMeasurementsRepository extends JpaRepository<UserMeasurements, Long> {

    /** Adds the user's sizes, or replaces the old ones. Safe when two requests arrive together. */
    @Modifying
    @Query(value = "INSERT INTO user_measurements (user_id, bust, waist, hips, height) "
            + "VALUES (:userId, :bust, :waist, :hips, :height) "
            + "ON DUPLICATE KEY UPDATE bust = VALUES(bust), waist = VALUES(waist), "
            + "hips = VALUES(hips), height = VALUES(height)", nativeQuery = true)
    void saveSizes(Long userId, BigDecimal bust, BigDecimal waist, BigDecimal hips, BigDecimal height);
}
