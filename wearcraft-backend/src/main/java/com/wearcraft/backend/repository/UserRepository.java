package com.wearcraft.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.User;

/** Reads and saves users. Spring writes the SQL safely from the method names. */
public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);

    Optional<User> findByEmail(String email);
}
