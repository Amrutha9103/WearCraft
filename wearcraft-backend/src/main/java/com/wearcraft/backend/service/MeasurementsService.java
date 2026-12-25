package com.wearcraft.backend.service;

import java.util.Optional;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.wearcraft.backend.dto.MeasurementsRequest;
import com.wearcraft.backend.dto.MeasurementsResponse;
import com.wearcraft.backend.exception.ApiException;
import com.wearcraft.backend.repository.UserMeasurementsRepository;

/** Keeps one set of body sizes for each user. */
@Service
@Transactional
public class MeasurementsService {

    private final UserMeasurementsRepository measurementsRepository;

    public MeasurementsService(UserMeasurementsRepository measurementsRepository) {
        this.measurementsRepository = measurementsRepository;
    }

    /** Empty when the user has not filled in the size form yet. */
    @Transactional(readOnly = true)
    public Optional<MeasurementsResponse> view(Long userId) {
        return measurementsRepository.findById(userId).map(MeasurementsResponse::from);
    }

    public MeasurementsResponse save(Long userId, MeasurementsRequest request) {
        try {
            measurementsRepository.saveSizes(userId, request.bust(), request.waist(), request.hips(), request.height());
        } catch (DataIntegrityViolationException e) {
            // The login token belongs to a user who is no longer in the database.
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Please log in again.");
        }
        return view(userId).orElseThrow();
    }
}
