package com.wearcraft.backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** The saved body sizes of one user, in inches. One row of the MySQL "user_measurements" table. */
@Entity
@Table(name = "user_measurements")
public class UserMeasurements {

    /** The same number as the user's id, so every user has at most one row. */
    @Id
    private Long userId;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal bust;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal waist;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal hips;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal height;

    public Long getUserId() {
        return userId;
    }

    public BigDecimal getBust() {
        return bust;
    }

    public BigDecimal getWaist() {
        return waist;
    }

    public BigDecimal getHips() {
        return hips;
    }

    public BigDecimal getHeight() {
        return height;
    }
}
