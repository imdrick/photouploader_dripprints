-- DripPrints Database Schema

-- Create database (run this separately if needed)
-- CREATE DATABASE dripprints;

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Insert default admin user
INSERT INTO admins (username, password) VALUES
    ('admin', 'piahendrick10')
ON CONFLICT (username) DO NOTHING;

-- Users/Sessions table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product types table
CREATE TABLE IF NOT EXISTS product_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    api_param VARCHAR(100),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default product types
INSERT INTO product_types (name, code, api_param, description) VALUES
    ('Photo Print', 'PHOTO', NULL, 'Standard photo prints'),
    ('Metal Print', 'METAL', 'product=METAL', 'Metal prints')
ON CONFLICT (code) DO NOTHING;

-- Print sizes table
CREATE TABLE IF NOT EXISTS sizes (
    id SERIAL PRIMARY KEY,
    label VARCHAR(100) NOT NULL,
    product_type_id INTEGER NOT NULL,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_type_id) REFERENCES product_types(id),
    UNIQUE (label, product_type_id)
);

-- Insert default sizes for Photo Print
INSERT INTO sizes (label, product_type_id, display_order) 
SELECT 'Instax Mini', id, 1 FROM product_types WHERE code = 'PHOTO'
ON CONFLICT (label, product_type_id) DO NOTHING;

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT '2R Size', id, 2 FROM product_types WHERE code = 'PHOTO'
ON CONFLICT (label, product_type_id) DO NOTHING;

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT '3R Size', id, 3 FROM product_types WHERE code = 'PHOTO'
ON CONFLICT (label, product_type_id) DO NOTHING;

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT '4R Size', id, 4 FROM product_types WHERE code = 'PHOTO'
ON CONFLICT (label, product_type_id) DO NOTHING;

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT '5R Size', id, 5 FROM product_types WHERE code = 'PHOTO'
ON CONFLICT (label, product_type_id) DO NOTHING;

-- Insert default sizes for Metal Print
INSERT INTO sizes (label, product_type_id, display_order) 
SELECT 'A4 Metal', id, 1 FROM product_types WHERE code = 'METAL'
ON CONFLICT (label, product_type_id) DO NOTHING;

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT 'A3 Metal', id, 2 FROM product_types WHERE code = 'METAL'
ON CONFLICT (label, product_type_id) DO NOTHING;

-- Photos table
CREATE TABLE IF NOT EXISTS photos (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT,
    edited BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES users(session_id) ON DELETE CASCADE
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    size_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    total_photos INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES users(session_id) ON DELETE CASCADE,
    FOREIGN KEY (size_id) REFERENCES sizes(id)
);

-- Create indexes for better performance
CREATE INDEX idx_users_session_id ON users(session_id);
CREATE INDEX idx_photos_session_id ON photos(session_id);
CREATE INDEX idx_orders_session_id ON orders(session_id);
CREATE INDEX idx_orders_status ON orders(status);

