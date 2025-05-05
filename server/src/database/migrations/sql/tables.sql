-- USERS
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    name VARCHAR(100) NOT NULL CHECK (length(name) >= 2),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL CHECK (length(password_hash) > 0),
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now()
);

-- REFRESH TOKENS
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    refresh_token TEXT NOT NULL UNIQUE CHECK (refresh_token <> ''),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now()
);

-- CATEGORIES (nested structure)
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    name VARCHAR(255) NOT NULL CHECK (name <> ''),
    parent_id UUID REFERENCES categories (id) ON DELETE SET NULL,
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT no_self_reference CHECK (id <> parent_id)
);

-- PRODUCTS
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    title VARCHAR(255) NOT NULL CHECK (title <> ''),
    description TEXT,
    price DECIMAL(10, 2) NOT NULL CHECK (price > 0),
    views INTEGER DEFAULT 0 CHECK (views >= 0),
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now(),
        updated_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now()
);

-- PRODUCT_CATEGORIES
CREATE TABLE product_categories (
    category_id UUID REFERENCES categories (id) ON DELETE CASCADE,
    product_id UUID REFERENCES products (id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, category_id)
);

-- RECOMMENDED PRODUCTS
CREATE TABLE recommended_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    product_id UUID UNIQUE REFERENCES products (id) ON DELETE CASCADE,
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now()
);

-- VIEWED PRODUCTS
CREATE TABLE viewed_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    user_id UUID REFERENCES users (id) ON DELETE CASCADE,
    product_id UUID REFERENCES products (id) ON DELETE CASCADE,
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id)
);

-- IMAGES
CREATE TABLE images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    original_path TEXT NOT NULL CHECK (original_path <> ''),
    preview_path TEXT,
    file_size INTEGER CHECK (file_size > 0),
    product_id UUID REFERENCES products (id) ON DELETE CASCADE
);

-- CART ITEMS
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    user_id UUID REFERENCES users (id) ON DELETE CASCADE,
    product_id UUID REFERENCES products (id) ON DELETE CASCADE,
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now(),
        UNIQUE (user_id, product_id)
);

-- ORDERS
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    delivery_address TEXT NOT NULL CHECK (delivery_address <> ''),
    contact_phone VARCHAR(20) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'paid',
            'shipped',
            'delivered',
            'cancelled'
        )
    ),
    user_id UUID REFERENCES users (id) ON DELETE SET NULL,
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now()
);

-- ORDER ITEMS
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    product_title VARCHAR(255) NOT NULL CHECK (product_title <> ''),
    product_price DECIMAL(10, 2) NOT NULL CHECK (product_price > 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    total_price DECIMAL(10, 2) NOT NULL CHECK (
        total_price > 0
        AND total_price = product_price * quantity
    ),
    order_id UUID REFERENCES orders (id) ON DELETE CASCADE,
    product_id UUID REFERENCES products (id) ON DELETE SET NULL
);

-- FEEDBACK FORM
CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
    message TEXT NOT NULL CHECK (message <> ''),
    user_id UUID REFERENCES users (id) ON DELETE CASCADE,
    product_id UUID REFERENCES products (id) ON DELETE SET NULL,
    created_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL DEFAULT now()
);