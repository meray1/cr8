INSERT INTO users (first_name, last_name, username, email, password, role) VALUES 
('Demo', 'Artist', 'demoartist', 'artist@demo.com', 'password123', 'artist'),
('Demo', 'Customer', 'democustomer', 'customer@demo.com', 'password123', 'customer');

INSERT INTO artists (user_id, artist_name, status, is_archived) VALUES 
(1, 'Creative Studio', 'active', 0);

INSERT INTO products (artist_id, product_name, description, price, quantity, image, is_active) VALUES 
(1, 'Cyberpunk Digital Art', 'High quality digital illustration with cyberpunk themes.', 49.99, 10, 'https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?q=80&w=400&auto=format&fit=crop', 1),
(1, 'Minimalist Desk Mat', 'Premium quality desk mat for your workspace.', 29.99, 50, 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=400&auto=format&fit=crop', 1),
(1, 'Abstract Canvas Print', 'Beautiful abstract art printed on canvas.', 89.99, 5, 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?q=80&w=400&auto=format&fit=crop', 1);

INSERT INTO variants (product_id, variant_name, quantity, price) VALUES 
(1, '4K Resolution', 10, 49.99),
(1, '8K Resolution', 5, 69.99),
(2, 'Small', 25, 29.99),
(2, 'Large', 25, 39.99);
