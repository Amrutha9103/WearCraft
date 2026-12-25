package com.wearcraft.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.CollectionResponse;
import com.wearcraft.backend.dto.DesignResponse;
import com.wearcraft.backend.dto.OptionResponse;
import com.wearcraft.backend.dto.ProductResponse;
import com.wearcraft.backend.entity.OptionType;
import com.wearcraft.backend.service.CatalogService;

/** Addresses that everyone can read without logging in. */
@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/collections")
    public List<CollectionResponse> collections() {
        return catalogService.collections();
    }

    @GetMapping("/products")
    public List<ProductResponse> products() {
        return catalogService.products();
    }

    /** The 8 boxes of the design page for one outfit. */
    @GetMapping("/outfits/{outfitId}/design")
    public DesignResponse design(@PathVariable Long outfitId) {
        return catalogService.design(outfitId);
    }

    @GetMapping("/options")
    public Map<OptionType, List<OptionResponse>> options(@RequestParam(required = false) Long outfitId) {
        return catalogService.options(outfitId);
    }
}
