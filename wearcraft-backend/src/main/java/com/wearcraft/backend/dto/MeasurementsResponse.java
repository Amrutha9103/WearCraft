package com.wearcraft.backend.dto;

import java.math.BigDecimal;

import com.wearcraft.backend.entity.UserMeasurements;

/** The saved sizes of the logged-in user, in inches. */
public record MeasurementsResponse(BigDecimal bust, BigDecimal waist, BigDecimal hips, BigDecimal height) {

    public static MeasurementsResponse from(UserMeasurements m) {
        return new MeasurementsResponse(m.getBust(), m.getWaist(), m.getHips(), m.getHeight());
    }
}
