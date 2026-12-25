package com.wearcraft.backend.service;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.wearcraft.backend.dto.AddToCartRequest;
import com.wearcraft.backend.dto.CartResponse;
import com.wearcraft.backend.entity.Cart;
import com.wearcraft.backend.entity.CartItem;
import com.wearcraft.backend.entity.Product;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.CartRepository;
import com.wearcraft.backend.repository.ProductRepository;

/** The rules for the shopping bag. Prices always come from the database. */
@Service
@Transactional
public class CartService {

    private static final int MAX_QUANTITY = 10;

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    public CartService(CartRepository cartRepository, ProductRepository productRepository) {
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public CartResponse view(Long userId) {
        return cartRepository.findByUserId(userId).map(CartResponse::from).orElseGet(CartResponse::empty);
    }

    public CartResponse add(Long userId, AddToCartRequest request) {
        Cart cart = lockCart(userId);
        Product product = productRepository.findById(request.productId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This product was not found."));

        // The same product and size becomes one line with a bigger quantity.
        CartItem same = cart.getItems().stream()
            .filter(i -> i.getProduct().getId().equals(product.getId()) && i.getSizeLabel().equals(request.size()))
            .findFirst()
            .orElse(null);
        if (same == null) {
            cart.getItems().add(new CartItem(cart, product, request.size(), request.quantity()));
        } else {
            int quantity = same.getQuantity() + request.quantity();
            if (quantity > MAX_QUANTITY) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "You can have at most 10 of the same item.");
            }
            same.setQuantity(quantity);
        }
        return save(cart);
    }

    public CartResponse changeQuantity(Long userId, Long itemId, int quantity) {
        Cart cart = lockCart(userId);
        findItem(cart, itemId).setQuantity(quantity);
        return save(cart);
    }

    public CartResponse remove(Long userId, Long itemId) {
        Cart cart = lockCart(userId);
        cart.getItems().remove(findItem(cart, itemId));
        return save(cart);
    }

    /** Gets the user's own bag and holds it until this change is saved. */
    Cart lockCart(Long userId) {
        try {
            cartRepository.createIfMissing(userId);
        } catch (DataIntegrityViolationException e) {
            // The login token belongs to a user who is no longer in the database.
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in again.");
        }
        return cartRepository.findAndLock(userId).orElseThrow();
    }

    /** Looks only in the user's own bag, so nobody can change another person's items. */
    private CartItem findItem(Cart cart, Long itemId) {
        return cart.getItems().stream()
            .filter(i -> i.getId().equals(itemId))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This item is not in your bag."));
    }

    private CartResponse save(Cart cart) {
        return CartResponse.from(cartRepository.saveAndFlush(cart));
    }
}
