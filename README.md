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

## Key Features

### Technologies Used

#### Backend:

- Node.js
- Nest.js
- PostgreSQL
- TypeORM
- TypeScript
- JWT authentication
- Swagger documentation

#### Frontend:

- React
- Vite

## Environment Variables

### Server Configuration (`server/.env`)

#### Server Configuration

- `PORT` - Port for Nest.js server
- `API_BASE_PATH` - Base path for API endpoints
- `CLIENT_URL` - Frontend URL for CORS

#### JWT Configuration

- `JWT_ACCESS_SECRET` - Secret for access tokens
- `JWT_REFRESH_SECRET` - Secret for refresh tokens
- `ACCESS_TOKEN_AGE_SECONDS` - Access token TTL
- `REFRESH_TOKEN_AGE_SECONDS` - Refresh token TTL

#### Database Configuration

- `POSTGRES_HOST` - Database host
- `POSTGRES_PORT` - Database port
- `POSTGRES_USER` - Database user
- `POSTGRES_PASSWORD` - Database password
- `POSTGRES_DATABASE` - Database name

### Client Configuration (`client/.env`)

- `VITE_BASE_URL` - Backend base URL
- `VITE_BASE_PATH` - API base path

## Database

This section provides an overview of the database structure, including the tables, fields, and relationships.

### Tables

[Database structure](db-structure.png)

#### 1. `users`

Stores user account information, including authentication and role details.

| Field           | Type         | Constraints                                         | Description                 |
| --------------- | ------------ | --------------------------------------------------- | --------------------------- |
| `id`            | UUID         | PRIMARY KEY                                         | Unique user identifier      |
| `name`          | VARCHAR(100) | NOT NULL, LENGTH(2,100)                             | User's name                 |
| `email`         | VARCHAR(255) | NOT NULL, UNIQUE, VALID EMAIL                       | User's email address        |
| `password_hash` | TEXT         | NOT NULL                                            | Hashed password             |
| `role`          | ENUM         | NOT NULL, DEFAULT 'USER', VALUES: ['USER', 'ADMIN'] | User's role (USER or ADMIN) |
| `created_at`    | TIMESTAMP    | NOT NULL, DEFAULT CURRENT_TIMESTAMP                 | Account creation timestamp  |

**Relationships:**

- One-to-Many with `refresh_tokens` (user can have multiple refresh tokens).
- One-to-Many with `cart_items` (user can have multiple cart items).
- One-to-Many with `orders` (user can have multiple orders).
- One-to-Many with `feedback` (user can leave multiple feedbacks).
- One-to-Many with `viewed_products` (user can view multiple products).

---

#### 2. `refresh_tokens`

Stores refresh tokens for JWT authentication.

| Field           | Type      | Constraints                                        | Description              |
| --------------- | --------- | -------------------------------------------------- | ------------------------ |
| `id`            | UUID      | PRIMARY KEY                                        | Unique token identifier  |
| `refresh_token` | TEXT      | NOT NULL, UNIQUE                                   | JWT refresh token        |
| `user_id`       | UUID      | NOT NULL, REFERENCES `users(id)` ON DELETE CASCADE | Associated user ID       |
| `created_at`    | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP                | Token creation timestamp |

**Relationships:**

- Many-to-One with `users` (each token belongs to one user).

---

#### 3. `products`

Stores product information for the e-commerce platform.

| Field            | Type          | Constraints                         | Description                                      |
| ---------------- | ------------- | ----------------------------------- | ------------------------------------------------ |
| `id`             | UUID          | PRIMARY KEY                         | Unique product identifier                        |
| `title`          | VARCHAR(255)  | NOT NULL                            | Product title                                    |
| `description`    | TEXT          | NOT NULL                            | Product description                              |
| `price`          | DECIMAL(10,2) | NOT NULL                            | Product price                                    |
| `views`          | INTEGER       | NOT NULL, DEFAULT 0, MIN 0          | Number of views                                  |
| `is_recommended` | BOOLEAN       | NOT NULL, DEFAULT FALSE             | Whether product is recommended                   |
| `created_at`     | TIMESTAMP     | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Creation timestamp                               |
| `updated_at`     | TIMESTAMP     | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last update timestamp                            |
| `search_vector`  | TSVECTOR      | GENERATED ALWAYS                    | Full-text search index for title and description |

**Notes:**

- The `search_vector` column is a generated `tsvector` column that enables efficient full-text search on `title` and `description` using PostgreSQL's full-text search capabilities. It is defined as:
  ```sql
  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || coalesce(description, ''))) STORED
  ```
  This concatenates `title` and `description` (with a space separator), handles `NULL` values in `description` using `coalesce`, and applies English-language tokenization and stemming.
- A GIN index (`products_search_vector_idx`) is created on `search_vector` to optimize search queries.
- The `to_tsvector('english', ...)` configuration supports English-language text search with stemming and tokenization. For other languages (e.g., Russian), the configuration can be adjusted in the migration.

**Relationships:**

- Many-to-Many with `categories` via `product_categories` join table.
- One-to-Many with `images` (product can have multiple images).
- One-to-Many with `viewed_products` (product can be viewed by multiple users).
- One-to-Many with `cart_items` (product can be in multiple carts).
- One-to-Many with `order_items` (product can be in multiple orders).
- One-to-Many with `feedback` (product can have multiple feedbacks).

---

#### 4. `categories`

Stores product categories in a nested-set tree structure.

| Field        | Type         | Constraints                         | Description                |
| ------------ | ------------ | ----------------------------------- | -------------------------- |
| `id`         | UUID         | PRIMARY KEY                         | Unique category identifier |
| `name`       | VARCHAR(255) | NOT NULL                            | Category name              |
| `created_at` | TIMESTAMP    | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Creation timestamp         |

**Tree Structure:**

- Uses `nested-set` for hierarchical organization.
- `children` (TreeChildren): References child categories.
- `parent` (TreeParent): References parent category (nullable for root).

**Relationships:**

- Many-to-Many with `products` via `product_categories` join table.

---

#### 5. `images`

Stores image metadata for products.

| Field           | Type    | Constraints                                           | Description                      |
| --------------- | ------- | ----------------------------------------------------- | -------------------------------- |
| `id`            | UUID    | PRIMARY KEY                                           | Unique image identifier          |
| `product_id`    | UUID    | NOT NULL, REFERENCES `products(id)` ON DELETE CASCADE | Associated product ID            |
| `original_path` | TEXT    | NOT NULL                                              | Path to original image           |
| `preview_path`  | TEXT    | NULLABLE                                              | Path to preview image (optional) |
| `file_size`     | INTEGER | NULLABLE                                              | File size in bytes (optional)    |

**Relationships:**

- Many-to-One with `products` (each image belongs to one product).

---

#### 6. `cart_items`

Stores items in a user's shopping cart.

| Field        | Type      | Constraints                                           | Description                 |
| ------------ | --------- | ----------------------------------------------------- | --------------------------- |
| `id`         | UUID      | PRIMARY KEY                                           | Unique cart item identifier |
| `quantity`   | INTEGER   | NOT NULL, MIN 1                                       | Quantity of the product     |
| `user_id`    | UUID      | NOT NULL, REFERENCES `users(id)` ON DELETE CASCADE    | Associated user ID          |
| `product_id` | UUID      | NOT NULL, REFERENCES `products(id)` ON DELETE CASCADE | Associated product ID       |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP                   | Creation timestamp          |

**Constraints:**

- UNIQUE constraint on (`user_id`, `product_id`) to prevent duplicate products in a user's cart.

**Relationships:**

- Many-to-One with `users` (each cart item belongs to one user).
- Many-to-One with `products` (each cart item references one product).

---

#### 7. `orders`

Stores user orders.

| Field              | Type      | Constraints                                                                                   | Description             |
| ------------------ | --------- | --------------------------------------------------------------------------------------------- | ----------------------- |
| `id`               | UUID      | PRIMARY KEY                                                                                   | Unique order identifier |
| `delivery_address` | TEXT      | NOT NULL                                                                                      | Delivery address        |
| `contact_phone`    | VARCHAR   | NOT NULL                                                                                      | Contact phone number    |
| `status`           | ENUM      | NOT NULL, DEFAULT 'pending', VALUES: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'] | Order status            |
| `created_at`       | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP                                                           | Creation timestamp      |
| `user_id`          | UUID      | NULLABLE, REFERENCES `users(id)` ON DELETE SET NULL                                           | Associated user ID      |

**Relationships:**

- Many-to-One with `users` (each order belongs to one user).
- One-to-Many with `order_items` (order can have multiple items).

---

#### 8. `order_items`

Stores individual items within an order.

| Field           | Type          | Constraints                                            | Description                     |
| --------------- | ------------- | ------------------------------------------------------ | ------------------------------- |
| `id`            | UUID          | PRIMARY KEY                                            | Unique order item identifier    |
| `product_title` | VARCHAR(255)  | NOT NULL                                               | Product title at order time     |
| `product_price` | DECIMAL(10,2) | NOT NULL                                               | Product price at order time     |
| `quantity`      | INTEGER       | NOT NULL                                               | Quantity of the product         |
| `total_price`   | DECIMAL(10,2) | NOT NULL                                               | Total price (price \* quantity) |
| `order_id`      | UUID          | NOT NULL, REFERENCES `orders(id)` ON DELETE CASCADE    | Associated order ID             |
| `product_id`    | UUID          | NULLABLE, REFERENCES `products(id)` ON DELETE SET NULL | Associated product ID           |

**Relationships:**

- Many-to-One with `orders` (each item belongs to one order).
- Many-to-One with `products` (each item references one product).

---

#### 9. `feedback`

Stores user feedback for products.

| Field        | Type      | Constraints                                            | Description                |
| ------------ | --------- | ------------------------------------------------------ | -------------------------- |
| `id`         | UUID      | PRIMARY KEY                                            | Unique feedback identifier |
| `rating`     | SMALLINT  | NULLABLE, MIN 1, MAX 5                                 | Rating (1-5 stars)         |
| `message`    | TEXT      | NOT NULL                                               | Feedback message           |
| `user_id`    | UUID      | NOT NULL, REFERENCES `users(id)` ON DELETE CASCADE     | Associated user ID         |
| `product_id` | UUID      | NULLABLE, REFERENCES `products(id)` ON DELETE SET NULL | Associated product ID      |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP                    | Creation timestamp         |

**Relationships:**

- Many-to-One with `users` (each feedback is from one user).
- Many-to-One with `products` (each feedback is for one product).

---

#### 10. `viewed_products`

Tracks products viewed by users.

| Field        | Type      | Constraints                                           | Description            |
| ------------ | --------- | ----------------------------------------------------- | ---------------------- |
| `id`         | UUID      | PRIMARY KEY                                           | Unique view identifier |
| `user_id`    | UUID      | NOT NULL, REFERENCES `users(id)` ON DELETE CASCADE    | Associated user ID     |
| `product_id` | UUID      | NOT NULL, REFERENCES `products(id)` ON DELETE CASCADE | Associated product ID  |
| `viewed_at`  | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP                   | View timestamp         |

**Constraints:**

- UNIQUE constraint on (`user_id`, `product_id`) to prevent duplicate views.

**Relationships:**

- Many-to-One with `users` (each view is by one user).
- Many-to-One with `products` (each view is for one product).

---

#### 11. `product_categories` (Join Table)

Join table for the Many-to-Many relationship between `products` and `categories`.

| Field         | Type | Constraints                                             | Description            |
| ------------- | ---- | ------------------------------------------------------- | ---------------------- |
| `category_id` | UUID | NOT NULL, REFERENCES `categories(id)` ON DELETE CASCADE | Associated category ID |
| `product_id`  | UUID | NOT NULL, REFERENCES `products(id)` ON DELETE CASCADE   | Associated product ID  |

**Constraints:**

- Composite PRIMARY KEY on (`category_id`, `product_id`).

---

### Notes

- All tables use UUIDs for primary keys to ensure uniqueness and scalability.
- Timestamps use `TIMESTAMP WITH TIME ZONE` for consistency across time zones.
- Cascade deletes are used where appropriate to maintain data integrity (e.g., deleting a user removes their cart items).
- The `categories` table uses a `nested-set` tree structure for efficient hierarchical queries.
- Validation constraints (e.g., `Min`, `Max`, `IsNotEmpty`) are enforced at the application level using `class-validator`.

## API Endpoints

### Base URL

`api/v1`

### Response Format

All endpoints return responses in the following format:

```json
{
  "ok": boolean,
  "code": number,
  "message": string,
  "data": object | null
}
```

### Auth module

#### 1. Signup

**Endpoint:**
`POST /auth/signup`

**Description:**
Registers a new user and generates JWT access and refresh tokens.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "name": "John Doe"
}
```

**Responses:**

- **201 Created:**

  ```json
  {
    "ok": true,
    "code": 201,
    "message": "User signed up successfully",
    "data": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "role": "USER"
    }
  }
  ```

  - Sets `accessToken` and `refreshToken` cookies.

- **400 Bad Request:**
  ```json
  {
    "ok": false,
    "code": 400,
    "message": "That email is already in use",
    "data": null
  }
  ```

#### 2. Login

**Endpoint:**
`POST /auth/login`

**Description:**
Authenticates a user with email and password, generating JWT access and refresh tokens.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "User logged in successfully",
    "data": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "role": "USER"
    }
  }
  ```

  - Sets `accessToken` and `refreshToken` cookies.

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Email or password is incorrect",
    "data": null
  }
  ```

#### 3. Logout

**Endpoint:**
`GET /auth/logout`

**Description:**
Logs out the user by invalidating the refresh token and clearing authentication cookies. Requires a valid `accessToken` and `refreshToken` in cookies.

**Request Cookies:**

- `accessToken`: Valid JWT access token.
- `refreshToken`: Valid JWT refresh token.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "User logged out successfully",
    "data": null
  }
  ```

  - Clears `accessToken` and `refreshToken` cookies.

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

#### 4. Refresh Token

**Endpoint:**
`GET /auth/refresh`

**Description:**
Generates new access and refresh tokens using the provided refresh token in cookies.

**Request Cookies:**

- `refreshToken`: Valid JWT refresh token.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Tokens refreshed successfully",
    "data": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "role": "USER"
    }
  }
  ```

  - Sets new `accessToken` and `refreshToken` cookies.

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "No refresh token is found",
    "data": null
  }
  ```
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Refresh token is not valid",
    "data": null
  }
  ```

#### 5. Verify Authentication

**Endpoint:**
`GET /auth/verify`

**Description:**
Verifies if the user is authenticated by checking the `accessToken` cookie.

**Request Cookies:**

- `accessToken`: Valid JWT access token.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "User is authenticated",
    "data": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "role": "USER"
    }
  }
  ```

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

#### Notes

- The `/auth/signup` and `/auth/login` endpoints are publicly accessible but set HTTP-only cookies (`accessToken`, `refreshToken`) upon success.
- The `/auth/refresh` endpoint relies on the `refreshToken` cookie to generate new tokens.
- Error responses include appropriate HTTP status codes and descriptive messages.
- UUIDs are used for user IDs to ensure uniqueness.

### Category module

#### 1. Admin - Create Category

**Endpoint:**
`POST /admin/categories`

**Description:**
Creates a new category, optionally assigning it to a parent category. Requires admin authentication.

**Request Body:**

```json
{
  "name": "Electronics",
  "parentId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Responses:**

- **201 Created:**

  ```json
  {
    "ok": true,
    "code": 201,
    "message": "Category created successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "Electronics",
      "parent": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Parent Category"
      },
      "children": [],
      "createdAt": "2025-05-13T11:40:00.000Z"
    }
  }
  ```

- **400 Bad Request:**

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Validation failed",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Parent category not found",
    "data": null
  }
  ```

#### 2. Admin - Update Category

**Endpoint:**
`PATCH /admin/categories/:id`

**Description:**
Updates an existing category by ID, allowing changes to its name or parent category. Requires admin authentication.

**Parameters:**

- `id`: UUID of the category (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Request Body:**

```json
{
  "name": "Updated Electronics",
  "parentId": "550e8400-e29b-41d4-a716-446655440002"
}
```

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Category updated successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "Updated Electronics",
      "parent": {
        "id": "550e8400-e29b-41d4-a716-446655440002",
        "name": "New Parent Category"
      },
      "children": [],
      "createdAt": "2025-05-13T11:40:00.000Z"
    }
  }
  ```

- **400 Bad Request:**

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Category cannot be its own parent",
    "data": null
  }
  ```

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Parent category cannot be a descendant of the current category",
    "data": null
  }
  ```

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Validation failed",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Category not found",
    "data": null
  }
  ```
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Parent category not found",
    "data": null
  }
  ```

#### 3. Admin - Delete Category

**Endpoint:**
`DELETE /admin/categories/:id`

**Description:**
Deletes a category and its descendants, removing associated product-category relationships. Requires admin authentication.

**Parameters:**

- `id`: UUID of the category (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Category deleted successfully",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Category not found",
    "data": null
  }
  ```

#### 4. Admin - Get Categories Tree

**Endpoint:**
`GET /admin/categories`

**Description:**
Retrieves the hierarchical tree of all categories. Requires admin authentication.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Categories tree retrieved successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Root Category",
        "children": [
          {
            "id": "550e8400-e29b-41d4-a716-446655440001",
            "name": "Electronics",
            "children": [],
            "createdAt": "2025-05-13T11:40:00.000Z"
          }
        ],
        "createdAt": "2025-05-13T11:40:00.000Z"
      }
    ]
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**
  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

#### 5. Get Categories Tree

**Endpoint:**
`GET /categories`

**Description:**
Retrieves the hierarchical tree of all categories. Publicly accessible.

**Responses:**

- **200 OK:**
  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Categories tree retrieved successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "Root Category",
        "children": [
          {
            "id": "550e8400-e29b-41d4-a716-446655440001",
            "name": "Electronics",
            "children": [],
            "createdAt": "2025-05-13T11:40:00.000Z"
          }
        ],
        "createdAt": "2025-05-13T11:40:00.000Z"
      }
    ]
  }
  ```

### Product module

#### 1. Admin - Create Product

**Endpoint:**
`POST /admin/products`

**Description:**
Creates a new product. Requires admin authentication.

**Request Body:**

```json
{
  "title": "New Product",
  "description": "Product description",
  "price": 29.99,
  "categoryId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Responses:**

- **201 Created:**

  ```json
  {
    "ok": true,
    "code": 201,
    "message": "Product created successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "New Product",
      "description": "Product description",
      "price": 29.99,
      "views": 0,
      "isRecommended": false,
      "categories": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440000",
          "name": "Category Name"
        }
      ],
      "images": [],
      "createdAt": "2025-05-13T11:40:00.000Z",
      "updatedAt": "2025-05-13T11:40:00.000Z"
    }
  }
  ```

- **400 Bad Request:**

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Validation failed",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Category not found",
    "data": null
  }
  ```

#### 2. Admin - Update Product

**Endpoint:**
`PATCH /admin/products/:id`

**Description:**
Updates an existing product by ID. Requires admin authentication.

**Parameters:**

- `id`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Request Body:**

```json
{
  "title": "Updated Product",
  "description": "Updated description",
  "price": 39.99,
  "categoryId": "550e8400-e29b-41d4-a716-446655440002"
}
```

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Product updated successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Updated Product",
      "description": "Updated description",
      "price": 39.99,
      "views": 0,
      "isRecommended": false,
      "categories": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440002",
          "name": "New Category"
        }
      ],
      "images": [],
      "createdAt": "2025-05-13T11:40:00.000Z",
      "updatedAt": "2025-05-13T11:45:00.000Z"
    }
  }
  ```

- **400 Bad Request:**

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Validation failed",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Category not found",
    "data": null
  }
  ```

#### 3. Admin - Delete Product

**Endpoint:**
`DELETE /admin/products/:id`

**Description:**
Deletes a product by ID. Requires admin authentication.

**Parameters:**

- `id`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Product deleted successfully",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

#### 4. Admin - Get All Products

**Endpoint:**
`GET /admin/products`

**Description:**
Retrieves a paginated list of all products. Requires admin authentication.

**Query Parameters:**

- `page`: Page number (default: 1).
- `limit`: Number of items per page (default: 10).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Products retrieved successfully",
    "data": {
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "description": "Description",
          "price": 29.99,
          "views": 10,
          "isRecommended": false,
          "categories": [
            {
              "id": "550e8400-e29b-41d4-a716-446655440000",
              "name": "Category"
            }
          ],
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**
  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

#### 5. Admin - Add Product to Recommended

**Endpoint:**
`POST /admin/products/:id/recommend`

**Description:**
Marks a product as recommended. Requires admin authentication.

**Parameters:**

- `id`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Product added to recommended successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Product 1",
      "description": "Description",
      "price": 29.99,
      "views": 10,
      "isRecommended": true,
      "categories": [],
      "images": [],
      "createdAt": "2025-05-13T11:40:00.000Z",
      "updatedAt": "2025-05-13T11:45:00.000Z"
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

#### 6. Admin - Remove Product from Recommended

**Endpoint:**
`DELETE /admin/products/:id/recommend`

**Description:**
Removes a product from recommended status. Requires admin authentication.

**Parameters:**

- `id`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Product removed from recommended successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Product 1",
      "description": "Description",
      "price": 29.99,
      "views": 10,
      "isRecommended": false,
      "categories": [],
      "images": [],
      "createdAt": "2025-05-13T11:40:00.000Z",
      "updatedAt": "2025-05-13T11:45:00.000Z"
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

#### 7. Get All Products

**Endpoint:**
`GET /products`

**Description:**
Retrieves a paginated list of all products. Publicly accessible.

**Query Parameters:**

- `page`: Page number (default: 1).
- `limit`: Number of items per page (default: 10).

**Responses:**

- **200 OK:**
  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Products retrieved successfully",
    "data": {
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "description": "Description",
          "price": 29.99,
          "views": 10,
          "isRecommended": false,
          "categories": [
            {
              "id": "550e8400-e29b-41d4-a716-446655440000",
              "name": "Category"
            }
          ],
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

#### 8. Search Products

**Endpoint:**
`GET /products/search`

**Description:**
Searches products by title or description. Publicly accessible.

**Query Parameters:**

- `query`: Search term (required).
- `page`: Page number (default: 1).
- `limit`: Number of items per page (default: 10).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Products found successfully",
    "data": {
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "description": "Description",
          "price": 29.99,
          "views": 10,
          "isRecommended": false,
          "categories": [],
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

- **400 Bad Request:**
  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Query parameter is required",
    "data": null
  }
  ```

#### 9. Get Popular Products

**Endpoint:**
`GET /products/popular`

**Description:**
Retrieves popular products based on views within a specified period. Publicly accessible.

**Query Parameters:**

- `period`: Time period (`week`, `month`, `year`, default: all time).
- `page`: Page number (default: 1).
- `limit`: Number of items per page (default: 10).

**Responses:**

- **200 OK:**
  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Popular products retrieved successfully",
    "data": {
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "description": "Description",
          "price": 29.99,
          "views": 100,
          "isRecommended": false,
          "categories": [],
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

#### 10. Get Recently Viewed Products

**Endpoint:**
`GET /products/recently-viewed`

**Description:**
Retrieves a user's recently viewed products (up to 10). Requires authentication.

**Query Parameters:**

- `limit`: Number of items to return (default: 10).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Recently viewed products retrieved successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440002",
        "product": {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "description": "Description",
          "price": 29.99,
          "views": 10,
          "isRecommended": false,
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        },
        "viewedAt": "2025-05-13T11:40:00.000Z"
      }
    ]
  }
  ```

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

#### 11. Get Recommended Products

**Endpoint:**
`GET /products/recommended`

**Description:**
Retrieves a paginated list of recommended products. Publicly accessible.

**Query Parameters:**

- `page`: Page number (default: 1).
- `limit`: Number of items per page (default: 10).

**Responses:**

- **200 OK:**
  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Recommended products retrieved successfully",
    "data": {
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "description": "Description",
          "price": 29.99,
          "views": 10,
          "isRecommended": true,
          "categories": [],
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

#### 12. Get Product by ID

**Endpoint:**
`GET /products/:id`

**Description:**
Retrieves a product by ID. Publicly accessible, but tracks views for authenticated users.

**Parameters:**

- `id`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Product retrieved successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Product 1",
      "description": "Description",
      "price": 29.99,
      "views": 11,
      "isRecommended": false,
      "categories": [],
      "images": [],
      "feedbacks": [],
      "createdAt": "2025-05-13T11:40:00.000Z",
      "updatedAt": "2025-05-13T11:45:00.000Z"
    }
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

#### 13. Get Category Products

**Endpoint:**
`GET /products/category/:id`

**Description:**
Retrieves products in a category (including subcategories) with optional filters. Publicly accessible.

**Parameters:**

- `id`: UUID of the category (e.g., `550e8400-e29b-41d4-a716-446655440000`).

**Query Parameters:**

- `page`: Page number (default: 1).
- `limit`: Number of items per page (default: 10).
- `minPrice`: Minimum price filter (optional).
- `maxPrice`: Maximum price filter (optional).
- `sortBy`: Field to sort by (e.g., `price`, `title`, optional).
- `order`: Sort order (`ASC` or `DESC`, default: `ASC`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Category products retrieved successfully",
    "data": {
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "description": "Description",
          "price": 29.99,
          "views": 10,
          "isRecommended": false,
          "categories": [
            {
              "id": "550e8400-e29b-41d4-a716-446655440000",
              "name": "Category"
            }
          ],
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Category not found",
    "data": null
  }
  ```

### Cart module

#### 1. Get Cart

**Endpoint:**
`GET /cart`

**Description:**
Retrieves the authenticated user's cart. Requires authentication.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Cart retrieved successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440003",
        "quantity": 2,
        "product": {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1",
          "price": 29.99,
          "images": [],
          "createdAt": "2025-05-13T11:40:00.000Z",
          "updatedAt": "2025-05-13T11:40:00.000Z"
        },
        "createdAt": "2025-05-13T11:40:00.000Z"
      }
    ]
  }
  ```

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

#### 2. Add Item to Cart

**Endpoint:**
`POST /cart/add`

**Description:**
Adds an item to the authenticated user's cart. Requires authentication.

**Request Body:**

```json
{
  "productId": "550e8400-e29b-41d4-a716-446655440001",
  "quantity": 1
}
```

**Responses:**

- **201 Created:**

  ```json
  {
    "ok": true,
    "code": 201,
    "message": "Item added to cart successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "quantity": 1,
      "product": {
        "id": "550e8400-e29b-41d4-a716-446655440001",
        "title": "Product 1",
        "price": 29.99
      },
      "createdAt": "2025-05-13T11:40:00.000Z"
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

#### 3. Update Cart Items

**Endpoint:**
`POST /cart/update`

**Description:**
Updates quantities of multiple items in the authenticated user's cart. Requires authentication.

**Request Body:**

```json
{
  "items": [
    {
      "productId": "550e8400-e29b-41d4-a716-446655440001",
      "quantity": 3
    },
    {
      "productId": "550e8400-e29b-41d4-a716-446655440002",
      "quantity": 1
    }
  ]
}
```

**Responses:**

- **200 OK (All items updated successfully):**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "All items updated successfully",
    "data": [
      {
        "productId": "550e8400-e29b-41d4-a716-446655440001",
        "success": true,
        "message": "Cart item updated successfully"
      },
      {
        "productId": "550e8400-e29b-41d4-a716-446655440002",
        "success": true,
        "message": "Cart item updated successfully"
      }
    ]
  }
  ```

- **207 Multi-Status (Some items failed):**

  ```json
  {
    "ok": false,
    "code": 207,
    "message": "Some items were not updated",
    "data": [
      {
        "productId": "550e8400-e29b-41d4-a716-446655440001",
        "success": true,
        "message": "Cart item updated successfully"
      },
      {
        "productId": "550e8400-e29b-41d4-a716-446655440002",
        "success": false,
        "message": "Cart item not found"
      }
    ]
  }
  ```

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

#### 4. Remove Item from Cart

**Endpoint:**
`DELETE /cart/remove/:productId`

**Description:**
Removes an item from the authenticated user's cart. Requires authentication.

**Parameters:**

- `productId`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Item removed from cart successfully",
    "data": {
      "message": "Item removed from cart"
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Cart item not found",
    "data": null
  }
  ```

#### 5. Clear Cart

**Endpoint:**
`DELETE /cart/clear`

**Description:**
Clears all items from the authenticated user's cart. Requires authentication.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Cart cleared successfully",
    "data": {
      "message": "Cart cleared"
    }
  }
  ```

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

### Order module

#### 1. Admin - Get All Orders

**Endpoint:**
`GET /admin/orders`

**Description:**
Retrieves a list of all orders with user and item details. Requires admin authentication.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "List of all orders retrieved successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440003",
        "deliveryAddress": "123 Main St",
        "contactPhone": "555-1234",
        "status": "pending",
        "createdAt": "2025-05-13T11:40:00.000Z",
        "user": {
          "id": "550e8400-e29b-41d4-a716-446655440000",
          "email": "user@example.com",
          "name": "John Doe"
        },
        "items": [
          {
            "id": "550e8400-e29b-41d4-a716-446655440004",
            "productTitle": "Product 1",
            "productPrice": 29.99,
            "quantity": 2,
            "totalPrice": 59.98,
            "product": {
              "id": "550e8400-e29b-41d4-a716-446655440001",
              "title": "Product 1"
            }
          }
        ]
      }
    ]
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**
  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

#### 2. Admin - Get Order by ID

**Endpoint:**
`GET /admin/orders/:id`

**Description:**
Retrieves details of a specific order by ID, including user and item information. Requires admin authentication.

**Parameters:**

- `id`: UUID of the order (e.g., `550e8400-e29b-41d4-a716-446655440003`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Order details retrieved successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "deliveryAddress": "123 Main St",
      "contactPhone": "555-1234",
      "status": "pending",
      "createdAt": "2025-05-13T11:40:00.000Z",
      "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "email": "user@example.com",
        "name": "John Doe"
      },
      "items": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440004",
          "productTitle": "Product 1",
          "productPrice": 29.99,
          "quantity": 2,
          "totalPrice": 59.98,
          "product": {
            "id": "550e8400-e29b-41d4-a716-446655440001",
            "title": "Product 1"
          }
        }
      ]
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Order not found",
    "data": null
  }
  ```

#### 3. Admin - Update Order Status

**Endpoint:**
`PATCH /admin/orders/:id/status`

**Description:**
Updates the status of an order by ID. Requires admin authentication.

**Parameters:**

- `id`: UUID of the order (e.g., `550e8400-e29b-41d4-a716-446655440003`).

**Request Body:**

```json
{
  "status": "shipped"
}
```

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Order status updated successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "deliveryAddress": "123 Main St",
      "contactPhone": "555-1234",
      "status": "shipped",
      "createdAt": "2025-05-13T11:40:00.000Z"
    }
  }
  ```

- **400 Bad Request:**

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Invalid status value",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Order not found",
    "data": null
  }
  ```

#### 4. Create Order

**Endpoint:**
`POST /orders`

**Description:**
Creates a new order from the authenticated user's cart items. Clears the specified cart items upon success. Requires authentication.

**Request Body:**

```json
{
  "cartItemIds": [
    "550e8400-e29b-41d4-a716-446655440005",
    "550e8400-e29b-41d4-a716-446655440006"
  ],
  "deliveryAddress": "123 Main St",
  "contactPhone": "555-1234"
}
```

**Responses:**

- **201 Created:**

  ```json
  {
    "ok": true,
    "code": 201,
    "message": "Order created successfully from cart item",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "deliveryAddress": "123 Main St",
      "contactPhone": "555-1234",
      "status": "pending",
      "createdAt": "2025-05-13T11:40:00.000Z",
      "items": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440004",
          "productTitle": "Product 1",
          "productPrice": 29.99,
          "quantity": 2,
          "totalPrice": 59.98
        }
      ]
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "User not found",
    "data": null
  }
  ```
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "One or more cart items not found",
    "data": null
  }
  ```

#### 5. Get Order by ID

**Endpoint:**
`GET /orders/:id`

**Description:**
Retrieves details of a specific order by ID for the authenticated user. Requires authentication.

**Parameters:**

- `id`: UUID of the order (e.g., `550e8400-e29b-41d4-a716-446655440003`).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Order details retrieved successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "deliveryAddress": "123 Main St",
      "contactPhone": "555-1234",
      "status": "pending",
      "createdAt": "2025-05-13T11:40:00.000Z",
      "items": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440004",
          "productTitle": "Product 1",
          "productPrice": 29.99,
          "quantity": 2,
          "totalPrice": 59.98,
          "product": {
            "id": "550e8400-e29b-41d4-a716-446655440001",
            "title": "Product 1"
          }
        }
      ]
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Order not found",
    "data": null
  }
  ```

#### 6. Get User Orders

**Endpoint:**
`GET /orders`

**Description:**
Retrieves a list of all orders for the authenticated user, sorted by creation date (newest first). Requires authentication.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "User orders retrieved successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440003",
        "deliveryAddress": "123 Main St",
        "contactPhone": "555-1234",
        "status": "pending",
        "createdAt": "2025-05-13T11:40:00.000Z",
        "items": [
          {
            "id": "550e8400-e29b-41d4-a716-446655440004",
            "productTitle": "Product 1",
            "productPrice": 29.99,
            "quantity": 2,
            "totalPrice": 59.98
          }
        ]
      }
    ]
  }
  ```

- **401 Unauthorized:**
  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

### Feedback module

#### 1. Create Feedback

**Endpoint:**
`POST /feedback`

**Description:**
Creates a new feedback entry for a product by the authenticated user. Requires authentication.

**Request Body:**

```json
{
  "productId": "550e8400-e29b-41d4-a716-446655440001",
  "rating": 5,
  "message": "Great product, highly recommend!"
}
```

**Responses:**

- **201 Created:**

  ```json
  {
    "ok": true,
    "code": 201,
    "message": "Feedback created successfully",
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "rating": 5,
      "message": "Great product, highly recommend!",
      "createdAt": "2025-05-13T11:40:00.000Z",
      "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "email": "user@example.com",
        "name": "John Doe"
      },
      "product": {
        "id": "550e8400-e29b-41d4-a716-446655440001",
        "title": "Product 1"
      }
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "User not found",
    "data": null
  }
  ```
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

#### 2. Get Product Feedbacks

**Endpoint:**
`GET /feedback/product/:productId`

**Description:**
Retrieves paginated feedback entries for a specific product. Publicly accessible.

**Parameters:**

- `productId`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).

**Query Parameters:**

- `page`: Page number (default: 1).
- `limit`: Number of items per page (default: 10).

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Product feedbacks retrieved successfully",
    "data": {
      "data": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440002",
          "rating": 5,
          "message": "Great product, highly recommend!",
          "createdAt": "2025-05-13T11:40:00.000Z",
          "user": {
            "id": "550e8400-e29b-41d4-a716-446655440000",
            "email": "user@example.com",
            "name": "John Doe"
          }
        }
      ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 1,
        "totalPages": 1
      }
    }
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

### Image module

#### 1. Get All Images

**Endpoint:**
`GET /images`

**Description:**
Retrieves a list of all images stored in the system, including their associated product details. Publicly accessible. Unlike other endpoints, this returns a direct array wrapped in the `ResponseDto` format.

**Responses:**

- **200 OK:**
  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Images retrieved successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440003",
        "originalPath": "550e8400-e29b-41d4-a716-446655440003.webp",
        "previewPath": "550e8400-e29b-41d4-a716-446655440003-preview.webp",
        "fileSize": 102400,
        "product": {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1"
        }
      },
      {
        "id": "550e8400-e29b-41d4-a716-446655440004",
        "originalPath": "550e8400-e29b-41d4-a716-446655440004.webp",
        "previewPath": "550e8400-e29b-41d4-a716-446655440004-preview.webp",
        "fileSize": 204800,
        "product": {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1"
        }
      }
    ]
  }
  ```

#### 2. Admin - Upload Images

**Endpoint:**
`POST /admin/images/upload`

**Description:**
Uploads one or more images for a specific product, processing them into original and preview formats (WebP). Requires admin authentication. The request must be sent as `multipart/form-data`.

**Request Body:**

- **Form Data:**
  - `productId`: UUID of the product (e.g., `550e8400-e29b-41d4-a716-446655440001`).
  - `images`: Array of image files (e.g., `.jpg`, `.png`).

**Example (cURL):**

```bash
curl -X POST http://api/v1/admin/images/upload \
  -H "Cookie: accessToken=your_token" \
  -F "productId=550e8400-e29b-41d4-a716-446655440001" \
  -F "images=@/path/to/image1.jpg" \
  -F "images=@/path/to/image2.png"
```

**Responses:**

- **201 Created:**

  ```json
  {
    "ok": true,
    "code": 201,
    "message": "Images uploaded successfully",
    "data": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440003",
        "originalPath": "550e8400-e29b-41d4-a716-446655440003.webp",
        "previewPath": "550e8400-e29b-41d4-a716-446655440003-preview.webp",
        "fileSize": 102400,
        "product": {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1"
        }
      },
      {
        "id": "550e8400-e29b-41d4-a716-446655440004",
        "originalPath": "550e8400-e29b-41d4-a716-446655440004.webp",
        "previewPath": "550e8400-e29b-41d4-a716-446655440004-preview.webp",
        "fileSize": 204800,
        "product": {
          "id": "550e8400-e29b-41d4-a716-446655440001",
          "title": "Product 1"
        }
      }
    ]
  }
  ```

- **400 Bad Request:**

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "At least one image is required",
    "data": null
  }
  ```

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Image processing failed",
    "data": null
  }
  ```

  ```json
  {
    "ok": false,
    "code": 400,
    "message": "Invalid UUID format for productId",
    "data": null
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized",
    "data": null
  }
  ```

- **403 Forbidden:**

  ```json
  {
    "ok": false,
    "code": 403,
    "message": "Admin access required",
    "data": null
  }
  ```

- **404 Not Found:**
  ```json
  {
    "ok": false,
    "code": 404,
    "message": "Product not found",
    "data": null
  }
  ```

### Notes

- Admin endpoints (`/admin/*`) restricted to users with the `ADMIN` role, enforced by (`AuthGuard` + `AdminGuard`).

## Running the app (without DOCKER)

### Running the server

#### Installation first time only!

```bash
# create .env file (use .env.example in the server folder) and define all environment variables

# install the dependencies
$ npm install

# run migrations
$ npm run migration:run

# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

### Running the client

#### Installation first time only!

```bash
# create .env file (use .env.example in the client folder) and define all environment variables

# install the dependencies
$ npm install

# start the application
$ npm run dev
```

## Running the app with DOCKER

```bash
# create .env file in the root of the project (use .env.example in the root of the project) and define all environment variables

# run the docker containers
$ docker-compose up -d

# run migrations
$ docker-compose exec server npm run migration:run

# run the docker containers and rebuild images if they have changed
$ docker-compose up -d --build
```

## Shutdown

```bash
# stop the app in the terminal where it is running
$ CTRL + C
```

## Quick Access Links

After successful setup, the services will be available at:

`🔗 API Server`: [http://localhost:3001/api/v1](http://localhost:3001/api/v1)
`🔗 API Documentation`: [http://localhost:3001/api/v1/api-docs](http://localhost:3001/api/v1/api-docs)
