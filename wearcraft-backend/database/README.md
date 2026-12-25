# Database scripts

For a new computer, open these files in MySQL Workbench and run them one by one, in this order:

| Order | File | What it makes |
|---|---|---|
| 1 | `wearcraft_db.sql` | The database `wearcraft_db` with users, collections, outfits, shop products, bag, orders and messages |
| 2 | `wearcraft_db_update_1.sql` | The saved body sizes of each user |
| 3 | `wearcraft_db_update_2.sql` | The 8 option boxes and the metres of cloth for each outfit |
| 4 | `wearcraft_db_update_3.sql` | Many more fabrics, colours, sleeves, necklines and decorations |
| 5 | `wearcraft_db_update_4.sql` | Saved designs, boutiques, design orders and new laces |
| 6 | `wearcraft_db_update_5.sql` | The wishlist and realistic prices |

No script deletes anything. If `wearcraft_db.sql` says "database exists" (Error 1007), the database is already there.
