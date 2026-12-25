package com.wearcraft.backend.service;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.wearcraft.backend.entity.WishlistItem;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.WishlistRepository;

/** The wishlist of each user. Every answer is the whole list of names, oldest first. */
@Service
@Transactional
public class WishlistService {

    private final WishlistRepository wishlistRepository;

    public WishlistService(WishlistRepository wishlistRepository) {
        this.wishlistRepository = wishlistRepository;
    }

    @Transactional(readOnly = true)
    public List<String> view(Long userId) {
        return wishlistRepository.findByUserIdOrderById(userId).stream().map(WishlistItem::getName).toList();
    }

    /** A name that no outfit has is skipped, so one old name cannot block the others. */
    public List<String> add(Long userId, List<String> names) {
        try {
            for (String name : names) {
                if (wishlistRepository.addProduct(userId, name) == 0) {
                    wishlistRepository.addOutfit(userId, name);
                }
            }
        } catch (DataIntegrityViolationException e) {
            // The login token belongs to a user who is no longer in the database.
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in again.");
        }
        return view(userId);
    }

    public List<String> remove(Long userId, String name) {
        wishlistRepository.removeByName(userId, name);
        return view(userId);
    }
}
