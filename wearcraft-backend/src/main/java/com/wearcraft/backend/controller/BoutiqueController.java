package com.wearcraft.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.wearcraft.backend.dto.BoutiqueResponse;
import com.wearcraft.backend.service.BoutiqueService;

/** The boutiques that can sew a design. */
@RestController
@RequestMapping("/api/boutiques")
public class BoutiqueController {

    private final BoutiqueService boutiqueService;

    public BoutiqueController(BoutiqueService boutiqueService) {
        this.boutiqueService = boutiqueService;
    }

    @GetMapping
    public List<BoutiqueResponse> list() {
        return boutiqueService.list();
    }
}
