package com.wearcraft.backend.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Test address: http://localhost:8080/api/health shows that the backend can read the database. */
@RestController
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        Integer outfits = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM outfit_categories", Integer.class);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("status", "WearCraft backend is running");
        result.put("outfitsInDatabase", outfits);
        return result;
    }
}
