const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface DataGovRecord {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade: string;
  arrival_date: string;
  min_price: string;
  max_price: string;
  modal_price: string;
}

interface DataGovResponse {
  status: string;
  message: string;
  total: number;
  count: number;
  records: DataGovRecord[];
}

// Map government crop names to our standardized names
const cropNameMapping: { [key: string]: string } = {
  'wheat': 'Wheat',
  'rice': 'Rice (Common)',
  'basmati rice': 'Rice (Basmati)',
  'paddy': 'Rice (Common)',
  'maize': 'Maize',
  'bajra': 'Bajra (Pearl Millet)',
  'jowar': 'Jowar (Sorghum)',
  'ragi': 'Ragi',
  'gram': 'Chana (Gram)',
  'chana': 'Chana (Gram)',
  'tur': 'Tur Dal (Arhar)',
  'arhar': 'Tur Dal (Arhar)',
  'moong': 'Moong Dal',
  'urad': 'Urad Dal',
  'masoor': 'Masoor Dal',
  'soyabean': 'Soybean',
  'soybean': 'Soybean',
  'groundnut': 'Groundnut',
  'mustard': 'Mustard',
  'sunflower': 'Sunflower',
  'sesame': 'Sesame (Til)',
  'til': 'Sesame (Til)',
  'onion': 'Onion',
  'potato': 'Potato',
  'tomato': 'Tomato',
  'garlic': 'Garlic',
  'ginger': 'Ginger',
  'green chilli': 'Green Chilli',
  'chilli': 'Green Chilli',
  'cabbage': 'Cabbage',
  'cauliflower': 'Cauliflower',
  'banana': 'Banana',
  'mango': 'Mango (Alphonso)',
  'orange': 'Orange',
  'pomegranate': 'Pomegranate',
  'grapes': 'Grapes',
  'apple': 'Apple',
  'turmeric': 'Turmeric',
  'red chilli': 'Red Chilli',
  'cumin': 'Cumin (Jeera)',
  'jeera': 'Cumin (Jeera)',
  'coriander': 'Coriander',
  'cotton': 'Cotton',
  'sugarcane': 'Sugarcane',
  'jute': 'Jute',
};

// Map districts to our supported cities
const districtMapping: { [key: string]: string } = {
  // Maharashtra
  'mumbai': 'Mumbai',
  'mumbai suburban': 'Mumbai',
  'pune': 'Pune',
  'nashik': 'Nashik',
  'nasik': 'Nashik',
  'nagpur': 'Nagpur',
  'aurangabad': 'Aurangabad',
  'solapur': 'Solapur',
  'kolhapur': 'Kolhapur',
  'sangli': 'Sangli',
  'satara': 'Satara',
  'ahmednagar': 'Ahmednagar',
  'jalgaon': 'Jalgaon',
  'latur': 'Latur',
  'nanded': 'Nanded',
  'amravati': 'Amravati',
  'akola': 'Akola',
  'buldhana': 'Buldhana',
  'wardha': 'Wardha',
  'yavatmal': 'Yavatmal',
  'ratnagiri': 'Ratnagiri',
  // Delhi & NCR
  'delhi': 'Delhi',
  'new delhi': 'Delhi',
  'gurgaon': 'Gurgaon',
  'gurugram': 'Gurgaon',
  'noida': 'Noida',
  'gautam buddha nagar': 'Noida',
  'faridabad': 'Faridabad',
  'ghaziabad': 'Ghaziabad',
  // Karnataka
  'bangalore': 'Bangalore',
  'bangalore urban': 'Bangalore',
  'bengaluru': 'Bangalore',
  'mysore': 'Mysore',
  'mysuru': 'Mysore',
  'hubli': 'Hubli',
  'dharwad': 'Hubli',
  'belgaum': 'Belgaum',
  'belagavi': 'Belgaum',
  'davangere': 'Davangere',
  'shimoga': 'Shimoga',
  'gulbarga': 'Gulbarga',
  'kalaburagi': 'Gulbarga',
  // Tamil Nadu
  'chennai': 'Chennai',
  'coimbatore': 'Coimbatore',
  'madurai': 'Madurai',
  'salem': 'Salem',
  'tiruchirappalli': 'Trichy',
  'trichy': 'Trichy',
  'erode': 'Erode',
  'tirunelveli': 'Tirunelveli',
  // Telangana & Andhra Pradesh
  'hyderabad': 'Hyderabad',
  'rangareddy': 'Hyderabad',
  'warangal': 'Warangal',
  'karimnagar': 'Karimnagar',
  'vijayawada': 'Vijayawada',
  'krishna': 'Vijayawada',
  'guntur': 'Guntur',
  'visakhapatnam': 'Visakhapatnam',
  'kurnool': 'Kurnool',
  // Gujarat
  'ahmedabad': 'Ahmedabad',
  'rajkot': 'Rajkot',
  'surat': 'Surat',
  'vadodara': 'Vadodara',
  'baroda': 'Vadodara',
  'junagadh': 'Junagadh',
  'mehsana': 'Mehsana',
  'bhavnagar': 'Bhavnagar',
  // Rajasthan
  'jaipur': 'Jaipur',
  'jodhpur': 'Jodhpur',
  'udaipur': 'Udaipur',
  'kota': 'Kota',
  'ajmer': 'Ajmer',
  'alwar': 'Alwar',
  'bikaner': 'Bikaner',
  'sri ganganagar': 'Sri Ganganagar',
  // Madhya Pradesh
  'indore': 'Indore',
  'bhopal': 'Bhopal',
  'jabalpur': 'Jabalpur',
  'gwalior': 'Gwalior',
  'ujjain': 'Ujjain',
  'dewas': 'Dewas',
  'sagar': 'Sagar',
  // Uttar Pradesh
  'lucknow': 'Lucknow',
  'kanpur': 'Kanpur',
  'kanpur nagar': 'Kanpur',
  'agra': 'Agra',
  'varanasi': 'Varanasi',
  'allahabad': 'Prayagraj',
  'prayagraj': 'Prayagraj',
  'meerut': 'Meerut',
  'bareilly': 'Bareilly',
  'gorakhpur': 'Gorakhpur',
  'mathura': 'Mathura',
  // Punjab & Haryana
  'ludhiana': 'Ludhiana',
  'amritsar': 'Amritsar',
  'jalandhar': 'Jalandhar',
  'patiala': 'Patiala',
  'bathinda': 'Bathinda',
  'karnal': 'Karnal',
  'hisar': 'Hisar',
  'ambala': 'Ambala',
  'sirsa': 'Sirsa',
  // West Bengal & East
  'kolkata': 'Kolkata',
  'howrah': 'Kolkata',
  'hooghly': 'Hooghly',
  'burdwan': 'Burdwan',
  'bardhaman': 'Burdwan',
  'midnapore': 'Midnapore',
  'patna': 'Patna',
  'muzaffarpur': 'Muzaffarpur',
  'ranchi': 'Ranchi',
  // Kerala & Others
  'ernakulam': 'Kochi',
  'kochi': 'Kochi',
  'thiruvananthapuram': 'Thiruvananthapuram',
  'kozhikode': 'Kozhikode',
  'raipur': 'Raipur',
  'chandigarh': 'Chandigarh',
  'dehradun': 'Dehradun',
  'jammu': 'Jammu',
  'srinagar': 'Srinagar',
  'guwahati': 'Guwahati',
  'kamrup': 'Guwahati',
  'bhubaneswar': 'Bhubaneswar',
  'khordha': 'Bhubaneswar',
};

// Predictive Analytics Functions
interface PriceTrendAnalysis {
  currentPrice: number;
  avgPrice: number;
  trend: 'up' | 'down' | 'stable';
  trendStrength: number;
  volatility: number;
  momentum: number;
}

interface PredictionResult {
  cropName: string;
  district: string;
  prediction: {
    minPrice: number;
    maxPrice: number;
    avgPrice: number;
    confidence: number;
    recommendation: 'buy' | 'sell' | 'hold' | 'wait';
    recommendationReason: string;
    optimalSaleWindowStart: string;
    optimalSaleWindowEnd: string;
  };
  marketFactors: {
    sentiment: 'bullish' | 'bearish' | 'neutral' | 'volatile';
    keyFactors: string[];
  };
}

async function generatePricePredictions(supabase: any) {
  console.log('Generating price predictions...');
  
  try {
    // Get historical prices for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { data: historicalPrices, error: priceError } = await supabase
      .from('market_prices')
      .select('crop_name, district, price, recorded_at')
      .gte('recorded_at', thirtyDaysAgo.toISOString())
      .order('recorded_at', { ascending: true });
    
    if (priceError) {
      console.error('Error fetching historical prices:', priceError);
      return;
    }
    
    if (!historicalPrices || historicalPrices.length === 0) {
      console.log('No historical data available for predictions');
      return;
    }
    
    // Group by crop and district
    const groupedData = historicalPrices.reduce((acc: any, record: any) => {
      const key = `${record.crop_name}-${record.district}`;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(record);
      return acc;
    }, {});
    
    const predictions: PredictionResult[] = [];
    
    // Generate predictions for each crop-district combination
    for (const [key, records] of Object.entries(groupedData)) {
      const [cropName, district] = key.split('-');
      const prices = records.map((r: any) => r.price);
      
      if (prices.length < 5) continue; // Need minimum data points
      
      const analysis = analyzePriceTrend(prices);
      const prediction = generatePrediction(analysis, cropName, district);
      predictions.push(prediction);
    }
    
    // Insert predictions into database
    if (predictions.length > 0) {
      const predictionRecords = predictions.map(p => ({
        crop_name: p.cropName,
        district: p.district,
        prediction_type: 'short_term',
        prediction_date: new Date().toISOString().split('T')[0],
        target_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        current_price: p.prediction.avgPrice,
        predicted_min_price: p.prediction.minPrice,
        predicted_max_price: p.prediction.maxPrice,
        predicted_avg_price: p.prediction.avgPrice,
        confidence_level: p.prediction.confidence,
        market_sentiment: p.marketFactors.sentiment,
        key_factors: { factors: p.marketFactors.keyFactors },
        recommendation: p.prediction.recommendation,
        recommendation_reason: p.prediction.recommendationReason,
        optimal_sale_window_start: p.prediction.optimalSaleWindowStart,
        optimal_sale_window_end: p.prediction.optimalSaleWindowEnd,
        model_version: '1.0',
        data_points_analyzed: prices.length
      }));
      
      const { error: insertError } = await supabase
        .from('price_predictions')
        .insert(predictionRecords);
      
      if (insertError) {
        console.error('Error inserting predictions:', insertError);
      } else {
        console.log(`Generated ${predictions.length} price predictions`);
      }
    }
    
  } catch (error) {
    console.error('Error generating predictions:', error);
  }
}

function analyzePriceTrend(prices: number[]): PriceTrendAnalysis {
  const currentPrice = prices[prices.length - 1];
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  
  // Calculate trend (linear regression slope)
  const n = prices.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += prices[i];
    sumXY += i * prices[i];
    sumX2 += i * i;
  }
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const trendStrength = (slope / avgPrice) * 100;
  
  // Determine trend direction
  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (trendStrength > 0.5) trend = 'up';
  else if (trendStrength < -0.5) trend = 'down';
  
  // Calculate volatility (standard deviation)
  const variance = prices.reduce((acc, price) => acc + Math.pow(price - avgPrice, 2), 0) / n;
  const volatility = Math.sqrt(variance) / avgPrice * 100;
  
  // Calculate momentum (recent price change)
  const recentPrices = prices.slice(-5);
  const momentum = ((recentPrices[recentPrices.length - 1] - recentPrices[0]) / recentPrices[0]) * 100;
  
  return {
    currentPrice,
    avgPrice,
    trend,
    trendStrength,
    volatility,
    momentum
  };
}

function generatePrediction(analysis: PriceTrendAnalysis, cropName: string, district: string): PredictionResult {
  const { currentPrice, avgPrice, trend, trendStrength, volatility, momentum } = analysis;
  
  // Price range prediction based on volatility and trend
  const volatilityFactor = volatility / 100;
  const trendFactor = trendStrength / 100;
  
  const predictedMinPrice = currentPrice * (1 - volatilityFactor * 0.5);
  const predictedMaxPrice = currentPrice * (1 + volatilityFactor * 0.5 + Math.abs(trendFactor) * 0.3);
  const predictedAvgPrice = (predictedMinPrice + predictedMaxPrice) / 2;
  
  // Confidence based on data stability
  const confidence = Math.max(50, Math.min(90, 85 - volatility * 2));
  
  // Market sentiment
  let sentiment: 'bullish' | 'bearish' | 'neutral' | 'volatile' = 'neutral';
  if (volatility > 8) sentiment = 'volatile';
  else if (trend === 'up' && trendStrength > 1) sentiment = 'bullish';
  else if (trend === 'down' && trendStrength < -1) sentiment = 'bearish';
  
  // Key factors
  const keyFactors: string[] = [];
  if (trendStrength > 1) keyFactors.push('Strong upward momentum');
  if (trendStrength < -1) keyFactors.push('Declining price trend');
  if (volatility > 6) keyFactors.push('High market volatility');
  if (momentum > 3) keyFactors.push('Recent price surge');
  if (momentum < -3) keyFactors.push('Recent price decline');
  if (currentPrice > avgPrice * 1.05) keyFactors.push('Price above historical average');
  if (currentPrice < avgPrice * 0.95) keyFactors.push('Price below historical average');
  
  // Recommendation
  let recommendation: 'buy' | 'sell' | 'hold' | 'wait' = 'hold';
  let recommendationReason = '';
  
  if (trend === 'up' && trendStrength > 1.5 && momentum > 2) {
    recommendation = 'hold';
    recommendationReason = `Strong upward trend (${trendStrength.toFixed(1)}%). Hold for potential gains in next 7-14 days.`;
  } else if (trend === 'down' && trendStrength < -1.5) {
    recommendation = 'sell';
    recommendationReason = `Declining trend detected. Consider selling to minimize losses.`;
  } else if (currentPrice > avgPrice * 1.08) {
    recommendation = 'sell';
    recommendationReason = `Price ${(currentPrice / avgPrice - 1) * 100}% above average. Good selling opportunity.`;
  } else if (currentPrice < avgPrice * 0.92) {
    recommendation = 'buy';
    recommendationReason = `Price ${(1 - currentPrice / avgPrice) * 100}% below average. Potential buying opportunity.`;
  } else if (volatility > 8) {
    recommendation = 'wait';
    recommendationReason = `High market volatility (${volatility.toFixed(1)}%). Wait for stability.`;
  }
  
  // Optimal sale window
  const today = new Date();
  let optimalSaleWindowStart = today.toISOString().split('T')[0];
  let optimalSaleWindowEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  if (recommendation === 'hold') {
    optimalSaleWindowEnd = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  } else if (recommendation === 'sell') {
    optimalSaleWindowEnd = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  }
  
  return {
    cropName,
    district,
    prediction: {
      minPrice: Math.round(predictedMinPrice),
      maxPrice: Math.round(predictedMaxPrice),
      avgPrice: Math.round(predictedAvgPrice),
      confidence: Math.round(confidence),
      recommendation,
      recommendationReason,
      optimalSaleWindowStart,
      optimalSaleWindowEnd
    },
    marketFactors: {
      sentiment,
      keyFactors
    }
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('DATA_GOV_IN_API_KEY');
    if (!apiKey) {
      console.error('DATA_GOV_IN_API_KEY not configured');
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'API key not configured',
          source: 'config'
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { action, commodity, state, limit = 500 } = await req.json();
    
    // Resource ID for Current Daily Price of Various Commodities
    const resourceId = '9ef84268-d588-465a-a308-a864a43d0070';
    const baseUrl = 'https://api.data.gov.in/resource';
    
    // Build URL with filters
    let url = `${baseUrl}/${resourceId}?api-key=${apiKey}&format=json&limit=${limit}`;
    
    if (commodity) {
      url += `&filters[commodity]=${encodeURIComponent(commodity)}`;
    }
    if (state) {
      url += `&filters[state]=${encodeURIComponent(state)}`;
    }

    console.log('Fetching from data.gov.in API...');
    
    // Retry logic for network issues
    let response: Response | null = null;
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        response = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'KrishiConnect/1.0',
          },
        });
        break; // Success, exit retry loop
      } catch (fetchError) {
        lastError = fetchError instanceof Error ? fetchError : new Error(String(fetchError));
        console.log(`Attempt ${attempt} failed: ${lastError.message}`);
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
        }
      }
    }
    
    if (!response) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Network error after 3 attempts: ${lastError?.message}`,
          source: 'network'
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('data.gov.in API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `API request failed: ${response.status}`,
          details: errorText,
          source: 'api'
        }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data: DataGovResponse = await response.json();
    
    if (data.status !== 'ok' || !data.records) {
      console.error('Invalid response from data.gov.in:', data);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: data.message || 'Invalid API response',
          source: 'api'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Received ${data.records.length} records from data.gov.in`);

    // Process and normalize the data
    const processedRecords = data.records
      .map(record => {
        const commodityLower = record.commodity?.toLowerCase() || '';
        const districtLower = record.district?.toLowerCase() || '';
        
        // Find matching crop name
        let cropName = null;
        for (const [key, value] of Object.entries(cropNameMapping)) {
          if (commodityLower.includes(key)) {
            cropName = value;
            break;
          }
        }
        
        // Find matching district
        let district = null;
        for (const [key, value] of Object.entries(districtMapping)) {
          if (districtLower.includes(key)) {
            district = value;
            break;
          }
        }
        
        if (!cropName || !district) return null;
        
        const modalPrice = parseFloat(record.modal_price) || 0;
        if (modalPrice <= 0) return null;
        
        return {
          crop_name: cropName,
          market_name: record.market || 'Main Mandi',
          district: district,
          price: modalPrice,
          min_price: parseFloat(record.min_price) || modalPrice,
          max_price: parseFloat(record.max_price) || modalPrice,
          arrival_date: record.arrival_date,
          variety: record.variety,
          unit: 'quintal',
          source: 'data.gov.in'
        };
      })
      .filter((record): record is NonNullable<typeof record> => record !== null);

    console.log(`Processed ${processedRecords.length} matching records`);

    // If action is 'sync', also update the database and generate predictions
    if (action === 'sync') {
      const supabaseUrl = Deno.env.get('SUPABASE_URL');
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      
      if (supabaseUrl && supabaseKey) {
        const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
        const supabase = createClient(supabaseUrl, supabaseKey);
        
        const now = new Date().toISOString();
        const priceRecords = processedRecords.map(record => ({
          crop_name: record.crop_name,
          market_name: record.market_name,
          district: record.district,
          price: record.price,
          unit: record.unit,
          recorded_at: now,
        }));
        
        if (priceRecords.length > 0) {
          const { error: insertError } = await supabase
            .from('market_prices')
            .insert(priceRecords);
          
          if (insertError) {
            console.error('Error inserting prices:', insertError);
          } else {
            console.log(`Synced ${priceRecords.length} prices to database`);
            
            // Generate predictive analytics after syncing
            await generatePricePredictions(supabase);
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        total: data.total,
        count: processedRecords.length,
        records: processedRecords,
        source: 'data.gov.in',
        timestamp: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error fetching mandi prices:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        source: 'server'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
