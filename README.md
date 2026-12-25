# WearCraft ♡

**Your Style, Your Creation.** WearCraft is a virtual fashion website. You choose an outfit, design it on a 3D dress form made from your own sizes, see the price change with every choice, and order it from a boutique.

## What you can do

- Look at 12 outfits in Indian, Western and Korean wear
- Save your bust, waist, hips and height once, and see a 3D dress form in your shape
- Design an outfit with 8 boxes of choices, such as fabric, colour, sleeves, neckline and lace
- See the bill: price per metre × metres of cloth, plus every other choice
- Save designs, order them from a boutique, see the estimated delivery date and rate the boutique
- Buy ready-made outfits with a shopping bag, and keep a wishlist
- Use it on a computer or a phone

## Made with

| Part | Tools |
|---|---|
| Website | HTML, CSS, JavaScript, Three.js r128 |
| Backend | Java 17, Spring Boot 3, Maven |
| Database | MySQL 8 |

Passwords are saved only as BCrypt hashes, and logins use signed tokens (JWT).

## Folders

- `WearCraft-Website` – the pages, styles, scripts and photos
- `wearcraft-backend` – the Spring Boot project
- `wearcraft-backend/database` – the database scripts

## How to run it

You need Java 17, MySQL 8 and Eclipse (or Maven). The 3D dress form also needs the internet, because Three.js is loaded from it.

1. **Database:** run the scripts in [`wearcraft-backend/database`](wearcraft-backend/database/README.md) in MySQL Workbench, in the order written there.
2. **Settings:** in `wearcraft-backend/src/main/resources`, copy `application.properties.example`, name the copy `application.properties`, and put your MySQL password in it.
3. **Backend:** in Eclipse choose File, Import, Existing Maven Projects, and open `wearcraft-backend`. Then run `WearcraftBackendApplication.java` as a Java application. Without Eclipse: `mvn spring-boot:run` inside `wearcraft-backend`.
4. Open **http://localhost:8080** in the browser.

Keep the two folders next to each other, because the backend also shows the website. To open it on a phone in the same Wi-Fi, use the address that the backend writes in the console.

## Good to know

This is a college project. Payments are only a demo, the boutiques and their ratings are made-up samples, and the prices are examples close to Indian market prices. The 3D dress form is a simple model, so real cloth will fall a little differently.

The files `application.properties` (MySQL password) and `wearcraft-login.key` (login key, made on the first start) are private and are not in this repository.
