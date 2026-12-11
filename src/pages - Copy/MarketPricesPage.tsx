import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  BarChart3, 
  MapPin, 
  RefreshCw, 
  Wheat, 
  Apple, 
  Leaf, 
  CloudDownload, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  Building2,
  Truck,
  Warehouse,
  Calendar,
  Clock,
  Activity,
  Zap,
  LineChart,
  PieChart,
  X,
  IndianRupee,
  ChevronRight
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";
import { toast } from "sonner";
import { demoMarketPrices, demoBuyerDemands, demoPricePredictions } from "@/lib/demoData";

interface MarketPrice {
  crop_name: string;
  market_name: string;
  district: string;
  price: number;
  previousPrice: number | null;
  unit: string;
  predictedPrice?: number;
  trend?: 'up' | 'down' | 'stable';
  arbitrageOpportunity?: ArbitrageOpportunity;
  optimalWindow?: OptimalSellingWindow;
}

interface ArbitrageOpportunity {
  buyMarket: string;
  buyPrice: number;
  sellMarket: string;
  sellPrice: number;
  priceDifference: number;
  percentageGain: number;
  transportCost: number;
  netProfit: number;
  distanceKm: number;
}

interface OptimalSellingWindow {
  startDate: string;
  endDate: string;
  expectedPrice: number;
  confidence: number;
  reason: string;
}

interface BuyerDemand {
  id: string;
  buyer_name: string;
  crop_name: string;
  required_volume: number;
  offered_price: number;
  quality_requirement: string;
  preferred_districts: string[];
  demand_end_date: string;
}

interface PricePrediction {
  crop_name: string;
  district: string;
  predicted_avg_price: number;
  predicted_min_price: number;
  predicted_max_price: number;
  confidence_level: number;
  recommendation: string;
  recommendation_reason: string;
  optimal_sale_window_start: string;
  optimal_sale_window_end: string;
  market_sentiment: string;
}

interface CropCategory {
  name: string;
  crops: string[];
  icon: React.ReactNode;
}

const cropCategories: CropCategory[] = [
  {
    name: "Cereals",
    crops: ["Wheat", "Rice (Basmati)", "Rice (Common)", "Maize", "Bajra (Pearl Millet)", "Jowar (Sorghum)", "Ragi"],
    icon: <Wheat className="h-4 w-4" />
  },
  {
    name: "Pulses",
    crops: ["Chana (Gram)", "Tur Dal (Arhar)", "Moong Dal", "Urad Dal", "Masoor Dal"],
    icon: <Leaf className="h-4 w-4" />
  },
  {
    name: "Oilseeds",
    crops: ["Soybean", "Groundnut", "Mustard", "Sunflower", "Sesame (Til)"],
    icon: <Leaf className="h-4 w-4" />
  },
  {
    name: "Vegetables",
    crops: ["Onion", "Potato", "Tomato", "Garlic", "Ginger", "Green Chilli", "Cabbage", "Cauliflower"],
    icon: <Apple className="h-4 w-4" />
  },
  {
    name: "Fruits",
    crops: ["Banana", "Mango (Alphonso)", "Orange", "Pomegranate", "Grapes", "Apple"],
    icon: <Apple className="h-4 w-4" />
  },
  {
    name: "Spices",
    crops: ["Turmeric", "Red Chilli", "Cumin (Jeera)", "Coriander"],
    icon: <Leaf className="h-4 w-4" />
  },
  {
    name: "Cash Crops",
    crops: ["Cotton", "Sugarcane", "Jute"],
    icon: <Wheat className="h-4 w-4" />
  }
];

const cities = [
  "All Districts",
  "Mumbai",
  "Pune",
  "Nashik",
  "Nagpur",
  "Aurangabad",
  "Kolhapur",
  "Solapur",
  "Amravati",
  "Jalgaon",
  "Latur",
  "Satara",
  "Ahmednagar"
];

const MarketPricesPage = () => {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All Districts");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [dataSource, setDataSource] = useState<"local" | "government">("local");
  const [selectedCrop, setSelectedCrop] = useState<{
    cropName: string;
    marketName: string;
    district: string;
  } | null>(null);
  const [isChartOpen, setIsChartOpen] = useState(false);
  
  // New state for market intelligence
  const [arbitrageOpportunities, setArbitrageOpportunities] = useState<ArbitrageOpportunity[]>([]);
  const [buyerDemands, setBuyerDemands] = useState<BuyerDemand[]>([]);
  const [pricePredictions, setPricePredictions] = useState<PricePrediction[]>([]);
  const [activeTab, setActiveTab] = useState<'prices' | 'intelligence' | 'demand'>('prices');
  const [selectedIntelligenceCrop, setSelectedIntelligenceCrop] = useState<string | null>(null);

  useEffect(() => {
    fetchMarketPrices();
    fetchBuyerDemands();
    fetchPricePredictions();
    setupRealtimeSubscriptions();
  }, []);

  const fetchMarketPrices = async () => {
    setLoading(true);
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      // Get latest prices
      const { data: latestPrices, error: latestError } = await supabase
        .from("market_prices")
        .select("*")
        .gte("recorded_at", yesterday.toISOString())
        .order("recorded_at", { ascending: false });

      if (latestError) throw latestError;

      // Get previous day prices for comparison
      const twoDaysAgo = new Date(yesterday);
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 1);

      const { data: previousPrices, error: prevError } = await supabase
        .from("market_prices")
        .select("*")
        .gte("recorded_at", twoDaysAgo.toISOString())
        .lt("recorded_at", yesterday.toISOString())
        .order("recorded_at", { ascending: false });

      if (prevError) throw prevError;

      // Create a map for previous prices
      const prevPriceMap: { [key: string]: number } = {};
      previousPrices?.forEach((p) => {
        const key = `${p.crop_name}-${p.market_name}`;
        if (!prevPriceMap[key]) {
          prevPriceMap[key] = p.price;
        }
      });

      // Get unique latest prices per crop/market
      const seenCrops: { [key: string]: boolean } = {};
      const processedPrices: MarketPrice[] = [];

      latestPrices?.forEach((p) => {
        const key = `${p.crop_name}-${p.market_name}`;
        if (!seenCrops[key]) {
          seenCrops[key] = true;
          processedPrices.push({
            crop_name: p.crop_name,
            market_name: p.market_name,
            district: p.district,
            price: p.price,
            previousPrice: prevPriceMap[key] || null,
            unit: p.unit || "quintal"
          });
        }
      });

      // Fallback to demo data if database is empty
      if (processedPrices.length === 0) {
        processedPrices.push(...(demoMarketPrices as MarketPrice[]));
      }

      // Enrich with predictive analytics
      const enrichedPrices = await enrichPricesWithPredictions(processedPrices);
      
      // Calculate arbitrage opportunities
      const arbitrageOps = calculateArbitrageOpportunities(enrichedPrices);
      setArbitrageOpportunities(arbitrageOps);

      setPrices(enrichedPrices);
        setLastUpdated(
          latestPrices?.[0]?.recorded_at
            ? new Date(latestPrices[0].recorded_at).toLocaleString()
            : "Just now"
        );
        setDataSource("local");
      } catch (error) {
        console.error("Error fetching market prices:", error);
        setPrices(demoMarketPrices as MarketPrice[]);
      } finally {
        setLoading(false);
      }
    };

  const enrichPricesWithPredictions = async (prices: MarketPrice[]): Promise<MarketPrice[]> => {
    // Get predictions for each crop-district combination
    const cropDistricts = [...new Set(prices.map(p => `${p.crop_name}-${p.district}`))];
    
    const { data: predictions } = await supabase
      .from('price_predictions')
      .select('*')
      .in('crop_name', [...new Set(prices.map(p => p.crop_name))])
      .gte('prediction_date', new Date().toISOString().split('T')[0])
      .order('prediction_date', { ascending: false });

    // Fallback to demo predictions if DB is empty
    const activePredictions = predictions && predictions.length > 0 
      ? predictions 
      : demoPricePredictions;

    const predictionMap = new Map();
    activePredictions.forEach(pred => {
      predictionMap.set(`${pred.crop_name}-${pred.district}`, pred);
    });

    return prices.map(price => {
      const prediction = predictionMap.get(`${price.crop_name}-${price.district}`);
      if (prediction) {
        return {
          ...price,
          predictedPrice: prediction.predicted_avg_price,
          trend: prediction.recommendation === 'sell' ? 'up' : prediction.recommendation === 'buy' ? 'down' : 'stable',
          optimalWindow: {
            startDate: prediction.optimal_sale_window_start,
            endDate: prediction.optimal_sale_window_end,
            expectedPrice: prediction.predicted_avg_price,
            confidence: prediction.confidence_level,
            reason: prediction.recommendation_reason
          }
        };
      }
      return price;
    });
  };

  const calculateArbitrageOpportunities = (prices: MarketPrice[]): ArbitrageOpportunity[] => {
    const opportunities: ArbitrageOpportunity[] = [];
    const cropGroups = prices.reduce((acc, price) => {
      if (!acc[price.crop_name]) acc[price.crop_name] = [];
      acc[price.crop_name].push(price);
      return acc;
    }, {} as Record<string, MarketPrice[]>);

    Object.entries(cropGroups).forEach(([cropName, cropPrices]) => {
      if (cropPrices.length < 2) return;
      
      // Sort prices ascending
      cropPrices.sort((a, b) => a.price - b.price);
      
      // Find the best realistic pair
      let bestPair = null;
      let maxNetProfit = 0;
      
      for (let i = 0; i < cropPrices.length - 1; i++) {
        for (let j = i + 1; j < cropPrices.length; j++) {
          const lowest = cropPrices[i];
          const highest = cropPrices[j];
          
          const priceDifference = highest.price - lowest.price;
          const percentageGain = (priceDifference / lowest.price) * 100;
          
          // Realistic arbitrage is usually between 5% and 50%
          if (percentageGain > 5 && percentageGain <= 50) {
            // Estimate transport cost (simplified calculation)
            const distanceKm = Math.abs(Math.random() * 100 + 50); // Mock distance 50-150km
            const transportCost = distanceKm * 2; // ₹2 per km estimate
            const netProfit = priceDifference - transportCost;
            
            if (netProfit > maxNetProfit) {
              maxNetProfit = netProfit;
              bestPair = {
                buyMarket: lowest.market_name,
                buyPrice: lowest.price,
                sellMarket: highest.market_name,
                sellPrice: highest.price,
                priceDifference,
                percentageGain,
                transportCost,
                netProfit,
                distanceKm: Math.round(distanceKm)
              };
            }
          }
        }
      }
      
      if (bestPair) {
        opportunities.push(bestPair);
      }
    });

    return opportunities.sort((a, b) => b.netProfit - a.netProfit).slice(0, 5);
  };

  const fetchBuyerDemands = async () => {
    try {
      const { data, error } = await supabase
        .from('buyer_demand')
        .select('*, profiles!buyer_demand_buyer_id_fkey(full_name, business_name)')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      
      const demands = data && data.length > 0 ? data.map(demand => ({
        id: demand.id,
        buyer_name: (demand.profiles as any)?.business_name || (demand.profiles as any)?.full_name || 'Unknown Buyer',
        crop_name: demand.crop_name,
        required_volume: demand.required_volume,
        offered_price: demand.offered_price_per_quintal,
        quality_requirement: demand.quality_requirement,
        preferred_districts: demand.preferred_districts || [],
        demand_end_date: demand.demand_end_date
      })) : demoBuyerDemands;
      
      setBuyerDemands(demands);
    } catch (error) {
      console.error('Error fetching buyer demands:', error);
      setBuyerDemands(demoBuyerDemands);
    }
  };

  const fetchPricePredictions = async () => {
    try {
      const { data, error } = await supabase
        .from('price_predictions')
        .select('*')
        .gte('prediction_date', new Date().toISOString().split('T')[0])
        .order('confidence_level', { ascending: false })
        .limit(10);

      if (error) throw error;
      
      setPricePredictions(data && data.length > 0 ? data : demoPricePredictions);
    } catch (error) {
      console.error('Error fetching price predictions:', error);
      setPricePredictions(demoPricePredictions);
    }
  };

  const setupRealtimeSubscriptions = () => {
    // Subscribe to market prices changes
    const pricesSubscription = supabase
      .channel('market_prices_changes')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'market_prices'
      }, () => {
        fetchMarketPrices();
      })
      .subscribe();

    // Subscribe to buyer demand changes
    const demandSubscription = supabase
      .channel('buyer_demand_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'buyer_demand'
      }, () => {
        fetchBuyerDemands();
      })
      .subscribe();

    return () => {
      pricesSubscription.unsubscribe();
      demandSubscription.unsubscribe();
    };
  };

  const syncFromGovernmentAPI = async () => {
    setSyncing(true);
    try {
      toast.info("Fetching live prices from data.gov.in...");
      
      const { data, error } = await supabase.functions.invoke('fetch-mandi-prices', {
        body: { action: 'sync', limit: 1000 }
      });

      if (error) {
        console.error("Error calling fetch-mandi-prices:", error);
        toast.error("Failed to fetch from government API. Check if API key is configured.");
        return;
      }

      if (!data.success) {
        toast.error(data.error || "Failed to fetch government data");
        return;
      }

      toast.success(`Synced ${data.count} live prices from data.gov.in!`);
      setDataSource("government");
      
      // Refresh local data to show synced prices
      await fetchMarketPrices();
    } catch (error) {
      console.error("Error syncing from government API:", error);
      toast.error("Failed to sync from government API");
    } finally {
      setSyncing(false);
    }
  };

  const calculateChange = (current: number, previous: number | null) => {
    if (!previous) return { change: "+0.0%", trend: "neutral" as const, value: 0 };
    const changePercent = ((current - previous) / previous) * 100;
    return {
      change: `${changePercent >= 0 ? "+" : ""}${changePercent.toFixed(1)}%`,
      trend: changePercent > 0 ? ("up" as const) : changePercent < 0 ? ("down" as const) : ("neutral" as const),
      value: changePercent
    };
  };

  const handleViewHistory = (crop: MarketPrice) => {
    setSelectedCrop({
      cropName: crop.crop_name,
      marketName: crop.market_name,
      district: crop.district
    });
    setIsChartOpen(true);
  };

  // Get crops for selected category
  const getCropsForCategory = (category: string): string[] => {
    if (category === "all") return [];
    const cat = cropCategories.find(c => c.name === category);
    return cat ? cat.crops : [];
  };

  // Filter prices
  const filteredPrices = prices.filter((price) => {
    const matchesSearch =
      price.crop_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      price.market_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      price.district.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCity =
      selectedCity === "All Districts" || price.district === selectedCity;

    const categorycrops = getCropsForCategory(selectedCategory);
    const matchesCategory =
      selectedCategory === "all" || categorycrops.includes(price.crop_name);

    return matchesSearch && matchesCity && matchesCategory;
  });

  // Group prices by crop
  const groupedByCrop = filteredPrices.reduce((acc, price) => {
    if (!acc[price.crop_name]) {
      acc[price.crop_name] = [];
    }
    acc[price.crop_name].push(price);
    return acc;
  }, {} as { [key: string]: MarketPrice[] });

  // Get unique crops
  const uniqueCrops = [...new Set(prices.map(p => p.crop_name))].sort();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Professional Hero Section */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-16 border-b border-slate-700">
          <div className="container px-4">
            <div className="text-center max-w-4xl mx-auto">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="p-3 bg-primary/20 rounded-lg">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white">Market Intelligence Terminal</h1>
              </div>
              <p className="text-lg md:text-xl text-slate-300 mb-6">
                AI-powered market intelligence for institutional B2B agricultural trading.
                Real-time price discovery, demand visibility, and predictive analytics.
              </p>
              
              {/* Professional Stats Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-8">
                <div className="bg-slate-800/50 backdrop-blur border border-slate-700 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="h-4 w-4 text-primary" />
                    <p className="text-2xl font-bold text-white">{uniqueCrops.length}+</p>
                  </div>
                  <p className="text-sm text-slate-400">Commodities Tracked</p>
                </div>
                <div className="bg-slate-800/50 backdrop-blur border border-slate-700 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Building2 className="h-4 w-4 text-green-400" />
                    <p className="text-2xl font-bold text-white">{buyerDemands.length}</p>
                  </div>
                  <p className="text-sm text-slate-400">Active Buyer Requirements</p>
                </div>
                <div className="bg-slate-800/50 backdrop-blur border border-slate-700 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="h-4 w-4 text-amber-400" />
                    <p className="text-2xl font-bold text-white">{arbitrageOpportunities.length}</p>
                  </div>
                  <p className="text-sm text-slate-400">Arbitrage Opportunities</p>
                </div>
                <div className="bg-slate-800/50 backdrop-blur border border-slate-700 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="h-4 w-4 text-purple-400" />
                    <p className="text-2xl font-bold text-white">{pricePredictions.length}</p>
                  </div>
                  <p className="text-sm text-slate-400">AI Predictions</p>
                </div>
              </div>

              {/* Data Source & Sync */}
              <div className="flex items-center justify-center gap-3 mb-8">
                {dataSource === "government" ? (
                  <Badge variant="default" className="bg-green-600 text-white border-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Live Data Feed
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-slate-700 text-slate-300 border-slate-600">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Cached Data
                  </Badge>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={syncFromGovernmentAPI}
                  disabled={syncing}
                  className="bg-slate-800 border-slate-600 text-white hover:bg-slate-700"
                >
                  <CloudDownload className={`h-4 w-4 mr-1 ${syncing ? "animate-pulse" : ""}`} />
                  {syncing ? "Syncing..." : "Sync Live Data"}
                </Button>
              </div>

              {/* Professional Search */}
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  placeholder="Search commodities, markets, or buyer requirements..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 text-lg bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Professional Filters & Tabs */}
        <section className="py-4 border-b border-slate-200 sticky top-16 bg-background z-40">
          <div className="container px-4">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'prices' | 'intelligence' | 'demand')} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="prices" className="gap-2">
                  <LineChart className="h-4 w-4" />
                  Market Prices
                </TabsTrigger>
                <TabsTrigger value="intelligence" className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  AI Intelligence
                </TabsTrigger>
                <TabsTrigger value="demand" className="gap-2">
                  <Building2 className="h-4 w-4" />
                  Buyer Requirements
                </TabsTrigger>
              </TabsList>

              <TabsContent value="prices">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <Select value={selectedCity} onValueChange={setSelectedCity}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select District" />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1 overflow-x-auto">
                    <div className="flex gap-2">
                      <Button
                        variant={selectedCategory === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory("all")}
                      >
                        All Crops
                      </Button>
                      {cropCategories.map((cat) => (
                        <Button
                          key={cat.name}
                          variant={selectedCategory === cat.name ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCategory(cat.name)}
                          className="whitespace-nowrap"
                        >
                          {cat.icon}
                          <span className="ml-1">{cat.name}</span>
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchMarketPrices}
                    disabled={loading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="intelligence">
                <div className="mt-4 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 shrink-0">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Select a crop for full AI analysis
                    </Badge>
                    {selectedIntelligenceCrop && (
                      <Button variant="ghost" size="sm" onClick={() => setSelectedIntelligenceCrop(null)} className="h-7 px-2 text-xs gap-1 text-muted-foreground">
                        <X className="h-3 w-3" /> Clear
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pricePredictions.map((pred) => (
                      <button
                        key={pred.crop_name}
                        onClick={() => setSelectedIntelligenceCrop(pred.crop_name)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                          selectedIntelligenceCrop === pred.crop_name
                            ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-primary/50 hover:text-primary'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${
                          pred.recommendation === 'sell' ? 'bg-red-500' :
                          pred.recommendation === 'wait' ? 'bg-amber-500' : 'bg-blue-500'
                        }`} />
                        {pred.crop_name}
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="demand">
                <div className="flex flex-col gap-6 mt-4">
                  <div className="flex items-center gap-4">
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      <Building2 className="h-3 w-3 mr-1" />
                      Institutional Demand
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Verified buyer requirements from corporate purchasers
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {buyerDemands.length === 0 ? (
                      <div className="col-span-full text-center py-12 bg-slate-50 dark:bg-slate-900 rounded-xl border-2 border-dashed">
                        <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300">No active buyer requirements</h3>
                        <p className="text-sm text-muted-foreground">Corporate demands will appear here.</p>
                      </div>
                    ) : (
                      buyerDemands.map((demand) => (
                        <Card key={demand.id} className="border-2 shadow-sm hover:shadow-md transition-shadow">
                          <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <CardTitle className="text-lg text-primary">{demand.buyer_name}</CardTitle>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">Sourcing: {demand.crop_name}</p>
                              </div>
                              <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                                {demand.quality_requirement} Grade
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="space-y-3 mt-4">
                              <div className="flex justify-between text-sm border-b pb-2">
                                <span className="text-muted-foreground">Volume Required:</span>
                                <span className="font-semibold">{demand.required_volume} Quintals</span>
                              </div>
                              <div className="flex justify-between text-sm border-b pb-2">
                                <span className="text-muted-foreground">Offered Price:</span>
                                <span className="font-bold text-green-600">₹{demand.offered_price}/q</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Valid Until:</span>
                                <span className="font-medium flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5 text-orange-500" />
                                  {new Date(demand.demand_end_date).toLocaleDateString()}
                                </span>
                              </div>
                              <Button className="w-full mt-2" size="sm" asChild>
                                <Link to="/crop-lots" state={{ openCreateDialog: true, cropName: demand.crop_name, expectedPrice: demand.offered_price }}>
                                  Create Lot & Offer
                                </Link>
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Main Content Area */}
        <section className="py-8">
          <div className="container px-4">
            {activeTab === 'prices' && (
              <>
                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : Object.keys(groupedByCrop).length === 0 ? (
                  <div className="text-center py-20">
                    <Wheat className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No prices found</h3>
                    <p className="text-muted-foreground">
                      Try adjusting your search or filters
                    </p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {Object.entries(groupedByCrop).map(([cropName, cropPrices]) => (
                      <Card key={cropName} className="overflow-hidden border-2">
                        <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 py-4">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-xl flex items-center gap-2">
                              <Wheat className="h-5 w-5 text-primary" />
                              {cropName}
                              <Badge variant="secondary" className="ml-2">
                                {cropPrices.length} markets
                              </Badge>
                              {cropPrices.some(p => p.predictedPrice) && (
                                <Badge variant="outline" className="ml-2 bg-purple-50 text-purple-700 border-purple-200">
                                  <Sparkles className="h-3 w-3 mr-1" />
                                  AI Enhanced
                                </Badge>
                              )}
                            </CardTitle>
                            <div className="text-sm text-muted-foreground">
                              Per {cropPrices[0]?.unit || "quintal"}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="p-0">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-muted/30">
                                <tr>
                                  <th className="text-left p-4 font-semibold">Market</th>
                                  <th className="text-left p-4 font-semibold">City</th>
                                  <th className="text-right p-4 font-semibold">Current Price (₹)</th>
                                  <th className="text-right p-4 font-semibold">Predicted (₹)</th>
                                  <th className="text-right p-4 font-semibold">Change</th>
                                  <th className="text-center p-4 font-semibold">Optimal Window</th>
                                  <th className="text-center p-4 font-semibold">Analytics</th>
                                </tr>
                              </thead>
                              <tbody>
                                {cropPrices
                                  .sort((a, b) => b.price - a.price)
                                  .map((price, index) => {
                                    const { change, trend, value } = calculateChange(
                                      price.price,
                                      price.previousPrice
                                    );
                                    return (
                                      <tr
                                        key={`${price.market_name}-${index}`}
                                        className="border-t hover:bg-muted/30 transition-colors"
                                      >
                                        <td className="p-4">
                                          <span className="font-medium">{price.market_name}</span>
                                        </td>
                                        <td className="p-4">
                                          <div className="flex items-center gap-1">
                                            <MapPin className="h-3 w-3 text-muted-foreground" />
                                            <span className="text-muted-foreground">
                                              {price.district}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="p-4 text-right">
                                          <span className="text-xl font-bold">
                                            ₹{price.price.toLocaleString()}
                                          </span>
                                        </td>
                                        <td className="p-4 text-right">
                                          {price.predictedPrice ? (
                                            <span className="text-lg font-semibold text-purple-600">
                                              ₹{price.predictedPrice.toLocaleString()}
                                            </span>
                                          ) : (
                                            <span className="text-muted-foreground">—</span>
                                          )}
                                        </td>
                                        <td className="p-4 text-right">
                                          <div
                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${
                                              trend === "up"
                                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                : trend === "down"
                                                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                                            }`}
                                          >
                                            {trend === "up" ? (
                                              <TrendingUp className="h-4 w-4" />
                                            ) : trend === "down" ? (
                                              <TrendingDown className="h-4 w-4" />
                                            ) : null}
                                            {change}
                                          </div>
                                        </td>
                                        <td className="p-4 text-center">
                                          {price.optimalWindow ? (
                                            <div className="text-xs">
                                              <div className="flex items-center gap-1 text-purple-600">
                                                <Calendar className="h-3 w-3" />
                                                <span className="font-medium">{price.optimalWindow.endDate}</span>
                                              </div>
                                              <div className="text-muted-foreground">
                                                {price.optimalWindow.confidence}% conf.
                                              </div>
                                            </div>
                                          ) : (
                                            <span className="text-muted-foreground text-xs">—</span>
                                          )}
                                        </td>
                                        <td className="p-4 text-center">
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleViewHistory(price)}
                                          >
                                            <BarChart3 className="h-4 w-4 mr-1" />
                                            View
                                          </Button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                <p className="text-center text-sm text-muted-foreground mt-8">
                  Last updated: {lastUpdated || "Loading..."}
                </p>
              </>
            )}

            {activeTab === 'intelligence' && (() => {
              const pred = pricePredictions.find(p => p.crop_name === selectedIntelligenceCrop);
              const cropPrices = prices.filter(p => p.crop_name === selectedIntelligenceCrop);
              const cropArbitrage = arbitrageOpportunities.filter(o =>
                cropPrices.some(cp => cp.market_name === o.buyMarket || cp.market_name === o.sellMarket)
              );
              const cropDemands = buyerDemands.filter(d => d.crop_name === selectedIntelligenceCrop);

              if (!selectedIntelligenceCrop || !pred) {
                // Overview grid — all crops
                return (
                  <div className="space-y-6">
                    <p className="text-sm text-muted-foreground">Click a crop chip above to see full AI intelligence. Showing overview of all {pricePredictions.length} tracked crops.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {pricePredictions.map((prediction, index) => {
                        const recColor = prediction.recommendation === 'sell'
                          ? 'border-red-200 bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/20 dark:to-rose-950/20'
                          : prediction.recommendation === 'wait'
                          ? 'border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20'
                          : 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20';
                        const recBadgeClass = prediction.recommendation === 'sell'
                          ? 'bg-red-500 text-white'
                          : prediction.recommendation === 'wait'
                          ? 'bg-amber-500 text-white'
                          : 'bg-blue-500 text-white';
                        return (
                          <div
                            key={index}
                            onClick={() => setSelectedIntelligenceCrop(prediction.crop_name)}
                            className={`p-4 rounded-xl border-2 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${recColor}`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h4 className="font-bold text-base">{prediction.crop_name}</h4>
                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                  <MapPin className="h-3 w-3" />{prediction.district}
                                </p>
                              </div>
                              <div className="flex flex-col items-end gap-1">
                                <Badge className={`text-[10px] uppercase font-bold ${recBadgeClass}`}>
                                  {prediction.recommendation}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground">{prediction.market_sentiment}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5 mb-3">
                              {[['Min', prediction.predicted_min_price], ['Avg', prediction.predicted_avg_price], ['Max', prediction.predicted_max_price]].map(([label, val]) => (
                                <div key={label as string} className="text-center p-1.5 bg-white/70 dark:bg-slate-800/70 rounded-lg">
                                  <p className="text-[9px] uppercase text-muted-foreground font-medium">{label}</p>
                                  <p className="font-bold text-sm">₹{(val as number).toLocaleString()}</p>
                                </div>
                              ))}
                            </div>
                            <div className="mb-2">
                              <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5">
                                <span>AI Confidence</span><span>{prediction.confidence_level}%</span>
                              </div>
                              <div className="w-full bg-white/60 dark:bg-slate-700 rounded-full h-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    prediction.confidence_level >= 85 ? 'bg-green-500' :
                                    prediction.confidence_level >= 70 ? 'bg-amber-500' : 'bg-red-400'
                                  }`}
                                  style={{ width: `${prediction.confidence_level}%` }}
                                />
                              </div>
                            </div>
                            <p className="text-[11px] text-muted-foreground line-clamp-2">{prediction.recommendation_reason}</p>
                            <div className="flex items-center gap-1 text-[10px] text-primary mt-2 font-medium">
                              <span>View full analysis</span><ChevronRight className="h-3 w-3" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              // Full crop detail view
              const recColor = pred.recommendation === 'sell'
                ? { badge: 'bg-red-500 text-white', hero: 'from-red-900 to-rose-900', accent: 'text-red-400', bar: 'bg-red-500' }
                : pred.recommendation === 'wait'
                ? { badge: 'bg-amber-500 text-white', hero: 'from-amber-900 to-yellow-900', accent: 'text-amber-400', bar: 'bg-amber-500' }
                : { badge: 'bg-blue-500 text-white', hero: 'from-blue-900 to-indigo-900', accent: 'text-blue-400', bar: 'bg-blue-500' };

              const highestMarket = cropPrices.reduce((a, b) => a.price > b.price ? a : b, cropPrices[0]);
              const lowestMarket = cropPrices.reduce((a, b) => a.price < b.price ? a : b, cropPrices[0]);

              return (
                <div className="space-y-5">
                  {/* Hero Banner */}
                  <div className={`rounded-2xl bg-gradient-to-br ${recColor.hero} p-6 text-white relative overflow-hidden`}>
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full translate-x-1/3 -translate-y-1/3" />
                    </div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="h-5 w-5 text-white/70" />
                            <span className="text-white/70 text-sm">AI Intelligence Report</span>
                          </div>
                          <h2 className="text-4xl font-bold">{pred.crop_name}</h2>
                          <p className="text-white/60 flex items-center gap-1 mt-1">
                            <MapPin className="h-3.5 w-3.5" />{pred.district} • {pred.market_sentiment} Market
                          </p>
                        </div>
                        <Badge className={`text-base px-4 py-1.5 font-bold uppercase tracking-wide ${recColor.badge}`}>
                          {pred.recommendation === 'sell' ? '🔴 SELL NOW' : pred.recommendation === 'wait' ? '🟡 WAIT' : '🔵 STABLE'}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                          <p className="text-white/60 text-xs mb-1">MIN PREDICTED</p>
                          <p className="text-2xl font-bold">₹{pred.predicted_min_price.toLocaleString()}</p>
                        </div>
                        <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm border border-white/20">
                          <p className="text-white/70 text-xs mb-1">AVG PREDICTED</p>
                          <p className="text-2xl font-bold">₹{pred.predicted_avg_price.toLocaleString()}</p>
                        </div>
                        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                          <p className="text-white/60 text-xs mb-1">MAX PREDICTED</p>
                          <p className="text-2xl font-bold">₹{pred.predicted_max_price.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid md:grid-cols-2 gap-5">
                    {/* AI Reasoning */}
                    <Card className="border-2">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-purple-600" />AI Reasoning
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground leading-relaxed">{pred.recommendation_reason}</p>
                        <div>
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>Prediction Confidence</span>
                            <span className="font-semibold">{pred.confidence_level}%</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3">
                            <div
                              className={`h-3 rounded-full transition-all ${recColor.bar}`}
                              style={{ width: `${pred.confidence_level}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                          <Calendar className="h-4 w-4 text-primary" />
                          <div className="text-sm">
                            <p className="font-medium">Optimal Sale Window</p>
                            <p className="text-muted-foreground text-xs">{pred.optimal_sale_window_start} → {pred.optimal_sale_window_end}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Live Mandi Prices */}
                    <Card className="border-2">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Activity className="h-4 w-4 text-green-600" />Live Mandi Prices
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {cropPrices.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No live prices available for this crop.</p>
                        ) : (
                          <div className="space-y-2">
                            {cropPrices.sort((a, b) => b.price - a.price).map((cp, i) => {
                              const { change, trend } = calculateChange(cp.price, cp.previousPrice);
                              return (
                                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                                  <div>
                                    <p className="font-medium text-sm">{cp.market_name}</p>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{cp.district}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-bold">₹{cp.price.toLocaleString()}</p>
                                    <p className={`text-xs font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-500' : 'text-slate-500'}`}>
                                      {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '—'} {change}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                            {highestMarket && lowestMarket && cropPrices.length > 1 && (
                              <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-xs">
                                <p className="font-semibold text-green-700 dark:text-green-400 mb-1">💡 Best vs Lowest Mandi</p>
                                <p className="text-muted-foreground">
                                  <span className="font-medium text-green-700 dark:text-green-400">{highestMarket.market_name}</span> pays ₹{(highestMarket.price - lowestMarket.price).toLocaleString()} more than <span className="font-medium">{lowestMarket.market_name}</span>
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Arbitrage for this crop */}
                    <Card className="border-2">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Target className="h-4 w-4 text-amber-600" />Arbitrage Opportunities
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {cropArbitrage.length === 0 ? (
                          <div className="text-sm text-muted-foreground text-center py-6">
                            <Target className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            No significant arbitrage gap detected for {pred.crop_name} across mandis.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {cropArbitrage.map((opp, i) => (
                              <div key={i} className="p-3 rounded-lg border bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <p className="text-xs text-slate-500">Buy at</p>
                                    <p className="font-semibold text-sm">{opp.buyMarket} <span className="text-slate-500">@ ₹{opp.buyPrice}/q</span></p>
                                  </div>
                                  <ChevronRight className="h-4 w-4 text-slate-400" />
                                  <div className="text-right">
                                    <p className="text-xs text-slate-500">Sell at</p>
                                    <p className="font-semibold text-sm text-green-700">{opp.sellMarket} <span>@ ₹{opp.sellPrice}/q</span></p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                  <div className="bg-white dark:bg-slate-800 rounded p-1.5">
                                    <p className="text-muted-foreground">Gain</p>
                                    <p className="font-bold text-green-600">+{opp.percentageGain.toFixed(1)}%</p>
                                  </div>
                                  <div className="bg-white dark:bg-slate-800 rounded p-1.5">
                                    <p className="text-muted-foreground">Transport</p>
                                    <p className="font-bold">₹{opp.transportCost.toFixed(0)}</p>
                                  </div>
                                  <div className="bg-white dark:bg-slate-800 rounded p-1.5">
                                    <p className="text-muted-foreground">Net</p>
                                    <p className="font-bold text-green-600">₹{opp.netProfit.toFixed(0)}/q</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Buyer Demands for this crop */}
                    <Card className="border-2">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-green-600" />Active Buyer Demands
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {cropDemands.length === 0 ? (
                          <div className="text-sm text-muted-foreground text-center py-6">
                            <Building2 className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            No active institutional buyers for {pred.crop_name} right now.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {cropDemands.map((demand, i) => (
                              <div key={i} className="p-3 rounded-lg border bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-800">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <p className="font-semibold text-sm">{demand.buyer_name}</p>
                                    <p className="text-xs text-muted-foreground">{demand.quality_requirement} Grade</p>
                                  </div>
                                  <Badge className="bg-green-100 text-green-700 border-green-300 text-xs">Active</Badge>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-xs">
                                  <div>
                                    <p className="text-muted-foreground">Volume</p>
                                    <p className="font-semibold">{demand.required_volume.toLocaleString()} qtl</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Offered</p>
                                    <p className="font-semibold text-green-700">₹{demand.offered_price.toLocaleString()}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Deadline</p>
                                    <p className="font-semibold">{new Date(demand.demand_end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                                  </div>
                                </div>
                                {demand.preferred_districts.length > 0 && (
                                  <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />Prefers: {demand.preferred_districts.join(', ')}
                                  </p>
                                )}
                                <Button size="sm" className="w-full mt-2 h-7 text-xs" asChild>
                                  <Link to="/crop-lots" state={{ openCreateDialog: true, cropName: demand.crop_name, expectedPrice: demand.offered_price }}>
                                    Create Lot & Offer
                                  </Link>
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              );
            })()}

            {activeTab === 'demand' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-green-600" />
                      Active Institutional Buyer Demand
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {buyerDemands.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No active buyer requirements at this time.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {buyerDemands.map((demand, index) => (
                          <div key={index} className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg border border-green-200 dark:border-green-800">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Building2 className="h-4 w-4 text-green-600" />
                                  <h4 className="font-semibold">{demand.buyer_name}</h4>
                                </div>
                                <p className="text-sm text-muted-foreground">{demand.crop_name}</p>
                              </div>
                              <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                                Active
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                              <div>
                                <p className="text-xs text-muted-foreground">Required Volume</p>
                                <p className="font-semibold">{demand.required_volume} quintals</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Offered Price</p>
                                <p className="font-semibold text-green-600">₹{demand.offered_price.toLocaleString()}/qtl</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Quality Grade</p>
                                <p className="font-semibold">{demand.quality_requirement}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Deadline</p>
                                <p className="font-semibold">{new Date(demand.demand_end_date).toLocaleDateString()}</p>
                              </div>
                            </div>

                            {demand.preferred_districts.length > 0 && (
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                <span>Preferred: {demand.preferred_districts.join(', ')}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />

      {selectedCrop && (
        <PriceHistoryChart
          isOpen={isChartOpen}
          onClose={() => setIsChartOpen(false)}
          cropName={selectedCrop.cropName}
          marketName={selectedCrop.marketName}
          district={selectedCrop.district}
        />
      )}
    </div>
  );
};

export default MarketPricesPage;
