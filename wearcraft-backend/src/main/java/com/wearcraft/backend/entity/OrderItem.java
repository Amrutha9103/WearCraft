package com.wearcraft.backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** One line of an order. The name and price are copied, so old orders never change. */
@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private CustomerOrder order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    /** Filled in when this line is a design. Then there is no product. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customized_outfit_id")
    private CustomizedOutfit design;

    private String itemName;

    private String sizeLabel;

    private int quantity;

    private BigDecimal unitPrice;

    /** Needed by Hibernate. */
    protected OrderItem() {
    }

    public OrderItem(CustomerOrder order, CartItem item) {
        this.order = order;
        this.product = item.getProduct();
        this.itemName = item.getProduct().getName();
        this.sizeLabel = item.getSizeLabel();
        this.quantity = item.getQuantity();
        this.unitPrice = item.getUnitPrice();
    }

    /** A line for one designed outfit, made to the user's own sizes. */
    public OrderItem(CustomerOrder order, CustomizedOutfit design) {
        this.order = order;
        this.design = design;
        this.itemName = design.getCategory().getName() + " (your design)";
        this.sizeLabel = "Your sizes";
        this.quantity = 1;
        this.unitPrice = design.getTotalPrice();
    }

    public BigDecimal getLineTotal() {
        return unitPrice.multiply(BigDecimal.valueOf(quantity));
    }

    public Long getId() {
        return id;
    }

    public CustomerOrder getOrder() {
        return order;
    }

    public Product getProduct() {
        return product;
    }

    public CustomizedOutfit getDesign() {
        return design;
    }

    public String getItemName() {
        return itemName;
    }

    public String getSizeLabel() {
        return sizeLabel;
    }

    public int getQuantity() {
        return quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }
}
