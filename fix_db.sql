-- Update artist_applications table
ALTER TABLE artist_applications ADD COLUMN email TEXT;
ALTER TABLE artist_applications ADD COLUMN full_name TEXT;
ALTER TABLE artist_applications ADD COLUMN artist_name TEXT;
ALTER TABLE artist_applications ADD COLUMN contact_number TEXT;
ALTER TABLE artist_applications ADD COLUMN portfolio TEXT;
ALTER TABLE artist_applications ADD COLUMN product_desc TEXT;

-- Reset admin roles
UPDATE users SET role = 'customer' WHERE role = 'admin';

-- Create dedicated admin user (password is 'password123')
INSERT INTO users (username, email, password, role, first_name, last_name, phone)
VALUES ('admin', 'admin@demo.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'System', 'Administrator', '09123456789');
