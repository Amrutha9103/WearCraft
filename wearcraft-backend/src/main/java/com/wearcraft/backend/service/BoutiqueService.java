package com.wearcraft.backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.wearcraft.backend.dto.BoutiqueResponse;
import com.wearcraft.backend.entity.Boutique;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.BoutiqueRepository;
import com.wearcraft.backend.repository.DesignOrderRepository;
import com.wearcraft.backend.repository.DesignOrderRepository.Ratings;

/** The boutiques with their average ratings and delivery dates. */
@Service
@Transactional(readOnly = true)
public class BoutiqueService {

    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");

    private final BoutiqueRepository boutiqueRepository;
    private final DesignOrderRepository designOrderRepository;

    public BoutiqueService(BoutiqueRepository boutiqueRepository, DesignOrderRepository designOrderRepository) {
        this.boutiqueRepository = boutiqueRepository;
        this.designOrderRepository = designOrderRepository;
    }

    /** The boutique with the best rating comes first. */
    public List<BoutiqueResponse> list() {
        Map<Long, Ratings> fromUsers = designOrderRepository.addUpRatings().stream()
            .collect(Collectors.toMap(Ratings::boutiqueId, Function.identity()));
        return boutiqueRepository.findAll().stream()
            .map(b -> withRating(b, fromUsers.getOrDefault(b.getId(), new Ratings(b.getId(), 0L, 0L))))
            .sorted(Comparator.comparing(BoutiqueResponse::stars).reversed().thenComparing(BoutiqueResponse::id))
            .toList();
    }

    Boutique find(Long boutiqueId) {
        return boutiqueRepository.findById(boutiqueId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This boutique was not found."));
    }

    /** The estimated delivery date for an order that is placed today. */
    static LocalDate deliveryDate(Boutique boutique) {
        return LocalDate.now(INDIA).plusDays(boutique.getDeliveryDays());
    }

    /** Average = all stars added up / how many ratings. The sample ratings from the start are counted too. */
    private static BoutiqueResponse withRating(Boutique b, Ratings fromUsers) {
        long ratings = b.getFirstRatings() + fromUsers.count();
        BigDecimal allStars = b.getFirstStars().multiply(BigDecimal.valueOf(b.getFirstRatings()))
            .add(BigDecimal.valueOf(fromUsers.stars()));
        BigDecimal average = ratings == 0 ? BigDecimal.ZERO
            : allStars.divide(BigDecimal.valueOf(ratings), 1, RoundingMode.HALF_UP);
        return new BoutiqueResponse(b.getId(), b.getName(), b.getCity(), b.getService(), average, ratings,
            b.getDeliveryDays(), deliveryDate(b));
    }
}
