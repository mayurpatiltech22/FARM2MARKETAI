export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      cart_items: {
        Row: {
          created_at: string | null
          id: string
          product_id: string
          quantity: number | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id: string
          quantity?: number | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string
          quantity?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          name: string
          slug: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          slug: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      equipment: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          district: string | null
          id: string
          image_url: string | null
          is_available: boolean | null
          location: string | null
          name: string
          owner_id: string | null
          price_per_day: number
          specifications: string[] | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          district?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          location?: string | null
          name: string
          owner_id?: string | null
          price_per_day: number
          specifications?: string[] | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          district?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          location?: string | null
          name?: string
          owner_id?: string | null
          price_per_day?: number
          specifications?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      equipment_bookings: {
        Row: {
          created_at: string | null
          delivery_address: string | null
          end_date: string
          equipment_id: string
          id: string
          notes: string | null
          renter_id: string
          renter_phone: string | null
          start_date: string
          status: string | null
          total_amount: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          delivery_address?: string | null
          end_date: string
          equipment_id: string
          id?: string
          notes?: string | null
          renter_id: string
          renter_phone?: string | null
          start_date: string
          status?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          delivery_address?: string | null
          end_date?: string
          equipment_id?: string
          id?: string
          notes?: string | null
          renter_id?: string
          renter_phone?: string | null
          start_date?: string
          status?: string | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "equipment_bookings_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      labor_bookings: {
        Row: {
          created_at: string | null
          end_date: string
          farmer_id: string
          farmer_phone: string | null
          id: string
          labor_group_id: string
          location: string | null
          start_date: string
          status: string | null
          total_amount: number | null
          total_workers: number | null
          updated_at: string | null
          work_description: string | null
        }
        Insert: {
          created_at?: string | null
          end_date: string
          farmer_id: string
          farmer_phone?: string | null
          id?: string
          labor_group_id: string
          location?: string | null
          start_date: string
          status?: string | null
          total_amount?: number | null
          total_workers?: number | null
          updated_at?: string | null
          work_description?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string
          farmer_id?: string
          farmer_phone?: string | null
          id?: string
          labor_group_id?: string
          location?: string | null
          start_date?: string
          status?: string | null
          total_amount?: number | null
          total_workers?: number | null
          updated_at?: string | null
          work_description?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "labor_bookings_labor_group_id_fkey"
            columns: ["labor_group_id"]
            isOneToOne: false
            referencedRelation: "labor_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      labor_groups: {
        Row: {
          created_at: string | null
          daily_rate: number | null
          description: string | null
          district: string | null
          id: string
          image_url: string | null
          is_available: boolean | null
          leader_id: string
          member_count: number | null
          name: string
          rating: number | null
          skills: string[] | null
          taluka: string | null
          total_reviews: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          daily_rate?: number | null
          description?: string | null
          district?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          leader_id: string
          member_count?: number | null
          name: string
          rating?: number | null
          skills?: string[] | null
          taluka?: string | null
          total_reviews?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          daily_rate?: number | null
          description?: string | null
          district?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          leader_id?: string
          member_count?: number | null
          name?: string
          rating?: number | null
          skills?: string[] | null
          taluka?: string | null
          total_reviews?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      market_prices: {
        Row: {
          created_at: string
          crop_name: string
          district: string
          id: string
          market_name: string
          price: number
          recorded_at: string
          unit: string | null
        }
        Insert: {
          created_at?: string
          crop_name: string
          district: string
          id?: string
          market_name: string
          price: number
          recorded_at?: string
          unit?: string | null
        }
        Update: {
          created_at?: string
          crop_name?: string
          district?: string
          id?: string
          market_name?: string
          price?: number
          recorded_at?: string
          unit?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          order_id: string
          price: number
          product_id: string
          quantity: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          order_id: string
          price: number
          product_id: string
          quantity: number
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string
          price?: number
          product_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string | null
          id: string
          phone: string | null
          shipping_address: string | null
          status: string | null
          total_amount: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          phone?: string | null
          shipping_address?: string | null
          status?: string | null
          total_amount: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          phone?: string | null
          shipping_address?: string | null
          status?: string | null
          total_amount?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      otp_codes: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          otp: string
          phone: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          otp: string
          phone: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          otp?: string
          phone?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category_id: string | null
          company: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          price: number
          stock: number | null
          unit: string | null
          updated_at: string | null
        }
        Insert: {
          category_id?: string | null
          company?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          price: number
          stock?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Update: {
          category_id?: string | null
          company?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          price?: number
          stock?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          district: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string | null
          user_id: string
          user_type: string | null
          business_name: string | null
          business_address: string | null
          gst_number: string | null
          pan_number: string | null
          verification_status: string | null
          verification_documents: string[] | null
          business_registration_number: string | null
          annual_turnover: number | null
          operational_years: number | null
          rating_avg: number | null
          total_transactions: number | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          district?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string | null
          user_id: string
          user_type?: string | null
          business_name?: string | null
          business_address?: string | null
          gst_number?: string | null
          pan_number?: string | null
          verification_status?: string | null
          verification_documents?: string[] | null
          business_registration_number?: string | null
          annual_turnover?: number | null
          operational_years?: number | null
          rating_avg?: number | null
          total_transactions?: number | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          district?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string | null
          user_id?: string
          user_type?: string | null
          business_name?: string | null
          business_address?: string | null
          gst_number?: string | null
          pan_number?: string | null
          verification_status?: string | null
          verification_documents?: string[] | null
          business_registration_number?: string | null
          annual_turnover?: number | null
          operational_years?: number | null
          rating_avg?: number | null
          total_transactions?: number | null
        }
        Relationships: []
      }
      auctions: {
        Row: {
          id: string
          product_id: string
          product_name: string
          product_image: string | null
          starting_price: number
          current_bid: number
          minimum_increment: number
          ends_at: string
          status: string
          seller_id: string
          seller_name: string
          description: string | null
          total_bids: number
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          product_name: string
          product_image?: string | null
          starting_price: number
          current_bid?: number
          minimum_increment: number
          ends_at: string
          status?: string
          seller_id: string
          seller_name: string
          description?: string | null
          total_bids?: number
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          product_name?: string
          product_image?: string | null
          starting_price?: number
          current_bid?: number
          minimum_increment?: number
          ends_at?: string
          status?: string
          seller_id?: string
          seller_name?: string
          description?: string | null
          total_bids?: number
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      bids: {
        Row: {
          id: string
          auction_id: string
          user_id: string
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          auction_id: string
          user_id: string
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          auction_id?: string
          user_id?: string
          amount?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bids_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_pools: {
        Row: {
          id: string
          product_id: string
          product_name: string
          current_quantity: number
          target_quantity: number
          participants: number
          status: string
          unit_price: number
          closes_at: string
          fpo_id: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          product_name: string
          current_quantity?: number
          target_quantity: number
          participants?: number
          status?: string
          unit_price: number
          closes_at: string
          fpo_id: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          product_name?: string
          current_quantity?: number
          target_quantity?: number
          participants?: number
          status?: string
          unit_price?: number
          closes_at?: string
          fpo_id?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      bulk_pool_participants: {
        Row: {
          id: string
          pool_id: string
          user_id: string
          status: string
          created_at: string | null
        }
        Insert: {
          id?: string
          pool_id: string
          user_id: string
          status?: string
          created_at?: string | null
        }
        Update: {
          id?: string
          pool_id?: string
          user_id?: string
          status?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bulk_pool_participants_pool_id_fkey"
            columns: ["pool_id"]
            isOneToOne: false
            referencedRelation: "bulk_pools"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_orders: {
        Row: {
          id: string
          user_id: string
          product_id: string
          quantity: number
          delivery_location: string
          required_by: string
          special_instructions: string | null
          status: string
          total_amount: number
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          quantity: number
          delivery_location: string
          required_by: string
          special_instructions?: string | null
          status?: string
          total_amount: number
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          quantity?: number
          delivery_location?: string
          required_by?: string
          special_instructions?: string | null
          status?: string
          total_amount?: number
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      crop_lots: {
        Row: {
          id: string
          seller_id: string
          seller_type: string
          crop_name: string
          crop_variety: string | null
          harvest_date: string
          harvest_season: string | null
          quality_grade: string
          moisture_content: number | null
          foreign_matter_percentage: number | null
          damaged_grains_percentage: number | null
          protein_content: number | null
          other_quality_params: Json | null
          volume_available: number
          volume_unit: string | null
          storage_location: string
          storage_type: string | null
          warehouse_id: string | null
          expected_price_per_quintal: number | null
          minimum_acceptable_price: number | null
          is_price_negotiable: boolean | null
          status: string
          quality_certificate_url: string | null
          lab_test_results: Json | null
          verification_notes: string | null
          verified_by: string | null
          verified_at: string | null
          transport_available: boolean | null
          transport_cost_per_km: number | null
          loading_available: boolean | null
          lot_images: string[] | null
          quality_report_url: string | null
          created_at: string | null
          updated_at: string | null
          expires_at: string | null
        }
        Insert: {
          id?: string
          seller_id: string
          seller_type: string
          crop_name: string
          crop_variety?: string | null
          harvest_date: string
          harvest_season?: string | null
          quality_grade: string
          moisture_content?: number | null
          foreign_matter_percentage?: number | null
          damaged_grains_percentage?: number | null
          protein_content?: number | null
          other_quality_params?: Json | null
          volume_available: number
          volume_unit?: string | null
          storage_location: string
          storage_type?: string | null
          warehouse_id?: string | null
          expected_price_per_quintal?: number | null
          minimum_acceptable_price?: number | null
          is_price_negotiable?: boolean | null
          status?: string
          quality_certificate_url?: string | null
          lab_test_results?: Json | null
          verification_notes?: string | null
          verified_by?: string | null
          verified_at?: string | null
          transport_available?: boolean | null
          transport_cost_per_km?: number | null
          loading_available?: boolean | null
          lot_images?: string[] | null
          quality_report_url?: string | null
          created_at?: string | null
          updated_at?: string | null
          expires_at?: string | null
        }
        Update: {
          id?: string
          seller_id?: string
          seller_type?: string
          crop_name?: string
          crop_variety?: string | null
          harvest_date?: string
          harvest_season?: string | null
          quality_grade?: string
          moisture_content?: number | null
          foreign_matter_percentage?: number | null
          damaged_grains_percentage?: number | null
          protein_content?: number | null
          other_quality_params?: Json | null
          volume_available?: number
          volume_unit?: string | null
          storage_location?: string
          storage_type?: string | null
          warehouse_id?: string | null
          expected_price_per_quintal?: number | null
          minimum_acceptable_price?: number | null
          is_price_negotiable?: boolean | null
          status?: string
          quality_certificate_url?: string | null
          lab_test_results?: Json | null
          verification_notes?: string | null
          verified_by?: string | null
          verified_at?: string | null
          transport_available?: boolean | null
          transport_cost_per_km?: number | null
          loading_available?: boolean | null
          lot_images?: string[] | null
          quality_report_url?: string | null
          created_at?: string | null
          updated_at?: string | null
          expires_at?: string | null
        }
        Relationships: []
      }
      buyer_demand: {
        Row: {
          id: string
          buyer_id: string
          crop_name: string
          required_variety: string[] | null
          quality_requirement: string
          minimum_quality_grade: string | null
          required_volume: number
          volume_unit: string | null
          volume_flexibility_percentage: number | null
          offered_price_per_quintal: number
          price_negotiable: boolean | null
          maximum_budget: number | null
          preferred_districts: string[] | null
          max_transport_distance_km: number | null
          delivery_location: string | null
          demand_start_date: string
          demand_end_date: string
          is_ongoing: boolean | null
          quality_certification_required: boolean | null
          lab_testing_required: boolean | null
          packaging_requirements: string[] | null
          special_requirements: string | null
          status: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          buyer_id: string
          crop_name: string
          required_variety?: string[] | null
          quality_requirement: string
          minimum_quality_grade?: string | null
          required_volume: number
          volume_unit?: string | null
          volume_flexibility_percentage?: number | null
          offered_price_per_quintal: number
          price_negotiable?: boolean | null
          maximum_budget?: number | null
          preferred_districts?: string[] | null
          max_transport_distance_km?: number | null
          delivery_location?: string | null
          demand_start_date: string
          demand_end_date: string
          is_ongoing?: boolean | null
          quality_certification_required?: boolean | null
          lab_testing_required?: boolean | null
          packaging_requirements?: string[] | null
          special_requirements?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          buyer_id?: string
          crop_name?: string
          required_variety?: string[] | null
          quality_requirement?: string
          minimum_quality_grade?: string | null
          required_volume?: number
          volume_unit?: string | null
          volume_flexibility_percentage?: number | null
          offered_price_per_quintal?: number
          price_negotiable?: boolean | null
          maximum_budget?: number | null
          preferred_districts?: string[] | null
          max_transport_distance_km?: number | null
          delivery_location?: string | null
          demand_start_date?: string
          demand_end_date?: string
          is_ongoing?: boolean | null
          quality_certification_required?: boolean | null
          lab_testing_required?: boolean | null
          packaging_requirements?: string[] | null
          special_requirements?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      digital_offers: {
        Row: {
          id: string
          lot_id: string
          demand_id: string | null
          buyer_id: string
          seller_id: string
          offered_price_per_quintal: number
          total_offer_value: number | null
          requested_volume: number | null
          volume_flexibility: boolean | null
          buyer_arranges_transport: boolean | null
          transport_cost_sharing: string | null
          estimated_transport_cost: number | null
          quality_inspection_required: boolean | null
          inspection_location: string | null
          inspection_at_buyer_cost: boolean | null
          payment_terms: string | null
          advance_payment_percentage: number | null
          credit_period_days: number | null
          offer_valid_until: string
          expected_delivery_date: string | null
          status: string
          negotiation_round: number | null
          seller_response: string | null
          buyer_notes: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          lot_id: string
          demand_id?: string | null
          buyer_id: string
          seller_id: string
          offered_price_per_quintal: number
          requested_volume?: number | null
          volume_flexibility?: boolean | null
          buyer_arranges_transport?: boolean | null
          transport_cost_sharing?: string | null
          estimated_transport_cost?: number | null
          quality_inspection_required?: boolean | null
          inspection_location?: string | null
          inspection_at_buyer_cost?: boolean | null
          payment_terms?: string | null
          advance_payment_percentage?: number | null
          credit_period_days?: number | null
          offer_valid_until: string
          expected_delivery_date?: string | null
          status?: string
          negotiation_round?: number | null
          seller_response?: string | null
          buyer_notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          lot_id?: string
          demand_id?: string | null
          buyer_id?: string
          seller_id?: string
          offered_price_per_quintal?: number
          requested_volume?: number | null
          volume_flexibility?: boolean | null
          buyer_arranges_transport?: boolean | null
          transport_cost_sharing?: string | null
          estimated_transport_cost?: number | null
          quality_inspection_required?: boolean | null
          inspection_location?: string | null
          inspection_at_buyer_cost?: boolean | null
          payment_terms?: string | null
          advance_payment_percentage?: number | null
          credit_period_days?: number | null
          offer_valid_until?: string
          expected_delivery_date?: string | null
          status?: string
          negotiation_round?: number | null
          seller_response?: string | null
          buyer_notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          id: string
          offer_id: string | null
          lot_id: string | null
          buyer_id: string
          seller_id: string
          final_price_per_quintal: number
          final_volume: number
          total_transaction_value: number
          transport_arranged_by: string | null
          transport_cost: number | null
          transport_provider_id: string | null
          delivery_location: string
          expected_delivery_date: string
          actual_delivery_date: string | null
          status: string
          quality_inspection_passed: boolean | null
          quality_inspection_date: string | null
          quality_inspection_notes: string | null
          grade_received: string | null
          dispute_raised: boolean | null
          dispute_id: string | null
          dispute_resolution: string | null
          created_at: string | null
          updated_at: string | null
          completed_at: string | null
        }
        Insert: {
          id?: string
          offer_id?: string | null
          lot_id?: string | null
          buyer_id: string
          seller_id: string
          final_price_per_quintal: number
          final_volume: number
          total_transaction_value: number
          transport_arranged_by?: string | null
          transport_cost?: number | null
          transport_provider_id?: string | null
          delivery_location: string
          expected_delivery_date: string
          actual_delivery_date?: string | null
          status?: string
          quality_inspection_passed?: boolean | null
          quality_inspection_date?: string | null
          quality_inspection_notes?: string | null
          grade_received?: string | null
          dispute_raised?: boolean | null
          dispute_id?: string | null
          dispute_resolution?: string | null
          created_at?: string | null
          updated_at?: string | null
          completed_at?: string | null
        }
        Update: {
          id?: string
          offer_id?: string | null
          lot_id?: string | null
          buyer_id?: string
          seller_id?: string
          final_price_per_quintal?: number
          final_volume?: number
          total_transaction_value?: number
          transport_arranged_by?: string | null
          transport_cost?: number | null
          transport_provider_id?: string | null
          delivery_location?: string
          expected_delivery_date?: string
          actual_delivery_date?: string | null
          status?: string
          quality_inspection_passed?: boolean | null
          quality_inspection_date?: string | null
          quality_inspection_notes?: string | null
          grade_received?: string | null
          dispute_raised?: boolean | null
          dispute_id?: string | null
          dispute_resolution?: string | null
          created_at?: string | null
          updated_at?: string | null
          completed_at?: string | null
        }
        Relationships: []
      }
      payment_milestones: {
        Row: {
          id: string
          transaction_id: string
          milestone_type: string
          milestone_name: string
          description: string | null
          amount: number
          percentage_of_total: number
          due_date: string
          status: string
          payment_method: string | null
          transaction_reference: string | null
          paid_at: string | null
          payment_proof_url: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          transaction_id: string
          milestone_type: string
          milestone_name: string
          description?: string | null
          amount: number
          percentage_of_total: number
          due_date: string
          status?: string
          payment_method?: string | null
          transaction_reference?: string | null
          paid_at?: string | null
          payment_proof_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          transaction_id?: string
          milestone_type?: string
          milestone_name?: string
          description?: string | null
          amount?: number
          percentage_of_total?: number
          due_date?: string
          status?: string
          payment_method?: string | null
          transaction_reference?: string | null
          paid_at?: string | null
          payment_proof_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      disputes: {
        Row: {
          id: string
          transaction_id: string | null
          raised_by: string
          against_user: string
          dispute_type: string
          dispute_category: string | null
          description: string
          evidence_documents: string[] | null
          evidence_images: string[] | null
          status: string
          resolution_outcome: string | null
          resolution_notes: string | null
          compensation_amount: number | null
          raised_at: string | null
          resolved_at: string | null
          expected_resolution_date: string | null
          assigned_mediator: string | null
          mediator_notes: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          transaction_id?: string | null
          raised_by: string
          against_user: string
          dispute_type: string
          dispute_category?: string | null
          description: string
          evidence_documents?: string[] | null
          evidence_images?: string[] | null
          status?: string
          resolution_outcome?: string | null
          resolution_notes?: string | null
          compensation_amount?: number | null
          raised_at?: string | null
          resolved_at?: string | null
          expected_resolution_date?: string | null
          assigned_mediator?: string | null
          mediator_notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          transaction_id?: string | null
          raised_by?: string
          against_user?: string
          dispute_type?: string
          dispute_category?: string | null
          description?: string
          evidence_documents?: string[] | null
          evidence_images?: string[] | null
          status?: string
          resolution_outcome?: string | null
          resolution_notes?: string | null
          compensation_amount?: number | null
          raised_at?: string | null
          resolved_at?: string | null
          expected_resolution_date?: string | null
          assigned_mediator?: string | null
          mediator_notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      transport_providers: {
        Row: {
          id: string
          user_id: string
          company_name: string
          fleet_size: number | null
          operating_states: string[] | null
          vehicle_types: string[] | null
          min_capacity_quintals: number | null
          max_capacity_quintals: number | null
          base_rate_per_km: number | null
          minimum_charge: number | null
          service_districts: string[] | null
          inter_state: boolean | null
          license_number: string | null
          license_expiry: string | null
          insurance_valid: boolean | null
          insurance_expiry: string | null
          rating_avg: number | null
          total_deliveries: number | null
          is_active: boolean | null
          verification_status: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          company_name: string
          fleet_size?: number | null
          operating_states?: string[] | null
          vehicle_types?: string[] | null
          min_capacity_quintals?: number | null
          max_capacity_quintals?: number | null
          base_rate_per_km?: number | null
          minimum_charge?: number | null
          service_districts?: string[] | null
          inter_state?: boolean | null
          license_number?: string | null
          license_expiry?: string | null
          insurance_valid?: boolean | null
          insurance_expiry?: string | null
          rating_avg?: number | null
          total_deliveries?: number | null
          is_active?: boolean | null
          verification_status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          company_name?: string
          fleet_size?: number | null
          operating_states?: string[] | null
          vehicle_types?: string[] | null
          min_capacity_quintals?: number | null
          max_capacity_quintals?: number | null
          base_rate_per_km?: number | null
          minimum_charge?: number | null
          service_districts?: string[] | null
          inter_state?: boolean | null
          license_number?: string | null
          license_expiry?: string | null
          insurance_valid?: boolean | null
          insurance_expiry?: string | null
          rating_avg?: number | null
          total_deliveries?: number | null
          is_active?: boolean | null
          verification_status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      transport_requests: {
        Row: {
          id: string
          transaction_id: string | null
          requested_by: string
          assigned_provider_id: string | null
          pickup_location: string
          pickup_date: string
          pickup_time: string | null
          delivery_location: string
          expected_delivery_date: string
          cargo_type: string
          volume_quintals: number
          weight_approx_tons: number | null
          special_handling_requirements: string[] | null
          required_vehicle_type: string | null
          temperature_controlled: boolean | null
          quoted_amount: number | null
          final_amount: number | null
          payment_terms: string | null
          status: string
          current_location: string | null
          estimated_arrival: string | null
          driver_name: string | null
          driver_phone: string | null
          vehicle_number: string | null
          created_at: string | null
          updated_at: string | null
          completed_at: string | null
        }
        Insert: {
          id?: string
          transaction_id?: string | null
          requested_by: string
          assigned_provider_id?: string | null
          pickup_location: string
          pickup_date: string
          pickup_time?: string | null
          delivery_location: string
          expected_delivery_date: string
          cargo_type: string
          volume_quintals: number
          weight_approx_tons?: number | null
          special_handling_requirements?: string[] | null
          required_vehicle_type?: string | null
          temperature_controlled?: boolean | null
          quoted_amount?: number | null
          final_amount?: number | null
          payment_terms?: string | null
          status?: string
          current_location?: string | null
          estimated_arrival?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          vehicle_number?: string | null
          created_at?: string | null
          updated_at?: string | null
          completed_at?: string | null
        }
        Update: {
          id?: string
          transaction_id?: string | null
          requested_by?: string
          assigned_provider_id?: string | null
          pickup_location?: string
          pickup_date?: string
          pickup_time?: string | null
          delivery_location?: string
          expected_delivery_date?: string
          cargo_type?: string
          volume_quintals?: number
          weight_approx_tons?: number | null
          special_handling_requirements?: string[] | null
          required_vehicle_type?: string | null
          temperature_controlled?: boolean | null
          quoted_amount?: number | null
          final_amount?: number | null
          payment_terms?: string | null
          status?: string
          current_location?: string | null
          estimated_arrival?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          vehicle_number?: string | null
          created_at?: string | null
          updated_at?: string | null
          completed_at?: string | null
        }
        Relationships: []
      }
      storage_facilities: {
        Row: {
          id: string
          operator_id: string
          facility_name: string
          facility_type: string
          address: string
          district: string
          state: string
          pincode: string | null
          coordinates_lat: number | null
          coordinates_long: number | null
          total_capacity_quintals: number
          available_capacity_quintals: number | null
          occupied_capacity_quintals: number | null
          temperature_controlled: boolean | null
          humidity_controlled: boolean | null
          pest_control: boolean | null
          fire_safety: boolean | null
          security_24_7: boolean | null
          acceptable_commodities: string[] | null
          daily_rate_per_quintal: number | null
          monthly_rate_per_quintal: number | null
          minimum_storage_days: number | null
          loading_bays: number | null
          power_backup: boolean | null
          weighing_scale_available: boolean | null
          fssai_licensed: boolean | null
          fssai_license_number: string | null
          other_certifications: string[] | null
          rating_avg: number | null
          total_reviews: number | null
          is_active: boolean | null
          verification_status: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          operator_id: string
          facility_name: string
          facility_type: string
          address: string
          district: string
          state: string
          pincode?: string | null
          coordinates_lat?: number | null
          coordinates_long?: number | null
          total_capacity_quintals: number
          occupied_capacity_quintals?: number | null
          temperature_controlled?: boolean | null
          humidity_controlled?: boolean | null
          pest_control?: boolean | null
          fire_safety?: boolean | null
          security_24_7?: boolean | null
          acceptable_commodities?: string[] | null
          daily_rate_per_quintal?: number | null
          monthly_rate_per_quintal?: number | null
          minimum_storage_days?: number | null
          loading_bays?: number | null
          power_backup?: boolean | null
          weighing_scale_available?: boolean | null
          fssai_licensed?: boolean | null
          fssai_license_number?: string | null
          other_certifications?: string[] | null
          rating_avg?: number | null
          total_reviews?: number | null
          is_active?: boolean | null
          verification_status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          operator_id?: string
          facility_name?: string
          facility_type?: string
          address?: string
          district?: string
          state?: string
          pincode?: string | null
          coordinates_lat?: number | null
          coordinates_long?: number | null
          total_capacity_quintals?: number
          occupied_capacity_quintals?: number | null
          temperature_controlled?: boolean | null
          humidity_controlled?: boolean | null
          pest_control?: boolean | null
          fire_safety?: boolean | null
          security_24_7?: boolean | null
          acceptable_commodities?: string[] | null
          daily_rate_per_quintal?: number | null
          monthly_rate_per_quintal?: number | null
          minimum_storage_days?: number | null
          loading_bays?: number | null
          power_backup?: boolean | null
          weighing_scale_available?: boolean | null
          fssai_licensed?: boolean | null
          fssai_license_number?: string | null
          other_certifications?: string[] | null
          rating_avg?: number | null
          total_reviews?: number | null
          is_active?: boolean | null
          verification_status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      storage_bookings: {
        Row: {
          id: string
          facility_id: string
          booked_by: string
          commodity_type: string
          volume_quintals: number
          quality_grade: string | null
          start_date: string
          end_date: string
          actual_end_date: string | null
          agreed_rate_per_quintal: number | null
          total_cost: number | null
          status: string
          payment_status: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          facility_id: string
          booked_by: string
          commodity_type: string
          volume_quintals: number
          quality_grade?: string | null
          start_date: string
          end_date: string
          actual_end_date?: string | null
          agreed_rate_per_quintal?: number | null
          status?: string
          payment_status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          facility_id?: string
          booked_by?: string
          commodity_type?: string
          volume_quintals?: number
          quality_grade?: string | null
          start_date?: string
          end_date?: string
          actual_end_date?: string | null
          agreed_rate_per_quintal?: number | null
          status?: string
          payment_status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      price_predictions: {
        Row: {
          id: string
          crop_name: string
          district: string
          prediction_type: string
          prediction_date: string
          target_date: string
          current_price: number | null
          predicted_min_price: number | null
          predicted_max_price: number | null
          predicted_avg_price: number | null
          confidence_level: number | null
          market_sentiment: string | null
          key_factors: Json | null
          recommendation: string | null
          recommendation_reason: string | null
          optimal_sale_window_start: string | null
          optimal_sale_window_end: string | null
          created_at: string | null
          model_version: string | null
          data_points_analyzed: number | null
        }
        Insert: {
          id?: string
          crop_name: string
          district: string
          prediction_type: string
          prediction_date: string
          target_date: string
          current_price?: number | null
          predicted_min_price?: number | null
          predicted_max_price?: number | null
          predicted_avg_price?: number | null
          confidence_level?: number | null
          market_sentiment?: string | null
          key_factors?: Json | null
          recommendation?: string | null
          recommendation_reason?: string | null
          optimal_sale_window_start?: string | null
          optimal_sale_window_end?: string | null
          created_at?: string | null
          model_version?: string | null
          data_points_analyzed?: number | null
        }
        Update: {
          id?: string
          crop_name?: string
          district?: string
          prediction_type?: string
          prediction_date?: string
          target_date?: string
          current_price?: number | null
          predicted_min_price?: number | null
          predicted_max_price?: number | null
          predicted_avg_price?: number | null
          confidence_level?: number | null
          market_sentiment?: string | null
          key_factors?: Json | null
          recommendation?: string | null
          recommendation_reason?: string | null
          optimal_sale_window_start?: string | null
          optimal_sale_window_end?: string | null
          created_at?: string | null
          model_version?: string | null
          data_points_analyzed?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      profiles_public: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          district: string | null
          full_name: string | null
          id: string | null
          user_id: string | null
          user_type: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          district?: string | null
          full_name?: string | null
          id?: string | null
          user_id?: string | null
          user_type?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          district?: string | null
          full_name?: string | null
          id?: string | null
          user_id?: string | null
          user_type?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
