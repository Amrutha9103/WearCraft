package com.wearcraft.backend.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.wearcraft.backend.dto.SaveDesignRequest;
import com.wearcraft.backend.dto.SavedDesignResponse;
import com.wearcraft.backend.entity.CustomizationOption;
import com.wearcraft.backend.entity.CustomizedOutfit;
import com.wearcraft.backend.entity.DesignChoice;
import com.wearcraft.backend.entity.OutfitBox;
import com.wearcraft.backend.entity.OutfitCategory;
import com.wearcraft.backend.entity.OutfitFabric;
import com.wearcraft.backend.entity.UserMeasurements;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.CustomizationOptionRepository;
import com.wearcraft.backend.repository.CustomizedOutfitRepository;
import com.wearcraft.backend.repository.OutfitBoxRepository;
import com.wearcraft.backend.repository.OutfitCategoryRepository;
import com.wearcraft.backend.repository.OutfitFabricRepository;
import com.wearcraft.backend.repository.UserMeasurementsRepository;

/** Saves designs and works out their prices. Everyone can see and change only their own designs. */
@Service
@Transactional
public class DesignService {

    private final CustomizedOutfitRepository designRepository;
    private final OutfitCategoryRepository outfitRepository;
    private final OutfitBoxRepository boxRepository;
    private final OutfitFabricRepository fabricRepository;
    private final CustomizationOptionRepository optionRepository;
    private final UserMeasurementsRepository measurementsRepository;

    public DesignService(CustomizedOutfitRepository designRepository, OutfitCategoryRepository outfitRepository,
            OutfitBoxRepository boxRepository, OutfitFabricRepository fabricRepository,
            CustomizationOptionRepository optionRepository, UserMeasurementsRepository measurementsRepository) {
        this.designRepository = designRepository;
        this.outfitRepository = outfitRepository;
        this.boxRepository = boxRepository;
        this.fabricRepository = fabricRepository;
        this.optionRepository = optionRepository;
        this.measurementsRepository = measurementsRepository;
    }

    @Transactional(readOnly = true)
    public List<SavedDesignResponse> list(Long userId) {
        return designRepository.findByUserIdAndSavedTrueOrderByIdDesc(userId).stream()
            .map(SavedDesignResponse::from).toList();
    }

    /** One saved design with today's prices. */
    public SavedDesignResponse view(Long userId, Long designId) {
        CustomizedOutfit design = find(userId, designId);
        design.setChoices(price(design.getCategory().getId(), pickedIn(design), false));
        return SavedDesignResponse.from(design);
    }

    public SavedDesignResponse create(Long userId, SaveDesignRequest request) {
        OutfitCategory outfit = outfitRepository.findById(request.outfitId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This outfit was not found."));
        return save(new CustomizedOutfit(userId, outfit, true), request.choices(), request.picture());
    }

    /** Changes a saved design. The outfit always stays the same. */
    public SavedDesignResponse change(Long userId, Long designId, SaveDesignRequest request) {
        return save(find(userId, designId), request.choices(), request.picture());
    }

    public void delete(Long userId, Long designId) {
        designRepository.delete(find(userId, designId));
    }

    /** Makes the copy that belongs to an order, with today's prices and the user's newest sizes. */
    CustomizedOutfit copyForOrder(Long userId, Long designId) {
        CustomizedOutfit design = find(userId, designId);
        Long outfitId = design.getCategory().getId();
        Map<Integer, DesignChoice> choices = price(outfitId, pickedIn(design), false);
        if (choices.size() < boxRepository.findByCategoryIdOrderByPosition(outfitId).size()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "Something is not chosen yet in this design. Please open the design and choose it.");
        }
        CustomizedOutfit copy = new CustomizedOutfit(userId, design.getCategory(), false);
        copy.setChoices(choices);
        copy.setSizes(sizesOf(userId));
        copy.setPicture(design.getPicture());
        return designRepository.save(copy);
    }

    private SavedDesignResponse save(CustomizedOutfit design, Map<Integer, Long> picked, String picture) {
        design.setChoices(price(design.getCategory().getId(), picked, true));
        design.setSizes(sizesOf(design.getUserId()));
        design.setPicture(picture);
        return SavedDesignResponse.from(designRepository.saveAndFlush(design));
    }

    private CustomizedOutfit find(Long userId, Long designId) {
        return designRepository.findByIdAndUserIdAndSavedTrue(designId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This design was not found."));
    }

    private UserMeasurements sizesOf(Long userId) {
        return measurementsRepository.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Please fill in your sizes first."));
    }

    private static Map<Integer, Long> pickedIn(CustomizedOutfit design) {
        Map<Integer, Long> picked = new TreeMap<>();
        design.getChoices().forEach((position, choice) -> picked.put(position, choice.getOptionId()));
        return picked;
    }

    /**
     * Finds the name and price of every picked choice.
     * A choice that does not belong to its box is an error when strict is true. Otherwise it is left out.
     */
    private Map<Integer, DesignChoice> price(Long outfitId, Map<Integer, Long> picked, boolean strict) {
        BigDecimal metres = fabricRepository.findById(outfitId).map(OutfitFabric::getMetres).orElseThrow();
        Map<Integer, OutfitBox> boxes = boxRepository.findByCategoryIdOrderByPosition(outfitId).stream()
            .collect(Collectors.toMap(OutfitBox::getPosition, Function.identity()));
        Map<Long, CustomizationOption> options = optionRepository.findForOutfit(outfitId).stream()
            .collect(Collectors.toMap(CustomizationOption::getId, Function.identity()));

        Map<Integer, DesignChoice> choices = new TreeMap<>();
        picked.forEach((position, optionId) -> {
            OutfitBox box = boxes.get(position);
            CustomizationOption option = options.get(optionId);
            if (box != null && option != null && option.getOptionType() == box.getOptionType()) {
                BigDecimal price = box.getOptionType().isSoldByMetre()
                    ? option.getPriceAdjustment().multiply(metres) : option.getPriceAdjustment();
                choices.put(position, new DesignChoice(box.getLabel(), optionId, option.getName(), price));
            } else if (strict) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                    "One of your choices is not available any more. Please refresh the page and choose again.");
            }
        });
        return choices;
    }
}
