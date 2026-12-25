package com.wearcraft.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.wearcraft.backend.entity.ContactMessage;

/** Saves messages from the Contact page. */
public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
}
