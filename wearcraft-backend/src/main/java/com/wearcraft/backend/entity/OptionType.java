package com.wearcraft.backend.entity;

/** The kinds of choices on the design page. Each outfit uses 8 of them (see OutfitBox). */
public enum OptionType {
    COLOUR, FABRIC, NECK, SLEEVE, LACE,
    SKIRT_FLARE, LENGTH, DUPATTA, BLOUSE_LENGTH, PALLU, KURTA_LENGTH, SHARARA_FLARE,
    FIT, TOP_LENGTH, PATTERN, PRINT, POCKET,
    DENIM_TYPE, WAIST_RISE, LEG_SHAPE, JEANS_LENGTH, DENIM_COLOUR, JEANS_POCKET, STITCH, JEANS_DECOR,
    SLIT, WAIST_DETAIL, HEM_STYLE, HEM_FRILL, BOW, BUTTONS,
    SKIRT_SHAPE, PLEATS, WAISTBAND, JACKET_NECK, JACKET_LENGTH, BOTTOM_STYLE, FLAP_POCKET;

    /** Cloth is sold by the metre, so its price is multiplied by the metres the outfit needs. */
    public boolean isSoldByMetre() {
        return this == FABRIC || this == DENIM_TYPE;
    }
}
