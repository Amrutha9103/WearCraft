package com.wearcraft.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.ContactRequest;
import com.wearcraft.backend.dto.MessageResponse;
import com.wearcraft.backend.service.ContactService;

import jakarta.validation.Valid;

/** Messages from the Contact page. No login is needed. */
@RestController
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping("/api/contact")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse send(@Valid @RequestBody ContactRequest request) {
        contactService.save(request);
        return new MessageResponse("Thank you! Your message has been received.");
    }
}
