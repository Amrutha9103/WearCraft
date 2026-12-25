package com.wearcraft.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.CustomerOrder;

/** Reads and saves orders. */
public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    /** The newest order comes first. */
    @EntityGraph(attributePaths = "items.product")
    List<CustomerOrder> findByUserIdOrderByIdDesc(Long userId);

    /** One order, only if it belongs to this user. */
    Optional<CustomerOrder> findByIdAndUserId(Long id, Long userId);
}
