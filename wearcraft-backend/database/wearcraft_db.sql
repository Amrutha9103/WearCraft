-- ============================================================
-- WearCraft database script (MySQL 8)
-- Creates the database wearcraft_db with 11 tables and sample data.
--
-- SAFE TO RUN: this script never deletes anything.
-- If wearcraft_db already exists, the first command stops with
-- "Error Code: 1007 ... database exists". Nothing is lost.
-- ============================================================

CREATE DATABASE wearcraft_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wearcraft_db;

-- 1. People who register. The password is stored only as a BCrypt hash.
CREATE TABLE users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'CUSTOMER',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Indian Wear, Western Wear, Korean Wear
CREATE TABLE collections (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(50)  NOT NULL UNIQUE,
  description VARCHAR(255),
  image_url   VARCHAR(255)
);

-- 3. The 12 outfits that can be customized
CREATE TABLE outfit_categories (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  collection_id BIGINT        NOT NULL,
  name          VARCHAR(50)   NOT NULL UNIQUE,
  description   VARCHAR(255),
  image_url     VARCHAR(255),
  base_price    DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (collection_id) REFERENCES collections(id)
);

-- 4. Ready-made outfits on the Shop page
CREATE TABLE products (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT        NOT NULL,
  name        VARCHAR(100)  NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  image_url   VARCHAR(255),
  FOREIGN KEY (category_id) REFERENCES outfit_categories(id)
);

-- 5. Colours, fabrics, necks, sleeves and laces with their extra price.
--    category_id empty (NULL) means the option is for every outfit.
CREATE TABLE customization_options (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  option_type      ENUM('COLOUR','FABRIC','NECK','SLEEVE','LACE') NOT NULL,
  name             VARCHAR(50)   NOT NULL,
  hex_code         VARCHAR(7),
  price_adjustment DECIMAL(10,2) NOT NULL DEFAULT 0,
  category_id      BIGINT,
  FOREIGN KEY (category_id) REFERENCES outfit_categories(id)
);

-- 6. Designs saved by users. Measurements are in inches.
CREATE TABLE customized_outfits (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT        NOT NULL,
  category_id BIGINT        NOT NULL,
  colour_id   BIGINT,
  fabric_id   BIGINT,
  neck_id     BIGINT,
  sleeve_id   BIGINT,
  lace_id     BIGINT,
  bust        DECIMAL(5,2)  NOT NULL,
  waist       DECIMAL(5,2)  NOT NULL,
  hips        DECIMAL(5,2)  NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)     REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES outfit_categories(id),
  FOREIGN KEY (colour_id)   REFERENCES customization_options(id),
  FOREIGN KEY (fabric_id)   REFERENCES customization_options(id),
  FOREIGN KEY (neck_id)     REFERENCES customization_options(id),
  FOREIGN KEY (sleeve_id)   REFERENCES customization_options(id),
  FOREIGN KEY (lace_id)     REFERENCES customization_options(id)
);

-- 7. One cart for each user
CREATE TABLE cart (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT   NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 8. Each item is EITHER a ready-made product OR a customized outfit
CREATE TABLE cart_items (
  id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
  cart_id              BIGINT        NOT NULL,
  product_id           BIGINT,
  customized_outfit_id BIGINT,
  size_label           VARCHAR(20)   NOT NULL,
  quantity             INT           NOT NULL DEFAULT 1,
  unit_price           DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (cart_id)              REFERENCES cart(id),
  FOREIGN KEY (product_id)           REFERENCES products(id),
  FOREIGN KEY (customized_outfit_id) REFERENCES customized_outfits(id),
  CONSTRAINT chk_cart_quantity CHECK (quantity > 0),
  CONSTRAINT chk_cart_one_kind CHECK ((product_id IS NULL) <> (customized_outfit_id IS NULL))
);

-- 9. Placed orders with the delivery address
CREATE TABLE orders (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id          BIGINT        NOT NULL,
  total_amount     DECIMAL(10,2) NOT NULL,
  status           VARCHAR(20)   NOT NULL DEFAULT 'PLACED',
  payment_method   VARCHAR(30)   NOT NULL,
  shipping_name    VARCHAR(100)  NOT NULL,
  shipping_phone   VARCHAR(15)   NOT NULL,
  shipping_address VARCHAR(255)  NOT NULL,
  shipping_city    VARCHAR(100)  NOT NULL,
  shipping_pincode VARCHAR(10)   NOT NULL,
  created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 10. Items inside each order. The name and price are copied here,
--     so old orders stay correct even if a price changes later.
CREATE TABLE order_items (
  id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id             BIGINT        NOT NULL,
  product_id           BIGINT,
  customized_outfit_id BIGINT,
  item_name            VARCHAR(150)  NOT NULL,
  size_label           VARCHAR(20)   NOT NULL,
  quantity             INT           NOT NULL,
  unit_price           DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id)             REFERENCES orders(id),
  FOREIGN KEY (product_id)           REFERENCES products(id),
  FOREIGN KEY (customized_outfit_id) REFERENCES customized_outfits(id),
  CONSTRAINT chk_order_quantity CHECK (quantity > 0),
  CONSTRAINT chk_order_one_kind CHECK ((product_id IS NULL) <> (customized_outfit_id IS NULL))
);

-- 11. Messages from the Contact page
CREATE TABLE contact_messages (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL,
  subject    VARCHAR(150) NOT NULL,
  message    TEXT         NOT NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==================== SAMPLE DATA ====================

INSERT INTO collections (id, name, description, image_url) VALUES
(1, 'Indian Wear',  'Timeless Anarkalis, Lehengas, Sarees and Shararas.',     'indian.png'),
(2, 'Western Wear', 'Everyday T-shirts, Jeans, Bodycons and Tops.',           'western.png'),
(3, 'Korean Wear',  'Soft, trendy Korean tops, skirts, dresses and co-ords.', 'korean.png');

INSERT INTO outfit_categories (id, collection_id, name, description, image_url, base_price) VALUES
(1,  1, 'Anarkali',       'Flowing, flared silhouette with graceful elegance.', 'anarkali.png',    3499),
(2,  1, 'Lehenga',        'Festive and bridal-ready skirt-and-blouse sets.',    'lehenga.png',     5999),
(3,  1, 'Saree',          'Classic drape in endless colours and fabrics.',      'saree.png',       4299),
(4,  1, 'Sharara',        'Wide-leg flared pants with a royal look.',           'sharara.png',     3799),
(5,  2, 'T-Shirts',       'Comfortable everyday tees you can make your own.',   'tshirts.png',      699),
(6,  2, 'Jeans',          'Classic denim in your favourite fit and wash.',      'jeans.png',       1599),
(7,  2, 'Bodycon',        'Figure-hugging dresses for evenings out.',           'bodycon.png',     1999),
(8,  2, 'Tops',           'Stylish tops for every occasion.',                   'tops.png',         899),
(9,  3, 'Korean Tops',    'Soft, trendy tops inspired by Seoul street style.',  'korean-tops.png', 1099),
(10, 3, 'Skirts',         'Pleated and flowy skirts with a youthful look.',     'skirts.png',      1299),
(11, 3, 'A-line Dresses', 'Flattering dresses with a cute, flared shape.',      'aline.png',       2299),
(12, 3, 'Co-ord Sets',    'Matching sets that are effortless to style.',        'coord.png',       2499);

INSERT INTO products (id, category_id, name, price, image_url) VALUES
(1,  1,  'Royal Anarkali Suit',     3499, 'anarkali.png'),
(2,  2,  'Festive Lehenga Set',     5999, 'lehenga.png'),
(3,  3,  'Classic Silk Saree',      4299, 'saree.png'),
(4,  4,  'Embroidered Sharara',     3799, 'sharara.png'),
(5,  5,  'Everyday Cotton T-Shirt',  699, 'tshirts.png'),
(6,  6,  'High-Waist Blue Jeans',   1599, 'jeans.png'),
(7,  7,  'Evening Bodycon Dress',   1999, 'bodycon.png'),
(8,  8,  'Casual Summer Top',        899, 'tops.png'),
(9,  9,  'Soft Korean Top',         1099, 'korean-tops.png'),
(10, 10, 'Pleated Mini Skirt',      1299, 'skirts.png'),
(11, 11, 'A-line Pastel Dress',     2299, 'aline.png'),
(12, 12, 'Matching Co-ord Set',     2499, 'coord.png');

INSERT INTO customization_options (id, option_type, name, hex_code, price_adjustment) VALUES
(1,  'COLOUR', 'Burgundy',      '#8b1838', 0),
(2,  'COLOUR', 'Rose Pink',     '#c84f70', 0),
(3,  'COLOUR', 'Blush',         '#f4c6c6', 0),
(4,  'COLOUR', 'Red',           '#c62828', 0),
(5,  'COLOUR', 'Coral',         '#ff7f50', 0),
(6,  'COLOUR', 'Mustard',       '#d9a521', 0),
(7,  'COLOUR', 'Emerald',       '#0f7b4f', 0),
(8,  'COLOUR', 'Teal',          '#0f7c80', 0),
(9,  'COLOUR', 'Royal Blue',    '#2f4fb5', 0),
(10, 'COLOUR', 'Lavender',      '#b497d6', 0),
(11, 'COLOUR', 'Ivory',         '#fffff0', 0),
(12, 'COLOUR', 'Black',         '#1c1c1c', 0),
(13, 'FABRIC', 'Cotton',        NULL,   0),
(14, 'FABRIC', 'Linen',         NULL, 150),
(15, 'FABRIC', 'Jersey',        NULL, 100),
(16, 'FABRIC', 'Chiffon',       NULL, 300),
(17, 'FABRIC', 'Georgette',     NULL, 400),
(18, 'FABRIC', 'Satin',         NULL, 600),
(19, 'FABRIC', 'Silk',          NULL, 800),
(20, 'NECK',   'Round',         NULL,   0),
(21, 'NECK',   'V-Neck',        NULL,  50),
(22, 'NECK',   'Square',        NULL,  80),
(23, 'NECK',   'Boat',          NULL,  80),
(24, 'NECK',   'High Collar',   NULL, 100),
(25, 'NECK',   'Sweetheart',    NULL, 120),
(26, 'NECK',   'Halter',        NULL, 150),
(27, 'SLEEVE', 'Sleeveless',    NULL,   0),
(28, 'SLEEVE', 'Cap',           NULL,  50),
(29, 'SLEEVE', 'Short',         NULL,  80),
(30, 'SLEEVE', 'Puff',          NULL, 100),
(31, 'SLEEVE', 'Elbow',         NULL, 100),
(32, 'SLEEVE', 'Three-Quarter', NULL, 120),
(33, 'SLEEVE', 'Full',          NULL, 150),
(34, 'LACE',   'No Lace',       NULL,   0),
(35, 'LACE',   'Crochet',       NULL, 250),
(36, 'LACE',   'Floral',        NULL, 300),
(37, 'LACE',   'Scalloped',     NULL, 350),
(38, 'LACE',   'Sequin Border', NULL, 400),
(39, 'LACE',   'Pearl Trim',    NULL, 450),
(40, 'LACE',   'Gold Border',   NULL, 500);

-- ==================== CHECK ====================
-- Expected result: 11 tables, 12 outfits, 12 products, 40 options
SELECT
  (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'wearcraft_db') AS tables_made,
  (SELECT COUNT(*) FROM outfit_categories)     AS outfits,
  (SELECT COUNT(*) FROM products)              AS products,
  (SELECT COUNT(*) FROM customization_options) AS options_count;
