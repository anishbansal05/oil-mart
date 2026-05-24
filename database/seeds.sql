-- Seed Data for Edible Oil Mart (AuraOil)

-- 1. Seed Admin Account (Password: admin123)
-- Hash generated using bcrypt for 'admin123'
INSERT INTO users (name, email, password_hash, role)
VALUES (
    'AuraOil Admin',
    'admin@auraoil.com',
    '$2a$10$Qz8H6H47.1QsknO.VvUpceNsz3bB0T5f12xN7tZtFqH.VptWc1H5q', -- admin123
    'admin'
) ON CONFLICT (email) DO NOTHING;

-- 2. Seed Buyer Account (Password: buyer123)
-- Hash generated using bcrypt for 'buyer123'
INSERT INTO users (name, email, password_hash, role)
VALUES (
    'John Doe',
    'buyer@gmail.com',
    '$2a$10$5N7eX1a7b8e/X8Q1Bf/6Oey.YV3h.cE9eC2e.FzX2c0v1q0v1q0v1', -- buyer123
    'buyer'
) ON CONFLICT (email) DO NOTHING;

-- 3. Seed Oil Products
INSERT INTO products (name, description, price, stock, image_url, volume_liters, category)
VALUES
-- Mustard Oils
(
    'Premium Cold-Pressed Mustard Oil',
    '100% pure, unrefined mustard oil extracted from high-quality mustard seeds using traditional wood-pressing methods. Retains natural aroma, pungency, and antioxidants. Perfect for traditional Indian cooking and pickles.',
    199.00,
    50,
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
    1.00,
    'Mustard'
),
(
    'Organic Kachi Ghani Mustard Oil (5 Liters Can)',
    'Kachi Ghani cold-pressed mustard oil in a convenient 5L value pack. Extremely pungent, vitamin-enriched, and loaded with monounsaturated fatty acids (MUFA) for a healthy heart.',
    949.00,
    30,
    'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60',
    5.00,
    'Mustard'
),
(
    'Commercial Grade Mustard Oil Tin (15 Liters)',
    'Heavy-duty 15-liter tin of premium pure mustard oil designed for large families, commercial kitchens, and festive preparations. Long shelf life and exceptional smoke point.',
    2799.00,
    15,
    'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=500&auto=format&fit=crop&q=60',
    15.00,
    'Mustard'
),

-- Olive Oils
(
    'Extra Virgin Olive Oil (First Cold Press)',
    'Imported extra virgin olive oil from sun-drenched Mediterranean olive groves. Rich in oleic acid, polyphenols, and complex fruity notes. Ideal for salad dressings, gourmet drizzles, and low-heat sautéing.',
    799.00,
    40,
    'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=500&auto=format&fit=crop&q=60',
    1.00,
    'Olive'
),
(
    'Pure Olive Cooking Oil (Light & Subtle)',
    'Refined olive oil blended with virgin olive oil to create a high smoke point, neutral-taste cooking oil. Perfect for everyday frying, baking, and roasting without altering dish flavors.',
    649.00,
    25,
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
    1.00,
    'Olive'
),
(
    'Mediterranean Extra Virgin Olive Oil Value Pack',
    'A magnificent 5-liter can of our finest extra virgin olive oil. Hand-picked estate olives cold pressed within 24 hours of harvest. Rich golden-green hue.',
    3799.00,
    10,
    'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=500&auto=format&fit=crop&q=60',
    5.00,
    'Olive'
),

-- Coconut Oils
(
    'Pure Cold-Pressed Virgin Coconut Oil',
    '100% organic, raw, virgin coconut oil. Extracted from fresh, mature coconut meat without heat or chemical refining. Rich in medium-chain triglycerides (MCTs) and delightful fresh coconut fragrance.',
    349.00,
    60,
    'https://images.unsplash.com/photo-1622484211148-716598e04141?w=500&auto=format&fit=crop&q=60',
    1.00,
    'Coconut'
),
(
    'Traditional Wood-Pressed Coconut Oil (5 Liters)',
    'Traditional coconut oil wood-pressed from premium sun-dried copra. Highly heat-stable, perfect for South Indian culinary delicacies, hair care, and skin hydration.',
    1599.00,
    20,
    'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60',
    5.00,
    'Coconut'
),

-- Sunflower Oils
(
    'Premium Refined Sunflower Cooking Oil',
    'Light, healthy, and highly refined sunflower oil rich in Vitamin A, D, and E. Neutral taste and extremely high smoke point make it the supreme choice for deep frying and everyday stir-fries.',
    159.00,
    100,
    'https://images.unsplash.com/photo-1589135799982-f728fa547071?w=500&auto=format&fit=crop&q=60',
    1.00,
    'Sunflower'
),
(
    'Refined Sunflower Oil Smart Canister (5 Liters)',
    'Everyday value pack of refined sunflower oil. Packed in a sturdy, easy-pour canister. Keeps your cholesterol low and energy high.',
    749.00,
    45,
    'https://images.unsplash.com/photo-1589135799982-f728fa547071?w=500&auto=format&fit=crop&q=60',
    5.00,
    'Sunflower'
),

-- Groundnut/Peanut Oils
(
    'Wood-Pressed Organic Groundnut Oil',
    'Cold-pressed from premium, hand-selected local peanuts using traditional wooden ghani. Incredibly rich in nutty aroma, healthy fats, and natural Vitamin E. Excellent for frying and enhancing snack flavors.',
    289.00,
    35,
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
    1.00,
    'Groundnut'
),
(
    'Pure Groundnut Oil Double-Filtered (5 Liters)',
    'Double-filtered groundnut oil designed for healthy everyday cooking. Free from chemical solvents, trans fats, and artificial additives. Premium 5-liter bottle.',
    1299.00,
    25,
    'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&auto=format&fit=crop&q=60',
    5.00,
    'Groundnut'
);
