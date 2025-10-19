-- Migration script to add product types to existing database

-- Step 1: Create product_types table
CREATE TABLE IF NOT EXISTS product_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    api_param VARCHAR(100),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Insert default product types
INSERT INTO product_types (name, code, api_param, description) VALUES
    ('Photo Print', 'PHOTO', NULL, 'Standard photo prints'),
    ('Metal Print', 'METAL', 'product=METAL', 'Metal prints')
ON CONFLICT (code) DO NOTHING;

-- Step 3: Add product_type_id column to sizes table (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='sizes' AND column_name='product_type_id') THEN
        ALTER TABLE sizes ADD COLUMN product_type_id INTEGER;
    END IF;
END $$;

-- Step 4: Set default product_type_id for existing sizes (Photo Print)
UPDATE sizes 
SET product_type_id = (SELECT id FROM product_types WHERE code = 'PHOTO')
WHERE product_type_id IS NULL;

-- Step 5: Make product_type_id NOT NULL and add foreign key
ALTER TABLE sizes ALTER COLUMN product_type_id SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name='sizes_product_type_id_fkey') THEN
        ALTER TABLE sizes ADD CONSTRAINT sizes_product_type_id_fkey 
        FOREIGN KEY (product_type_id) REFERENCES product_types(id);
    END IF;
END $$;

-- Step 6: Drop old unique constraint on label only
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name='sizes_label_key') THEN
        ALTER TABLE sizes DROP CONSTRAINT sizes_label_key;
    END IF;
END $$;

-- Step 7: Add new unique constraint on (label, product_type_id)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name='sizes_label_product_type_id_key') THEN
        ALTER TABLE sizes ADD CONSTRAINT sizes_label_product_type_id_key 
        UNIQUE (label, product_type_id);
    END IF;
END $$;

-- Step 8: Insert default Metal Print sizes (if they don't exist)
INSERT INTO sizes (label, product_type_id, display_order) 
SELECT 'A4 Metal', id, 1 FROM product_types WHERE code = 'METAL'
ON CONFLICT (label, product_type_id) DO NOTHING;

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT 'A3 Metal', id, 2 FROM product_types WHERE code = 'METAL'
ON CONFLICT (label, product_type_id) DO NOTHING;

-- Step 9: Verify migration
SELECT 'Product Types:' as info;
SELECT * FROM product_types;

SELECT 'Sizes with Product Types:' as info;
SELECT s.id, s.label, pt.name as product_type, s.display_order, s.is_active 
FROM sizes s
JOIN product_types pt ON s.product_type_id = pt.id
ORDER BY pt.id, s.display_order;

