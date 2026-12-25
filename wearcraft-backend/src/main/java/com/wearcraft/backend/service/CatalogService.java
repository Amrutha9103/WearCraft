package com.wearcraft.backend.service;

import java.math.BigDecimal;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.wearcraft.backend.dto.BoxResponse;
import com.wearcraft.backend.dto.CollectionResponse;
import com.wearcraft.backend.dto.DesignResponse;
import com.wearcraft.backend.dto.OptionResponse;
import com.wearcraft.backend.dto.ProductResponse;
import com.wearcraft.backend.entity.CustomizationOption;
import com.wearcraft.backend.entity.OptionType;
import com.wearcraft.backend.entity.OutfitFabric;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.CustomizationOptionRepository;
import com.wearcraft.backend.repository.OutfitBoxRepository;
import com.wearcraft.backend.repository.OutfitCollectionRepository;
import com.wearcraft.backend.repository.OutfitFabricRepository;
import com.wearcraft.backend.repository.ProductRepository;

/** Everything visitors can look at: collections, products and choices with prices. */
@Service
@Transactional(readOnly = true)
public class CatalogService {

    private final OutfitCollectionRepository collectionRepository;
    private final ProductRepository productRepository;
    private final CustomizationOptionRepository optionRepository;
    private final OutfitFabricRepository fabricRepository;
    private final OutfitBoxRepository boxRepository;

    public CatalogService(OutfitCollectionRepository collectionRepository, ProductRepository productRepository,
            CustomizationOptionRepository optionRepository, OutfitFabricRepository fabricRepository,
            OutfitBoxRepository boxRepository) {
        this.collectionRepository = collectionRepository;
        this.productRepository = productRepository;
        this.optionRepository = optionRepository;
        this.fabricRepository = fabricRepository;
        this.boxRepository = boxRepository;
    }

    public List<CollectionResponse> collections() {
        return collectionRepository.findAllByOrderById().stream().map(CollectionResponse::from).toList();
    }

    public List<ProductResponse> products() {
        return productRepository.findAllByOrderById().stream().map(ProductResponse::from).toList();
    }

    /** What the design page needs for one outfit: the metres of cloth and the 8 boxes with their choices. */
    public DesignResponse design(Long outfitId) {
        BigDecimal metres = fabricRepository.findById(outfitId).map(OutfitFabric::getMetres)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This outfit was not found."));
        Map<OptionType, List<OptionResponse>> choices = options(outfitId);
        List<BoxResponse> boxes = boxRepository.findByCategoryIdOrderByPosition(outfitId).stream()
            .map(box -> BoxResponse.from(box, choices.get(box.getOptionType())))
            .toList();
        return new DesignResponse(metres, boxes);
    }

    /** All choices in groups by their kind. */
    public Map<OptionType, List<OptionResponse>> options(Long outfitId) {
        List<CustomizationOption> all = optionRepository.findForOutfit(outfitId);
        Map<OptionType, List<OptionResponse>> groups = new EnumMap<>(OptionType.class);
        for (OptionType type : OptionType.values()) {
            groups.put(type, all.stream()
                .filter(o -> o.getOptionType() == type)
                .map(OptionResponse::from)
                .toList());
        }
        return groups;
    }
}
