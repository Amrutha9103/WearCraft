package com.wearcraft.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.wearcraft.backend.entity.DesignOrder;

/** Reads and saves the boutique, delivery date and rating of design orders. */
public interface DesignOrderRepository extends JpaRepository<DesignOrder, Long> {

    /** All stars that users gave to one boutique, added up. */
    record Ratings(Long boutiqueId, Long count, Long stars) {
    }

    @Query("""
            select new com.wearcraft.backend.repository.DesignOrderRepository$Ratings(
                d.boutique.id, count(d.stars), sum(d.stars))
            from DesignOrder d where d.stars is not null group by d.boutique.id
            """)
    List<Ratings> addUpRatings();
}
