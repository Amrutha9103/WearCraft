package com.wearcraft.backend.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.wearcraft.backend.dto.CartResponse;
import com.wearcraft.backend.dto.OrderResponse;
import com.wearcraft.backend.dto.PlaceOrderRequest;
import com.wearcraft.backend.entity.Boutique;
import com.wearcraft.backend.entity.Cart;
import com.wearcraft.backend.entity.CustomerOrder;
import com.wearcraft.backend.entity.CustomizedOutfit;
import com.wearcraft.backend.entity.DesignOrder;
import com.wearcraft.backend.entity.OrderItem;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.DesignOrderRepository;
import com.wearcraft.backend.repository.OrderRepository;

/** Turns the bag or a design into an order, and shows old orders. */
@Service
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final DesignOrderRepository designOrderRepository;
    private final CartService cartService;
    private final DesignService designService;
    private final BoutiqueService boutiqueService;

    public OrderService(OrderRepository orderRepository, DesignOrderRepository designOrderRepository,
            CartService cartService, DesignService designService, BoutiqueService boutiqueService) {
        this.orderRepository = orderRepository;
        this.designOrderRepository = designOrderRepository;
        this.cartService = cartService;
        this.designService = designService;
        this.boutiqueService = boutiqueService;
    }

    /** Saves the order and empties the bag together. If one fails, neither happens. */
    public OrderResponse place(Long userId, PlaceOrderRequest request) {
        Cart cart = cartService.lockCart(userId);
        if (cart.getItems().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Your bag is empty.");
        }
        CustomerOrder order = newOrder(userId, CartResponse.from(cart).total(), request);
        cart.getItems().forEach(item -> order.getItems().add(new OrderItem(order, item)));
        orderRepository.saveAndFlush(order);
        cart.getItems().clear();
        return OrderResponse.from(order, null);
    }

    /** Orders one saved design from a boutique. The bag is not used. */
    public OrderResponse placeDesign(Long userId, Long designId, Long boutiqueId, PlaceOrderRequest request) {
        Boutique boutique = boutiqueService.find(boutiqueId);
        CustomizedOutfit design = designService.copyForOrder(userId, designId);
        CustomerOrder order = newOrder(userId, design.getTotalPrice(), request);
        order.getItems().add(new OrderItem(order, design));
        orderRepository.saveAndFlush(order);
        DesignOrder designOrder = designOrderRepository.save(
            new DesignOrder(order.getId(), boutique, BoutiqueService.deliveryDate(boutique)));
        return OrderResponse.from(order, designOrder);
    }

    /** Saves the user's stars for the boutique of one order. Rating again changes the stars. */
    public OrderResponse rate(Long userId, Long orderId, int stars) {
        CustomerOrder order = orderRepository.findByIdAndUserId(orderId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This order was not found."));
        DesignOrder designOrder = designOrderRepository.findById(orderId)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "This order has no boutique to rate."));
        designOrder.setStars(stars);
        return OrderResponse.from(order, designOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> history(Long userId) {
        List<CustomerOrder> orders = orderRepository.findByUserIdOrderByIdDesc(userId);
        Map<Long, DesignOrder> designOrders = designOrderRepository
            .findAllById(orders.stream().map(CustomerOrder::getId).toList()).stream()
            .collect(Collectors.toMap(DesignOrder::getOrderId, Function.identity()));
        return orders.stream().map(o -> OrderResponse.from(o, designOrders.get(o.getId()))).toList();
    }

    private static CustomerOrder newOrder(Long userId, BigDecimal total, PlaceOrderRequest request) {
        return new CustomerOrder(userId, total, request.paymentMethod(), request.name(), request.phone(),
            request.address(), request.city(), request.pincode());
    }
}
