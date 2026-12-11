-- Enable pgcrypto for password hashing if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Insert 3 Demo Farmers
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES 
('00000000-0000-0000-0000-000000000000', 'f1111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated', 'farmer.nashik@demo.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Nashik Farmers FPO"}', now(), now()),
('00000000-0000-0000-0000-000000000000', 'f2222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated', 'farmer.pune@demo.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Pune Organic Farms"}', now(), now()),
('00000000-0000-0000-0000-000000000000', 'f3333333-3333-3333-3333-333333333333', 'authenticated', 'authenticated', 'farmer.latur@demo.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Latur Soybean Growers"}', now(), now())
ON CONFLICT (id) DO NOTHING;

-- Insert 3 Demo Buyers
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES 
('00000000-0000-0000-0000-000000000000', 'b1111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated', 'buyer.abc@demo.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"ABC Foods"}', now(), now()),
('00000000-0000-0000-0000-000000000000', 'b2222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated', 'buyer.freshmart@demo.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"FreshMart"}', now(), now()),
('00000000-0000-0000-0000-000000000000', 'b3333333-3333-3333-3333-333333333333', 'authenticated', 'authenticated', 'buyer.xyz@demo.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"XYZ Processing"}', now(), now())
ON CONFLICT (id) DO NOTHING;

-- Insert Profiles for Farmers
INSERT INTO public.profiles (id, user_id, user_type, full_name, business_name, district, state, verification_status, rating_avg, total_transactions)
VALUES 
('f1111111-1111-1111-1111-111111111111', 'f1111111-1111-1111-1111-111111111111', 'fpo', 'Nashik Farmers FPO', 'Nashik Farmers FPO', 'Nashik', 'Maharashtra', 'verified', 4.8, 124),
('f2222222-2222-2222-2222-222222222222', 'f2222222-2222-2222-2222-222222222222', 'farmer', 'Pune Organic Farms', 'Pune Organic Farms', 'Pune', 'Maharashtra', 'verified', 4.5, 56),
('f3333333-3333-3333-3333-333333333333', 'f3333333-3333-3333-3333-333333333333', 'fpo', 'Latur Soybean Growers', 'Latur Soybean Growers', 'Latur', 'Maharashtra', 'verified', 4.9, 210)
ON CONFLICT (id) DO UPDATE SET verification_status = 'verified';

-- Insert Profiles for Buyers
INSERT INTO public.profiles (id, user_id, user_type, full_name, business_name, district, state, verification_status, rating_avg, total_transactions)
VALUES 
('b1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'corporate_buyer', 'ABC Foods', 'ABC Foods Ltd', 'Mumbai', 'Maharashtra', 'verified', 4.9, 428),
('b2222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 'corporate_buyer', 'FreshMart', 'FreshMart Retail', 'Pune', 'Maharashtra', 'verified', 4.7, 312),
('b3333333-3333-3333-3333-333333333333', 'b3333333-3333-3333-3333-333333333333', 'corporate_buyer', 'XYZ Processing', 'XYZ Agro Processing', 'Nashik', 'Maharashtra', 'verified', 4.2, 85)
ON CONFLICT (id) DO UPDATE SET verification_status = 'verified';

-- Insert Crop Lots (Demo Data)
INSERT INTO public.crop_lots (id, seller_id, seller_type, crop_name, crop_variety, harvest_date, quality_grade, volume_available, volume_unit, storage_location, expected_price_per_quintal, status, created_at)
VALUES 
('c1111111-1111-1111-1111-111111111111', 'f1111111-1111-1111-1111-111111111111', 'fpo', 'Onion', 'Nashik Red', '2024-08-15', 'A', 50, 'quintal', 'Nashik', 2500, 'active', now()),
('c2222222-2222-2222-2222-222222222222', 'f2222222-2222-2222-2222-222222222222', 'farmer', 'Tomato', 'Desi', '2024-08-20', 'A', 20, 'quintal', 'Pune', 1500, 'active', now()),
('c3333333-3333-3333-3333-333333333333', 'f3333333-3333-3333-3333-333333333333', 'fpo', 'Soybean', 'JS 335', '2024-08-10', 'B', 100, 'quintal', 'Latur', 4500, 'active', now())
ON CONFLICT (id) DO NOTHING;

-- Insert Buyer Demands
INSERT INTO public.buyer_demand (id, buyer_id, crop_name, required_variety, quality_requirement, required_volume, offered_price_per_quintal, delivery_location, demand_start_date, demand_end_date, status)
VALUES
('d1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'Onion', '{"Nashik Red"}', 'A', 100, 2400, 'Mumbai', now(), now() + interval '30 days', 'active'),
('d2222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 'Tomato', '{}', 'A', 50, 1400, 'Pune', now(), now() + interval '10 days', 'active'),
('d3333333-3333-3333-3333-333333333333', 'b3333333-3333-3333-3333-333333333333', 'Soybean', '{}', 'any', 200, 4400, 'Nashik', now(), now() + interval '60 days', 'active')
ON CONFLICT (id) DO NOTHING;
