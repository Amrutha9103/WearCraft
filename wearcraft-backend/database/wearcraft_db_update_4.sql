-- ============================================================
-- WearCraft database update 4: saved designs, boutiques, design orders and new laces
--
-- SAFE TO RUN, even twice. It deletes nothing.
-- Your users, sizes, bags, orders and messages are not touched.
-- Run updates 1, 2 and 3 before this one.
-- ============================================================

USE wearcraft_db;

-- 1. The table for saved designs gets three more columns.
--    MySQL cannot say "add the column only if it is missing", so each step looks first.
--    height  = the user's height in inches
--    picture = a small photo of the dress form
--    saved   = TRUE for Saved Designs, FALSE for the copy that belongs to an order
SET @step = IF(
  (SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = 'wearcraft_db' AND table_name = 'customized_outfits' AND column_name = 'height') = 0,
  'ALTER TABLE customized_outfits ADD COLUMN height DECIMAL(5,2) NULL AFTER hips', 'DO 0');
PREPARE step FROM @step; EXECUTE step; DEALLOCATE PREPARE step;

SET @step = IF(
  (SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = 'wearcraft_db' AND table_name = 'customized_outfits' AND column_name = 'picture') = 0,
  'ALTER TABLE customized_outfits ADD COLUMN picture MEDIUMTEXT NULL', 'DO 0');
PREPARE step FROM @step; EXECUTE step; DEALLOCATE PREPARE step;

SET @step = IF(
  (SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = 'wearcraft_db' AND table_name = 'customized_outfits' AND column_name = 'saved') = 0,
  'ALTER TABLE customized_outfits ADD COLUMN saved BOOLEAN NOT NULL DEFAULT TRUE', 'DO 0');
PREPARE step FROM @step; EXECUTE step; DEALLOCATE PREPARE step;

-- 2. What was picked in each of the 8 boxes of a design.
--    The name and price are copied here, so old orders stay correct even if a price changes later.
CREATE TABLE IF NOT EXISTS design_choices (
  design_id   BIGINT        NOT NULL,
  position    INT           NOT NULL,
  label       VARCHAR(30)   NOT NULL,
  option_id   BIGINT        NOT NULL,
  option_name VARCHAR(50)   NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (design_id, position),
  FOREIGN KEY (design_id) REFERENCES customized_outfits(id),
  FOREIGN KEY (option_id) REFERENCES customization_options(id)
);

-- 3. Boutiques that sew the designs. The names and the first ratings are made-up samples.
--    first_stars and first_ratings are the sample ratings. Ratings from users are added to them.
CREATE TABLE IF NOT EXISTS boutiques (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL UNIQUE,
  city          VARCHAR(100) NOT NULL,
  service       VARCHAR(255) NOT NULL,
  delivery_days INT          NOT NULL,
  first_stars   DECIMAL(2,1) NOT NULL,
  first_ratings INT          NOT NULL
);

-- IGNORE leaves the boutiques that are already there as they are.
INSERT IGNORE INTO boutiques (id, name, city, service, delivery_days, first_stars, first_ratings) VALUES
(1, 'Rangoli Threads',      'Hyderabad', 'Very neat stitching and careful fitting. Best known for bridal wear.', 12, 4.8, 214),
(2, 'The Silk Studio',      'Bengaluru', 'Beautiful finishing on silk and lace. Sends photos before delivery.',  14, 4.7, 168),
(3, 'Needle & Bloom',       'Mumbai',    'Modern cuts and friendly service. Good for dresses and tops.',         9, 4.6, 192),
(4, 'Meera Designer House', 'Jaipur',    'Fine hand work on borders. Takes a little longer.',                    16, 4.5, 131),
(5, 'Urban Stitch Co.',     'Pune',      'Fast and reliable. Good for jeans, T-shirts and everyday wear.',       6, 4.3, 247),
(6, 'Lotus Lane Boutique',  'Chennai',   'Good fitting and free small changes after delivery.',                  10, 4.2, 98),
(7, 'Style Nest',           'Delhi',     'Quick delivery and simple, clean stitching.',                          7, 3.9, 156),
(8, 'Quick Tailors',        'Kochi',     'The fastest delivery. The finishing is basic.',                        5, 3.6, 87);

-- 4. The boutique, the delivery date and the user's rating for each order of a design.
--    stars stays empty until the user rates the boutique.
CREATE TABLE IF NOT EXISTS design_orders (
  order_id      BIGINT NOT NULL PRIMARY KEY,
  boutique_id   BIGINT NOT NULL,
  delivery_date DATE   NOT NULL,
  stars         INT,
  FOREIGN KEY (order_id)    REFERENCES orders(id),
  FOREIGN KEY (boutique_id) REFERENCES boutiques(id),
  CONSTRAINT chk_design_order_stars CHECK (stars BETWEEN 1 AND 5)
);

-- 5. 72 new laces: see-through net, clear flowers and a curved edge. The prices are in rupees.
INSERT INTO customization_options (id, option_type, name, hex_code, price_adjustment) VALUES
(850, 'LACE', 'Black Rose Lace', NULL, 380),
(851, 'LACE', 'Black Butterfly Lace', NULL, 340),
(852, 'LACE', 'Black Eyelash Lace', NULL, 340),
(853, 'LACE', 'Black Leaf Lace', NULL, 340),
(854, 'LACE', 'Black Bow Lace', NULL, 340),
(855, 'LACE', 'Black Fan Lace', NULL, 340),
(856, 'LACE', 'Black Pearl Lace', NULL, 420),
(857, 'LACE', 'Black Red Rose Lace', NULL, 380),
(858, 'LACE', 'White Rose Lace', NULL, 380),
(859, 'LACE', 'White Daisy Lace', NULL, 340),
(860, 'LACE', 'White Butterfly Lace', NULL, 340),
(861, 'LACE', 'White Heart Lace', NULL, 340),
(862, 'LACE', 'White Bow Lace', NULL, 340),
(863, 'LACE', 'White Vine Lace', NULL, 340),
(864, 'LACE', 'Snowflake Lace', NULL, 340),
(865, 'LACE', 'Ivory Pearl Lace', NULL, 420),
(866, 'LACE', 'Ivory Fan Lace', NULL, 340),
(867, 'LACE', 'Champagne Lace', NULL, 340),
(868, 'LACE', 'Cherry Blossom Lace', NULL, 340),
(869, 'LACE', 'Rose Garden Lace', NULL, 380),
(870, 'LACE', 'Blue Rose Lace', NULL, 380),
(871, 'LACE', 'Sunflower Lace', NULL, 340),
(872, 'LACE', 'Tulip Garden Lace', NULL, 380),
(873, 'LACE', 'Violet Garden Lace', NULL, 380),
(874, 'LACE', 'Cherry Lace', NULL, 340),
(875, 'LACE', 'Strawberry Lace', NULL, 340),
(876, 'LACE', 'Butterfly Garden Lace', NULL, 380),
(877, 'LACE', 'Blush Blossom Lace', NULL, 340),
(878, 'LACE', 'Baby Pink Bow Lace', NULL, 340),
(879, 'LACE', 'Pink Heart Lace', NULL, 340),
(880, 'LACE', 'Red Rose Lace', NULL, 380),
(881, 'LACE', 'Wine Rose Lace', NULL, 380),
(882, 'LACE', 'Coral Flower Lace', NULL, 340),
(883, 'LACE', 'Peach Tulip Lace', NULL, 340),
(884, 'LACE', 'Mustard Daisy Lace', NULL, 340),
(885, 'LACE', 'Mint Leaf Lace', NULL, 340),
(886, 'LACE', 'Emerald Leaf Lace', NULL, 340),
(887, 'LACE', 'Teal Fan Lace', NULL, 340),
(888, 'LACE', 'Sky Daisy Lace', NULL, 340),
(889, 'LACE', 'Royal Blue Lace', NULL, 340),
(890, 'LACE', 'Navy Star Lace', NULL, 340),
(891, 'LACE', 'Lavender Butterfly Lace', NULL, 340),
(892, 'LACE', 'Lilac Sprig Lace', NULL, 340),
(893, 'LACE', 'Plum Blossom Lace', NULL, 340),
(894, 'LACE', 'Golden Rose Lace', NULL, 540),
(895, 'LACE', 'Golden Vine Lace', NULL, 540),
(896, 'LACE', 'Golden Fan Lace', NULL, 540),
(897, 'LACE', 'Golden Mandala Lace', NULL, 540),
(898, 'LACE', 'Golden Pearl Lace', NULL, 620),
(899, 'LACE', 'Pink Lotus Lace', NULL, 500),
(900, 'LACE', 'Purple Lotus Lace', NULL, 500),
(901, 'LACE', 'Ivory Lotus Lace', NULL, 500),
(902, 'LACE', 'Peacock Lace', NULL, 620),
(903, 'LACE', 'Peacock Feather Lace', NULL, 620),
(904, 'LACE', 'Maroon Paisley Lace', NULL, 500),
(905, 'LACE', 'Green Paisley Lace', NULL, 500),
(906, 'LACE', 'Blue Paisley Lace', NULL, 500),
(907, 'LACE', 'Golden Paisley Lace', NULL, 540),
(908, 'LACE', 'Marigold Lace', NULL, 500),
(909, 'LACE', 'Jasmine Lace', NULL, 500),
(910, 'LACE', 'Ruby Stone Lace', NULL, 620),
(911, 'LACE', 'Emerald Stone Lace', NULL, 620),
(912, 'LACE', 'Pearl Stone Lace', NULL, 620),
(913, 'LACE', 'Black Gold Lace', NULL, 540),
(914, 'LACE', 'Red Gold Lace', NULL, 540),
(915, 'LACE', 'Wine Gold Lace', NULL, 540),
(916, 'LACE', 'Navy Gold Lace', NULL, 540),
(917, 'LACE', 'Blush Gold Lace', NULL, 540),
(918, 'LACE', 'Rose Gold Lace', NULL, 540),
(919, 'LACE', 'Silver Rose Lace', NULL, 500),
(920, 'LACE', 'Silver Mandala Lace', NULL, 500),
(921, 'LACE', 'Elephant Lace', NULL, 620)
ON DUPLICATE KEY UPDATE id = customization_options.id;

-- 6. The old flat borders leave the list, and every outfit shows only laces that suit it.
--    They are only hidden, not deleted.
INSERT IGNORE INTO outfit_hidden_options (category_id, option_id) VALUES
(1, 35), (1, 36), (1, 37), (1, 38), (1, 39), (1, 40), (1, 88), (1, 89), (1, 90), (1, 91),
(1, 92), (1, 519), (1, 520), (1, 521), (1, 522), (1, 523), (1, 524), (1, 525), (1, 526), (1, 527),
(1, 528), (1, 529), (1, 530), (1, 531), (1, 532), (1, 533), (1, 534), (1, 535), (1, 536), (1, 537),
(1, 538), (1, 539), (1, 540), (1, 541), (1, 542), (1, 543), (1, 544), (1, 545), (1, 546), (1, 547),
(1, 548), (1, 549), (1, 550), (1, 551), (1, 552), (1, 553), (1, 554), (1, 555), (1, 556), (1, 557),
(1, 558), (1, 559), (1, 560), (1, 561), (1, 562), (1, 563), (1, 564), (1, 565), (1, 568), (1, 569),
(1, 570), (1, 575), (1, 576), (1, 577), (1, 578), (1, 579), (1, 580), (1, 581), (1, 582), (1, 583),
(1, 584), (1, 585), (1, 586), (1, 587), (1, 588), (1, 589), (1, 590), (1, 591), (1, 592), (1, 593),
(1, 594), (1, 595), (1, 596), (1, 597), (1, 598), (1, 599), (1, 600), (1, 601), (1, 602), (1, 603),
(1, 604), (1, 605), (1, 606), (1, 607), (1, 608), (1, 609), (1, 610), (1, 611), (1, 612), (1, 613),
(1, 614), (1, 615), (1, 616), (1, 617), (1, 618), (1, 619), (1, 620), (1, 621), (1, 622), (1, 623),
(1, 624), (1, 625), (1, 854), (1, 861), (1, 862), (1, 864), (1, 874), (1, 875), (1, 878), (1, 879),
(2, 35), (2, 36), (2, 37), (2, 38), (2, 39), (2, 40), (2, 88), (2, 89), (2, 90), (2, 91),
(2, 92), (2, 519), (2, 520), (2, 521), (2, 522), (2, 523), (2, 524), (2, 525), (2, 526), (2, 527),
(2, 528), (2, 529), (2, 530), (2, 531), (2, 532), (2, 533), (2, 534), (2, 535), (2, 536), (2, 537),
(2, 538), (2, 539), (2, 540), (2, 541), (2, 542), (2, 543), (2, 544), (2, 545), (2, 546), (2, 547),
(2, 548), (2, 549), (2, 550), (2, 551), (2, 552), (2, 553), (2, 554), (2, 555), (2, 556), (2, 557),
(2, 558), (2, 559), (2, 560), (2, 561), (2, 562), (2, 563), (2, 564), (2, 565), (2, 568), (2, 569),
(2, 570), (2, 575), (2, 576), (2, 577), (2, 578), (2, 579), (2, 580), (2, 581), (2, 582), (2, 583),
(2, 584), (2, 585), (2, 586), (2, 587), (2, 588), (2, 589), (2, 590), (2, 591), (2, 592), (2, 593),
(2, 594), (2, 595), (2, 596), (2, 597), (2, 598), (2, 599), (2, 600), (2, 601), (2, 602), (2, 603),
(2, 604), (2, 605), (2, 606), (2, 607), (2, 608), (2, 609), (2, 610), (2, 611), (2, 612), (2, 613),
(2, 614), (2, 615), (2, 616), (2, 617), (2, 618), (2, 619), (2, 620), (2, 621), (2, 622), (2, 623),
(2, 624), (2, 625), (2, 854), (2, 861), (2, 862), (2, 864), (2, 874), (2, 875), (2, 878), (2, 879),
(3, 35), (3, 36), (3, 37), (3, 38), (3, 39), (3, 40), (3, 88), (3, 89), (3, 90), (3, 91),
(3, 92), (3, 519), (3, 520), (3, 521), (3, 522), (3, 523), (3, 524), (3, 525), (3, 526), (3, 527),
(3, 528), (3, 529), (3, 530), (3, 531), (3, 532), (3, 533), (3, 534), (3, 535), (3, 536), (3, 537),
(3, 538), (3, 539), (3, 540), (3, 541), (3, 542), (3, 543), (3, 544), (3, 545), (3, 546), (3, 547),
(3, 548), (3, 549), (3, 550), (3, 551), (3, 552), (3, 553), (3, 554), (3, 555), (3, 556), (3, 557),
(3, 558), (3, 559), (3, 560), (3, 561), (3, 562), (3, 563), (3, 564), (3, 565), (3, 568), (3, 569),
(3, 570), (3, 575), (3, 576), (3, 577), (3, 578), (3, 579), (3, 580), (3, 581), (3, 582), (3, 583),
(3, 584), (3, 585), (3, 586), (3, 587), (3, 588), (3, 589), (3, 590), (3, 591), (3, 592), (3, 593),
(3, 594), (3, 595), (3, 596), (3, 597), (3, 598), (3, 599), (3, 600), (3, 601), (3, 602), (3, 603),
(3, 604), (3, 605), (3, 606), (3, 607), (3, 608), (3, 609), (3, 610), (3, 611), (3, 612), (3, 613),
(3, 614), (3, 615), (3, 616), (3, 617), (3, 618), (3, 619), (3, 620), (3, 621), (3, 622), (3, 623),
(3, 624), (3, 625), (3, 854), (3, 861), (3, 862), (3, 864), (3, 874), (3, 875), (3, 878), (3, 879),
(4, 35), (4, 36), (4, 37), (4, 38), (4, 39), (4, 40), (4, 88), (4, 89), (4, 90), (4, 91),
(4, 92), (4, 519), (4, 520), (4, 521), (4, 522), (4, 523), (4, 524), (4, 525), (4, 526), (4, 527),
(4, 528), (4, 529), (4, 530), (4, 531), (4, 532), (4, 533), (4, 534), (4, 535), (4, 536), (4, 537),
(4, 538), (4, 539), (4, 540), (4, 541), (4, 542), (4, 543), (4, 544), (4, 545), (4, 546), (4, 547),
(4, 548), (4, 549), (4, 550), (4, 551), (4, 552), (4, 553), (4, 554), (4, 555), (4, 556), (4, 557),
(4, 558), (4, 559), (4, 560), (4, 561), (4, 562), (4, 563), (4, 564), (4, 565), (4, 568), (4, 569),
(4, 570), (4, 575), (4, 576), (4, 577), (4, 578), (4, 579), (4, 580), (4, 581), (4, 582), (4, 583),
(4, 584), (4, 585), (4, 586), (4, 587), (4, 588), (4, 589), (4, 590), (4, 591), (4, 592), (4, 593),
(4, 594), (4, 595), (4, 596), (4, 597), (4, 598), (4, 599), (4, 600), (4, 601), (4, 602), (4, 603),
(4, 604), (4, 605), (4, 606), (4, 607), (4, 608), (4, 609), (4, 610), (4, 611), (4, 612), (4, 613),
(4, 614), (4, 615), (4, 616), (4, 617), (4, 618), (4, 619), (4, 620), (4, 621), (4, 622), (4, 623),
(4, 624), (4, 625), (4, 854), (4, 861), (4, 862), (4, 864), (4, 874), (4, 875), (4, 878), (4, 879),
(10, 35), (10, 36), (10, 37), (10, 38), (10, 39), (10, 40), (10, 88), (10, 89), (10, 90), (10, 91),
(10, 92), (10, 519), (10, 520), (10, 521), (10, 522), (10, 523), (10, 524), (10, 525), (10, 526), (10, 527),
(10, 528), (10, 529), (10, 530), (10, 531), (10, 532), (10, 533), (10, 534), (10, 535), (10, 536), (10, 537),
(10, 538), (10, 539), (10, 540), (10, 541), (10, 542), (10, 543), (10, 544), (10, 545), (10, 546), (10, 547),
(10, 548), (10, 549), (10, 550), (10, 551), (10, 552), (10, 553), (10, 554), (10, 555), (10, 556), (10, 557),
(10, 558), (10, 559), (10, 560), (10, 561), (10, 562), (10, 563), (10, 564), (10, 565), (10, 566), (10, 567),
(10, 568), (10, 569), (10, 570), (10, 575), (10, 576), (10, 577), (10, 578), (10, 579), (10, 580), (10, 581),
(10, 582), (10, 583), (10, 584), (10, 585), (10, 586), (10, 587), (10, 588), (10, 589), (10, 590), (10, 591),
(10, 592), (10, 593), (10, 599), (10, 600), (10, 601), (10, 602), (10, 603), (10, 604), (10, 605), (10, 606),
(10, 607), (10, 608), (10, 609), (10, 610), (10, 611), (10, 612), (10, 613), (10, 614), (10, 615), (10, 616),
(10, 617), (10, 618), (10, 619), (10, 620), (10, 621), (10, 622), (10, 623), (10, 624), (10, 625), (10, 894),
(10, 895), (10, 896), (10, 897), (10, 898), (10, 899), (10, 900), (10, 901), (10, 902), (10, 903), (10, 904),
(10, 905), (10, 906), (10, 907), (10, 908), (10, 909), (10, 910), (10, 911), (10, 912), (10, 913), (10, 914),
(10, 915), (10, 916), (10, 917), (10, 918), (10, 919), (10, 920), (10, 921);

-- ==================== CHECK ====================
-- Expected result: 8 boutiques, 3 new columns, 72 new laces
SELECT
  (SELECT COUNT(*) FROM boutiques) AS boutiques,
  (SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = 'wearcraft_db' AND table_name = 'customized_outfits'
     AND column_name IN ('height', 'picture', 'saved')) AS new_columns,
  (SELECT COUNT(*) FROM customization_options WHERE id BETWEEN 850 AND 921 AND option_type = 'LACE') AS new_laces;
