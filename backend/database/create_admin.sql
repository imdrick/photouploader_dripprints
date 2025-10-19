-- Create admin users table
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

-- Verify admin user was created
SELECT * FROM admins;

