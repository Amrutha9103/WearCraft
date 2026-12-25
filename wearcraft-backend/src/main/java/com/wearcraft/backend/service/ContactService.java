package com.wearcraft.backend.service;

import org.springframework.stereotype.Service;

import com.wearcraft.backend.dto.ContactRequest;
import com.wearcraft.backend.entity.ContactMessage;
import com.wearcraft.backend.repository.ContactMessageRepository;

/** Saves messages from the Contact page. */
@Service
public class ContactService {

    private final ContactMessageRepository contactMessageRepository;

    public ContactService(ContactMessageRepository contactMessageRepository) {
        this.contactMessageRepository = contactMessageRepository;
    }

    public void save(ContactRequest request) {
        contactMessageRepository.save(new ContactMessage(
            request.name(), request.email(), request.subject(), request.message()));
    }
}
