-- ============================================================
-- WearCraft database update 1: a place to keep each user's sizes
--
-- SAFE TO RUN, even twice: it only adds one new, empty table.
-- Your users, orders and everything else stay exactly as they are.
-- ============================================================

USE wearcraft_db;

-- One row for each user. All sizes are in inches.
CREATE TABLE IF NOT EXISTS user_measurements (
  user_id    BIGINT       NOT NULL PRIMARY KEY,
  bust       DECIMAL(5,2) NOT NULL,
  waist      DECIMAL(5,2) NOT NULL,
  hips       DECIMAL(5,2) NOT NULL,
  height     DECIMAL(5,2) NOT NULL,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ==================== CHECK ====================
-- Expected result: one row that says "Sizes table is ready"
SELECT 'Sizes table is ready' AS result
FROM information_schema.tables
WHERE table_schema = 'wearcraft_db' AND table_name = 'user_measurements';
