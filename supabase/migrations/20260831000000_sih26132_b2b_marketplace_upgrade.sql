-- ============================================================================
-- SIH 2024 - Problem Statement 26132: B2B Marketplace Infrastructure
-- Market-Intelligence and Transaction Enablement Solution
-- ============================================================================

-- Step 1: Enhance existing profiles table with B2B roles
ALTER TABLE public.profiles 
  ALTER COLUMN user_type DROP CONSTRAINT profiles_user_type_check,
  ADD CONSTRAINT profiles_user_type_check 
  CHECK (user_type IN ('farmer', 'fpo', 'corporate_buyer', 'logistics_provider', 'laborer', 'seller'));

-- Add verification and business details to profiles
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS business_name TEXT,
  ADD COLUMN IF NOT EXISTS business_address TEXT,
  ADD COLUMN IF NOT EXISTS gst_number TEXT,
  ADD COLUMN IF NOT EXISTS pan_number TEXT,
  ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'pending' 
    CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  ADD COLUMN IF NOT EXISTS verification_documents TEXT[],
  ADD COLUMN IF NOT EXISTS business_registration_number TEXT,
  ADD COLUMN IF NOT EXISTS annual_turnover DECIMAL(15,2),
  ADD COLUMN IF NOT EXISTS operational_years INTEGER,
  ADD COLUMN IF NOT EXISTS rating_avg DECIMAL(3,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_transactions INTEGER DEFAULT 0;

-- Create indexes for profile queries
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON public.profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_profiles_verification_status ON public.profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_profiles_district ON public.profiles(district);

-- ============================================================================
-- CROP LOTS & QUALITY GRADING SYSTEM
-- ============================================================================

CREATE TABLE public.crop_lots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  seller_type TEXT NOT NULL CHECK (seller_type IN ('farmer', 'fpo')),
  
  -- Crop Details
  crop_name TEXT NOT NULL,
  crop_variety TEXT,
  harvest_date DATE NOT NULL,
  harvest_season TEXT,
  
  -- Quality Specifications
  quality_grade TEXT NOT NULL CHECK (quality_grade IN ('A', 'B', 'C', 'D')),
  moisture_content DECIMAL(5,2) CHECK (moisture_content >= 0 AND moisture_content <= 100),
  foreign_matter_percentage DECIMAL(5,2) DEFAULT 0,
  damaged_grains_percentage DECIMAL(5,2) DEFAULT 0,
  protein_content DECIMAL(5,2),
  other_quality_params JSONB,
  
  -- Volume & Location
  volume_available DECIMAL(10,2) NOT NULL, -- in quintals
  volume_unit TEXT DEFAULT 'quintal',
  storage_location TEXT NOT NULL,
  storage_type TEXT DEFAULT 'farm' CHECK (storage_type IN ('farm', 'warehouse', 'cold_storage', 'mandi')),
  warehouse_id UUID,
  
  -- Pricing & Market Info
  expected_price_per_quintal DECIMAL(10,2),
  minimum_acceptable_price DECIMAL(10,2),
  is_price_negotiable BOOLEAN DEFAULT true,
  
  -- Status & Verification
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending_verification', 'verified', 'active', 'reserved', 'sold', 'expired')),
  quality_certificate_url TEXT,
  lab_test_results JSONB,
  verification_notes TEXT,
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMP WITH TIME ZONE,
  
  -- Logistics
  transport_available BOOLEAN DEFAULT false,
  transport_cost_per_km DECIMAL(10,2),
  loading_available BOOLEAN DEFAULT true,
  
  -- Images & Documents
  lot_images TEXT[],
  quality_report_url TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.crop_lots ENABLE ROW LEVEL SECURITY;

-- Policies for crop lots
CREATE POLICY "Sellers can view own lots" ON public.crop_lots 
  FOR SELECT USING (auth.uid() = seller_id);

CREATE POLICY "Verified buyers can view active lots" ON public.crop_lots 
  FOR SELECT USING (
    status = 'active' AND 
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.user_type IN ('corporate_buyer', 'fpo')
      AND profiles.verification_status = 'verified'
    )
  );

CREATE POLICY "Sellers can create lots" ON public.crop_lots 
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update own lots" ON public.crop_lots 
  FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete own draft lots" ON public.crop_lots 
  FOR DELETE USING (auth.uid() = seller_id AND status = 'draft');

-- Indexes for efficient querying
CREATE INDEX idx_crop_lots_seller ON public.crop_lots(seller_id);
CREATE INDEX idx_crop_lots_status ON public.crop_lots(status);
CREATE INDEX idx_crop_lots_crop_name ON public.crop_lots(crop_name);
CREATE INDEX idx_crop_lots_quality_grade ON public.crop_lots(quality_grade);
CREATE INDEX idx_crop_lots_district ON public.crop_lots(storage_location);
CREATE INDEX idx_crop_lots_expires_at ON public.crop_lots(expires_at);

-- ============================================================================
-- BUYER DEMAND & REQUIREMENTS
-- ============================================================================

CREATE TABLE public.buyer_demand (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  buyer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Demand Details
  crop_name TEXT NOT NULL,
  required_variety TEXT[],
  quality_requirement TEXT NOT NULL CHECK (quality_requirement IN ('A', 'B', 'C', 'D', 'any')),
  minimum_quality_grade TEXT CHECK (minimum_quality_grade IN ('A', 'B', 'C', 'D')),
  
  -- Volume Requirements
  required_volume DECIMAL(10,2) NOT NULL,
  volume_unit TEXT DEFAULT 'quintal',
  volume_flexibility_percentage DECIMAL(5,2) DEFAULT 10,
  
  -- Pricing
  offered_price_per_quintal DECIMAL(10,2) NOT NULL,
  price_negotiable BOOLEAN DEFAULT true,
  maximum_budget DECIMAL(15,2),
  
  -- Geographic Preferences
  preferred_districts TEXT[],
  max_transport_distance_km INTEGER,
  delivery_location TEXT,
  
  -- Timeline
  demand_start_date DATE NOT NULL,
  demand_end_date DATE NOT NULL,
  is_ongoing BOOLEAN DEFAULT false,
  
  -- Additional Requirements
  quality_certification_required BOOLEAN DEFAULT false,
  lab_testing_required BOOLEAN DEFAULT false,
  packaging_requirements TEXT[],
  special_requirements TEXT,
  
  -- Status
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'fulfilled', 'expired', 'cancelled')),
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.buyer_demand ENABLE ROW LEVEL SECURITY;

-- Policies for buyer demand
CREATE POLICY "Buyers can view own demand" ON public.buyer_demand 
  FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "Verified sellers can view active demand" ON public.buyer_demand 
  FOR SELECT USING (
    status = 'active' AND 
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.user_id = auth.uid() 
      AND profiles.user_type IN ('farmer', 'fpo')
      AND profiles.verification_status = 'verified'
    )
  );

CREATE POLICY "Buyers can create demand" ON public.buyer_demand 
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can update own demand" ON public.buyer_demand 
  FOR UPDATE USING (auth.uid() = buyer_id);

CREATE POLICY "Buyers can delete own demand" ON public.buyer_demand 
  FOR DELETE USING (auth.uid() = buyer_id);

-- Indexes
CREATE INDEX idx_buyer_demand_buyer ON public.buyer_demand(buyer_id);
CREATE INDEX idx_buyer_demand_status ON public.buyer_demand(status);
CREATE INDEX idx_buyer_demand_crop_name ON public.buyer_demand(crop_name);
CREATE INDEX idx_buyer_demand_districts ON public.buyer_demand USING GIN(preferred_districts);

-- ============================================================================
-- DIGITAL OFFERS & BIDDING SYSTEM
-- ============================================================================

CREATE TABLE public.digital_offers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lot_id UUID REFERENCES public.crop_lots(id) ON DELETE CASCADE NOT NULL,
  demand_id UUID REFERENCES public.buyer_demand(id) ON DELETE SET NULL,
  
  -- Offer Details
  buyer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  seller_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Pricing
  offered_price_per_quintal DECIMAL(10,2) NOT NULL,
  total_offer_value DECIMAL(15,2) GENERATED ALWAYS AS (offered_price_per_quintal * 
    (SELECT volume_available FROM public.crop_lots WHERE id = digital_offers.lot_id)) STORED,
  
  -- Volume
  requested_volume DECIMAL(10,2),
  volume_flexibility BOOLEAN DEFAULT true,
  
  -- Logistics
  buyer_arranges_transport BOOLEAN DEFAULT true,
  transport_cost_sharing TEXT DEFAULT 'seller' CHECK (transport_cost_sharing IN ('buyer', 'seller', 'shared')),
  estimated_transport_cost DECIMAL(10,2),
  
  -- Quality Assurance
  quality_inspection_required BOOLEAN DEFAULT true,
  inspection_location TEXT,
  inspection_at_buyer_cost BOOLEAN DEFAULT false,
  
  -- Payment Terms
  payment_terms TEXT DEFAULT 'advance_30' CHECK (payment_terms IN ('advance_30', 'advance_50', 'advance_70', 'post_delivery', 'milestone_based')),
  advance_payment_percentage DECIMAL(5,2) DEFAULT 30,
  credit_period_days INTEGER DEFAULT 0,
  
  -- Timeline
  offer_valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
  expected_delivery_date DATE,
  
  -- Status & Negotiation
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'viewed', 'negotiating', 'accepted', 'rejected', 'countered', 'expired', 'withdrawn')),
  negotiation_round INTEGER DEFAULT 0,
  seller_response TEXT,
  buyer_notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.digital_offers ENABLE ROW LEVEL SECURITY;

-- Policies for digital offers
CREATE POLICY "Users can view own offers" ON public.digital_offers 
  FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Buyers can create offers" ON public.digital_offers 
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Sellers can respond to offers" ON public.digital_offers 
  FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Buyers can update own offers" ON public.digital_offers 
  FOR UPDATE USING (auth.uid() = buyer_id);

-- Indexes
CREATE INDEX idx_digital_offers_lot ON public.digital_offers(lot_id);
CREATE INDEX idx_digital_offers_buyer ON public.digital_offers(buyer_id);
CREATE INDEX idx_digital_offers_seller ON public.digital_offers(seller_id);
CREATE INDEX idx_digital_offers_status ON public.digital_offers(status);
CREATE INDEX idx_digital_offers_demand ON public.digital_offers(demand_id);

-- ============================================================================
-- TRANSACTIONS & PAYMENT MILESTONES
-- ============================================================================

CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  offer_id UUID REFERENCES public.digital_offers(id) ON DELETE SET NULL NOT NULL,
  lot_id UUID REFERENCES public.crop_lots(id) ON DELETE SET NULL NOT NULL,
  
  -- Parties
  buyer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  seller_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Transaction Details
  final_price_per_quintal DECIMAL(10,2) NOT NULL,
  final_volume DECIMAL(10,2) NOT NULL,
  total_transaction_value DECIMAL(15,2) NOT NULL,
  
  -- Logistics
  transport_arranged_by TEXT CHECK (transport_arranged_by IN ('buyer', 'seller', 'platform')),
  transport_cost DECIMAL(10,2),
  transport_provider_id UUID REFERENCES auth.users(id),
  
  -- Delivery
  delivery_location TEXT NOT NULL,
  expected_delivery_date DATE NOT NULL,
  actual_delivery_date DATE,
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'advance_paid', 'quality_inspected', 'in_transit', 'delivered', 'payment_completed', 'disputed', 'cancelled')),
  
  -- Quality Inspection Results
  quality_inspection_passed BOOLEAN,
  quality_inspection_date DATE,
  quality_inspection_notes TEXT,
  grade_received TEXT,
  
  -- Dispute Info
  dispute_raised BOOLEAN DEFAULT false,
  dispute_id UUID,
  dispute_resolution TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Policies for transactions
CREATE POLICY "Users can view own transactions" ON public.transactions 
  FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Platform can create transactions" ON public.transactions 
  FOR INSERT WITH CHECK (true); -- Will be controlled via edge function

CREATE POLICY "Users can update transaction status" ON public.transactions 
  FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Indexes
CREATE INDEX idx_transactions_offer ON public.transactions(offer_id);
CREATE INDEX idx_transactions_buyer ON public.transactions(buyer_id);
CREATE INDEX idx_transactions_seller ON public.transactions(seller_id);
CREATE INDEX idx_transactions_status ON public.transactions(status);

-- Payment Milestones
CREATE TABLE public.payment_milestones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id UUID REFERENCES public.transactions(id) ON DELETE CASCADE NOT NULL,
  
  -- Milestone Details
  milestone_type TEXT NOT NULL CHECK (milestone_type IN ('advance', 'quality_check', 'delivery', 'final_settlement')),
  milestone_name TEXT NOT NULL,
  description TEXT,
  
  -- Payment Details
  amount DECIMAL(15,2) NOT NULL,
  percentage_of_total DECIMAL(5,2) NOT NULL,
  due_date DATE NOT NULL,
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'initiated', 'completed', 'failed', 'waived')),
  
  -- Payment Info
  payment_method TEXT,
  transaction_reference TEXT,
  paid_at TIMESTAMP WITH TIME ZONE,
  payment_proof_url TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.payment_milestones ENABLE ROW LEVEL SECURITY;

-- Policies for payment milestones
CREATE POLICY "Users can view own payment milestones" ON public.payment_milestones 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.transactions 
      WHERE transactions.id = payment_milestones.transaction_id 
      AND (transactions.buyer_id = auth.uid() OR transactions.seller_id = auth.uid())
    )
  );

-- Indexes
CREATE INDEX idx_payment_milestones_transaction ON public.payment_milestones(transaction_id);
CREATE INDEX idx_payment_milestones_status ON public.payment_milestones(status);

-- ============================================================================
-- DISPUTE RESOLUTION SYSTEM
-- ============================================================================

CREATE TABLE public.disputes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL NOT NULL,
  
  -- Parties
  raised_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  against_user UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Dispute Details
  dispute_type TEXT NOT NULL CHECK (dispute_type IN ('quality', 'quantity', 'payment', 'delivery', 'other')),
  dispute_category TEXT,
  description TEXT NOT NULL,
  
  -- Evidence
  evidence_documents TEXT[],
  evidence_images TEXT[],
  
  -- Resolution
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'mediating', 'resolved', 'escalated', 'closed')),
  resolution_outcome TEXT,
  resolution_notes TEXT,
  compensation_amount DECIMAL(15,2),
  
  -- Timeline
  raised_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  expected_resolution_date DATE,
  
  -- Platform Intervention
  assigned_mediator UUID REFERENCES auth.users(id),
  mediator_notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;

-- Policies for disputes
CREATE POLICY "Users can view own disputes" ON public.disputes 
  FOR SELECT USING (auth.uid() = raised_by OR auth.uid() = against_user);

CREATE POLICY "Users can create disputes" ON public.disputes 
  FOR INSERT WITH CHECK (auth.uid() = raised_by);

CREATE POLICY "Mediators can update disputes" ON public.disputes 
  FOR UPDATE USING (auth.uid() = assigned_mediator);

-- Indexes
CREATE INDEX idx_disputes_transaction ON public.disputes(transaction_id);
CREATE INDEX idx_disputes_raised_by ON public.disputes(raised_by);
CREATE INDEX idx_disputes_status ON public.disputes(status);

-- ============================================================================
-- LOGISTICS & TRANSPORT SYSTEM
-- ============================================================================

CREATE TABLE public.transport_providers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  
  -- Business Details
  company_name TEXT NOT NULL,
  fleet_size INTEGER DEFAULT 0,
  operating_states TEXT[],
  
  -- Vehicle Types
  vehicle_types TEXT[] CHECK (vehicle_types IN ('truck', 'pickup', 'tractor_trailer', 'container')),
  
  -- Capacity
  min_capacity_quintals INTEGER,
  max_capacity_quintals INTEGER,
  
  -- Pricing
  base_rate_per_km DECIMAL(10,2),
  minimum_charge DECIMAL(10,2),
  
  -- Coverage
  service_districts TEXT[],
  inter_state BOOLEAN DEFAULT false,
  
  -- Verification
  license_number TEXT,
  license_expiry DATE,
  insurance_valid BOOLEAN DEFAULT true,
  insurance_expiry DATE,
  
  -- Rating
  rating_avg DECIMAL(3,2) DEFAULT 0,
  total_deliveries INTEGER DEFAULT 0,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.transport_providers ENABLE ROW LEVEL SECURITY;

-- Policies for transport providers
CREATE POLICY "Public can view verified providers" ON public.transport_providers 
  FOR SELECT USING (is_active = true AND verification_status = 'verified');

CREATE POLICY "Providers can manage own profile" ON public.transport_providers 
  FOR ALL USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_transport_providers_user ON public.transport_providers(user_id);
CREATE INDEX idx_transport_providers_active ON public.transport_providers(is_active, verification_status);
CREATE INDEX idx_transport_providers_districts ON public.transport_providers USING GIN(service_districts);

-- Transport Requests
CREATE TABLE public.transport_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  
  -- Request Details
  requested_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  assigned_provider_id UUID REFERENCES public.transport_providers(id) ON DELETE SET NULL,
  
  -- Pickup & Delivery
  pickup_location TEXT NOT NULL,
  pickup_date DATE NOT NULL,
  pickup_time TEXT,
  delivery_location TEXT NOT NULL,
  expected_delivery_date DATE NOT NULL,
  
  -- Cargo Details
  cargo_type TEXT NOT NULL,
  volume_quintals DECIMAL(10,2) NOT NULL,
  weight_approx_tons DECIMAL(10,2),
  special_handling_requirements TEXT[],
  
  -- Vehicle Requirements
  required_vehicle_type TEXT CHECK (required_vehicle_type IN ('truck', 'pickup', 'tractor_trailer', 'container', 'any')),
  temperature_controlled BOOLEAN DEFAULT false,
  
  -- Pricing
  quoted_amount DECIMAL(10,2),
  final_amount DECIMAL(10,2),
  payment_terms TEXT DEFAULT 'post_delivery',
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'searching', 'assigned', 'confirmed', 'in_transit', 'delivered', 'cancelled', 'failed')),
  
  -- Tracking
  current_location TEXT,
  estimated_arrival TIMESTAMP WITH TIME ZONE,
  driver_name TEXT,
  driver_phone TEXT,
  vehicle_number TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.transport_requests ENABLE ROW LEVEL SECURITY;

-- Policies for transport requests
CREATE POLICY "Users can view own transport requests" ON public.transport_requests 
  FOR SELECT USING (auth.uid() = requested_by);

CREATE POLICY "Users can create transport requests" ON public.transport_requests 
  FOR INSERT WITH CHECK (auth.uid() = requested_by);

CREATE POLICY "Providers can view assigned requests" ON public.transport_requests 
  FOR SELECT USING (
    assigned_provider_id IN (
      SELECT id FROM public.transport_providers WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Providers can update assigned requests" ON public.transport_requests 
  FOR UPDATE USING (
    assigned_provider_id IN (
      SELECT id FROM public.transport_providers WHERE user_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX idx_transport_requests_requested_by ON public.transport_requests(requested_by);
CREATE INDEX idx_transport_requests_provider ON public.transport_requests(assigned_provider_id);
CREATE INDEX idx_transport_requests_status ON public.transport_requests(status);
CREATE INDEX idx_transport_requests_pickup_date ON public.transport_requests(pickup_date);

-- ============================================================================
-- STORAGE & WAREHOUSE SYSTEM
-- ============================================================================

CREATE TABLE public.storage_facilities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  operator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Facility Details
  facility_name TEXT NOT NULL,
  facility_type TEXT NOT NULL CHECK (facility_type IN ('warehouse', 'cold_storage', 'silo', 'open_storage')),
  
  -- Location
  address TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT,
  coordinates_lat DECIMAL(10,8),
  coordinates_long DECIMAL(10,8),
  
  -- Capacity
  total_capacity_quintals DECIMAL(10,2) NOT NULL,
  available_capacity_quintals DECIMAL(10,2) GENERATED ALWAYS AS (total_capacity_quintals - occupied_capacity_quintals) STORED,
  occupied_capacity_quintals DECIMAL(10,2) DEFAULT 0,
  
  -- Features
  temperature_controlled BOOLEAN DEFAULT false,
  humidity_controlled BOOLEAN DEFAULT false,
  pest_control BOOLEAN DEFAULT true,
  fire_safety BOOLEAN DEFAULT true,
  security_24_7 BOOLEAN DEFAULT true,
  
  -- Commodities Stored
  acceptable_commodities TEXT[],
  
  -- Pricing
  daily_rate_per_quintal DECIMAL(10,2),
  monthly_rate_per_quintal DECIMAL(10,2),
  minimum_storage_days INTEGER DEFAULT 7,
  
  -- Infrastructure
  loading_bays INTEGER DEFAULT 1,
  power_backup BOOLEAN DEFAULT false,
  weighing_scale_available BOOLEAN DEFAULT true,
  
  -- Certification
  fssai_licensed BOOLEAN DEFAULT false,
  fssai_license_number TEXT,
  other_certifications TEXT[],
  
  -- Rating
  rating_avg DECIMAL(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.storage_facilities ENABLE ROW LEVEL SECURITY;

-- Policies for storage facilities
CREATE POLICY "Public can view verified facilities" ON public.storage_facilities 
  FOR SELECT USING (is_active = true AND verification_status = 'verified');

CREATE POLICY "Operators can manage own facilities" ON public.storage_facilities 
  FOR ALL USING (auth.uid() = operator_id);

-- Indexes
CREATE INDEX idx_storage_facilities_operator ON public.storage_facilities(operator_id);
CREATE INDEX idx_storage_facilities_district ON public.storage_facilities(district);
CREATE INDEX idx_storage_facilities_type ON public.storage_facilities(facility_type);
CREATE INDEX idx_storage_facilities_active ON public.storage_facilities(is_active, verification_status);

-- Storage Bookings
CREATE TABLE public.storage_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  facility_id UUID REFERENCES public.storage_facilities(id) ON DELETE CASCADE NOT NULL,
  booked_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Booking Details
  commodity_type TEXT NOT NULL,
  volume_quintals DECIMAL(10,2) NOT NULL,
  quality_grade TEXT CHECK (quality_grade IN ('A', 'B', 'C', 'D')),
  
  -- Duration
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  actual_end_date DATE,
  
  -- Pricing
  agreed_rate_per_quintal DECIMAL(10,2),
  total_cost DECIMAL(15,2) GENERATED ALWAYS AS (agreed_rate_per_quintal * volume_quintals * (end_date - start_date)) STORED,
  
  -- Status
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'extended')),
  
  -- Payment
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid', 'overdue')),
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.storage_bookings ENABLE ROW LEVEL SECURITY;

-- Policies for storage bookings
CREATE POLICY "Users can view own bookings" ON public.storage_bookings 
  FOR SELECT USING (auth.uid() = booked_by);

CREATE POLICY "Users can create bookings" ON public.storage_bookings 
  FOR INSERT WITH CHECK (auth.uid() = booked_by);

CREATE POLICY "Operators can view facility bookings" ON public.storage_bookings 
  FOR SELECT USING (
    facility_id IN (
      SELECT id FROM public.storage_facilities WHERE operator_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX idx_storage_bookings_facility ON public.storage_bookings(facility_id);
CREATE INDEX idx_storage_bookings_booked_by ON public.storage_bookings(booked_by);
CREATE INDEX idx_storage_bookings_dates ON public.storage_bookings(start_date, end_date);

-- ============================================================================
-- MARKET INTELLIGENCE & PREDICTIVE ANALYTICS
-- ============================================================================

CREATE TABLE public.price_predictions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Prediction Details
  crop_name TEXT NOT NULL,
  district TEXT NOT NULL,
  prediction_type TEXT NOT NULL CHECK (prediction_type IN ('short_term', 'medium_term', 'long_term')),
  
  -- Timeline
  prediction_date DATE NOT NULL,
  target_date DATE NOT NULL,
  
  -- Price Predictions
  current_price DECIMAL(10,2),
  predicted_min_price DECIMAL(10,2),
  predicted_max_price DECIMAL(10,2),
  predicted_avg_price DECIMAL(10,2),
  confidence_level DECIMAL(5,2) CHECK (confidence_level >= 0 AND confidence_level <= 100),
  
  -- Market Factors
  market_sentiment TEXT CHECK (market_sentiment IN ('bullish', 'bearish', 'neutral', 'volatile')),
  key_factors JSONB,
  
  -- Recommendations
  recommendation TEXT CHECK (recommendation IN ('buy', 'sell', 'hold', 'wait')),
  recommendation_reason TEXT,
  optimal_sale_window_start DATE,
  optimal_sale_window_end DATE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  model_version TEXT,
  data_points_analyzed INTEGER
);

-- Enable RLS (public read for market intelligence)
ALTER TABLE public.price_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view price predictions" ON public.price_predictions 
  FOR SELECT USING (true);

-- Indexes
CREATE INDEX idx_price_predictions_crop_district ON public.price_predictions(crop_name, district);
CREATE INDEX idx_price_predictions_target_date ON public.price_predictions(target_date);
CREATE INDEX idx_price_predictions_prediction_date ON public.price_predictions(prediction_date);

-- ============================================================================
-- TRIGGERS & FUNCTIONS
-- ============================================================================

-- Updated at trigger for new tables
CREATE TRIGGER update_crop_lots_updated_at BEFORE UPDATE ON public.crop_lots 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_buyer_demand_updated_at BEFORE UPDATE ON public.buyer_demand 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_digital_offers_updated_at BEFORE UPDATE ON public.digital_offers 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON public.transactions 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payment_milestones_updated_at BEFORE UPDATE ON public.payment_milestones 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_disputes_updated_at BEFORE UPDATE ON public.disputes 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_transport_providers_updated_at BEFORE UPDATE ON public.transport_providers 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_transport_requests_updated_at BEFORE UPDATE ON public.transport_requests 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_storage_facilities_updated_at BEFORE UPDATE ON public.storage_facilities 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_storage_bookings_updated_at BEFORE UPDATE ON public.storage_bookings 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update seller's transaction count
CREATE OR REPLACE FUNCTION public.update_seller_transaction_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    UPDATE public.profiles 
    SET total_transactions = total_transactions + 1,
        rating_avg = (
          SELECT COALESCE(AVG(rating_avg), 0) 
          FROM public.transactions 
          WHERE seller_id = NEW.seller_id AND status = 'completed'
        )
    WHERE user_id = NEW.seller_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_seller_transactions_trigger
  AFTER UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_seller_transaction_count();

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Active market opportunities view
CREATE OR REPLACE VIEW public.active_market_opportunities AS
SELECT 
  cl.id as lot_id,
  cl.crop_name,
  cl.quality_grade,
  cl.volume_available,
  cl.expected_price_per_quintal,
  cl.storage_location,
  cl.seller_id,
  p.full_name as seller_name,
  p.rating_avg as seller_rating,
  bd.id as matching_demand_id,
  bd.offered_price_per_quintal as buyer_offer_price,
  bd.buyer_id,
  bp.full_name as buyer_name,
  (bd.offered_price_per_quintal - cl.expected_price_per_quintal) as price_spread,
  CASE 
    WHEN bd.offered_price_per_quintal >= cl.expected_price_per_quintal THEN 'favorable'
    WHEN bd.offered_price_per_quintal >= cl.minimum_acceptable_price THEN 'negotiable'
    ELSE 'unfavorable'
  END as opportunity_level
FROM public.crop_lots cl
JOIN public.profiles p ON cl.seller_id = p.user_id
JOIN public.buyer_demand bd ON cl.crop_name = bd.crop_name AND bd.status = 'active'
JOIN public.profiles bp ON bd.buyer_id = bp.user_id
WHERE cl.status = 'active'
  AND p.verification_status = 'verified'
  AND bp.verification_status = 'verified'
  AND cl.quality_grade = COALESCE(bd.minimum_quality_grade, cl.quality_grade)
ORDER BY price_spread DESC;

-- Market intelligence summary view
CREATE OR REPLACE VIEW public.market_intelligence_summary AS
SELECT 
  mp.crop_name,
  mp.district,
  AVG(mp.price) as current_avg_price,
  MAX(mp.price) as max_price,
  MIN(mp.price) as min_price,
  COUNT(*) as data_points,
  MAX(mp.recorded_at) as latest_update,
  pp.predicted_avg_price,
  pp.recommendation,
  pp.optimal_sale_window_start,
  pp.optimal_sale_window_end,
  pp.confidence_level
FROM public.market_prices mp
LEFT JOIN public.price_predictions pp ON 
  mp.crop_name = pp.crop_name AND 
  mp.district = pp.district AND
  pp.prediction_date = CURRENT_DATE
WHERE mp.recorded_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY mp.crop_name, mp.district, pp.predicted_avg_price, pp.recommendation, 
         pp.optimal_sale_window_start, pp.optimal_sale_window_end, pp.confidence_level;

-- ============================================================================
-- COMPLETION
-- ============================================================================

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;