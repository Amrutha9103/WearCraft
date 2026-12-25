package com.wearcraft.backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A boutique that sews the designs. The boutiques in the database are made-up samples. */
@Entity
@Table(name = "boutiques")
public class Boutique {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String city;

    private String service;

    /** How many days it takes to sew and deliver an outfit. */
    private Integer deliveryDays;

    /** The sample rating at the start, such as 4.8. Ratings from users are added to it. */
    private BigDecimal firstStars;

    /** How many sample ratings there are at the start. */
    private Integer firstRatings;

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getCity() {
        return city;
    }

    public String getService() {
        return service;
    }

    public Integer getDeliveryDays() {
        return deliveryDays;
    }

    public BigDecimal getFirstStars() {
        return firstStars;
    }

    public Integer getFirstRatings() {
        return firstRatings;
    }
}
