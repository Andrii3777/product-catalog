# Stage 2 Product catalog (React, TS, Nest.js)

## Description

Features to implement:

- All public pages must have a product search field
  - Search products by title or description
  - Search results should be grouped by category
  - Output format at the discretion of the developer
- Feedback form
- Main page
  - Recommended products
    - Output format at the discretion of the developer
    - The list of recommended products can be edited in the admin panel
  - Category list
    - Output format at the discretion of the developer
- Recently viewed products
  - Quantity limitation
- Recently added products
  - Display one random product under the category list section
  - Output format at the discretion of the developer
- Popular products
  - Show them by number of views
  - Output format at the discretion of the developer
- Product category page
  - List of products that are in this category
  - The list should be paginated
  - Filtering by price
  - Ordering by price, name, date
- Product details page
  - Title
  - Description
  - Price
  - Picture
  - The limitation should be based on the type and size of the file. The image must be rendered to the desired size on the server side. You have to keep the original image and a preview of the required size. Image processing algorithm at your discretion (crop excess, add white, etc.)
- Cart
  - List of all added products, grouped by quantity
  - Ability to change quantity
  - Ability to remove product
  - Ability to clear all cart
- Admin Panel
  - Products CRUD
  - Categories CRUD (nested, any number of levels)
  - List of orders

Backend should be implemented on Nest.js and PostgreSQL.
You can use any ready solution for the admin panel.

## Project setup

```bash
# Install
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod

# generate migrations

$ npm run migration:generate --name=CreateUserTables

# run migrations

$ npm run migration:run
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
