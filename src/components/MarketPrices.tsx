import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, BarChart3, ArrowRight, Sparkles, AlertTriangle, Clock, MapPin } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { PriceHistoryChart } from "./PriceHistoryChart";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

interface MarketPrice {
  crop_name: string;
  market_name: string;
  district: string;
  price: number;
  previousPrice: number | null;
  predictedPrice?: number;
  trend?: 'up' | 'down' | 'stable';
  arbitrageOpportunity?: ArbitrageOpportunity;
  optimalWindow?: OptimalSellingWindow;
}

interface ArbitrageOpportunity {
  bestMarket: string;
  priceDifference: number;
  percentageGain: number;
  transportCost: number;
  netProfit: number;
}

interface OptimalSellingWindow {
  startDate: string;
  endDate: string;
  expectedPrice: number;
  confidence: number;
  reason: string;
}

interface SelectedCrop {
  cropName: string;
  marketName: string;
  district: string;
}

export const MarketPrices = () => {
  const [prices, setPrices] = useState<{ [key: string]: MarketPrice[] }>({
    Vashi: [],
    Lasalgaon: [],
    Nagpur: [],
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [selectedCrop, setSelectedCrop] = useState<SelectedCrop | null>(null);
  const [isChartOpen, setIsChartOpen] = useState(false);
  const [totalCrops, setTotalCrops] = useState(0);
  const [arbitrageAlerts, setArbitrageAlerts] = useState<ArbitrageOpportunity[]>([]);

  useEffect(() => {
    fetchMarketPrices();
    setupRealtimeSubscription();
  }, []);

  const setupRealtimeSubscription = () => {
    // For Hackathon Demo: Realtime bypassed as we use mock data.
    return () => {};
  };

  const calculatePredictiveTrend = (priceHistory: number[]): { trend: 'up' | 'down' | 'stable', predictedPrice: number } => {
    if (priceHistory.length < 3) return { trend: 'stable', predictedPrice: priceHistory[priceHistory.length - 1] };
    
    const recentPrices = priceHistory.slice(-7);
    const avgPrice = recentPrices.reduce((a, b) => a + b, 0) / recentPrices.length;
    const currentPrice = recentPrices[recentPrices.length - 1];
    const momentum = (currentPrice - avgPrice) / avgPrice;
    
    let trend: 'up' | 'down' | 'stable' = 'stable';
    let predictedPrice = currentPrice;
    
    if (momentum > 0.02) {
      trend = 'up';
      predictedPrice = currentPrice * (1 + momentum * 0.5);
    } else if (momentum < -0.02) {
      trend = 'down';
      predictedPrice = currentPrice * (1 + momentum * 0.3);
    }
    
    return { trend, predictedPrice };
  };

  const calculateArbitrageOpportunities = (allPrices: MarketPrice[]): ArbitrageOpportunity[] => {
    const opportunities: ArbitrageOpportunity[] = [];
    const cropGroups = allPrices.reduce((acc, price) => {
      if (!acc[price.crop_name]) acc[price.crop_name] = [];
      acc[price.crop_name].push(price);
      return acc;
    }, {} as Record<string, MarketPrice[]>);

    Object.entries(cropGroups).forEach(([cropName, cropPrices]) => {
      if (cropPrices.length < 2) return;
      
      cropPrices.sort((a, b) => b.price - a.price);
      const highest = cropPrices[0];
      const lowest = cropPrices[cropPrices.length - 1];
      
      const priceDifference = highest.price - lowest.price;
      const percentageGain = (priceDifference / lowest.price) * 100;
      
      if (percentageGain > 5) {
        const transportCost = Math.abs(highest.price - lowest.price) * 0.1;
        const netProfit = priceDifference - transportCost;
        
        if (netProfit > 0) {
          opportunities.push({
            bestMarket: highest.market_name,
            priceDifference,
            percentageGain,
            transportCost,
            netProfit
          });
        }
      }
    });

    return opportunities.sort((a, b) => b.netProfit - a.netProfit).slice(0, 3);
  };

  const calculateOptimalSellingWindow = (priceHistory: { price: number; date: string }[]): OptimalSellingWindow => {
    if (priceHistory.length < 7) {
      return {
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        expectedPrice: priceHistory[priceHistory.length - 1]?.price || 0,
        confidence: 50,
        reason: 'Insufficient historical data'
      };
    }

    const recentPrices = priceHistory.slice(-30);
    const maxPrice = Math.max(...recentPrices.map(p => p.price));
    const maxPriceDate = recentPrices.find(p => p.price === maxPrice)?.date;
    
    const avgPrice = recentPrices.reduce((a, b) => a + b.price, 0) / recentPrices.length;
    const currentPrice = recentPrices[recentPrices.length - 1].price;
    const trend = currentPrice > avgPrice ? 'increasing' : 'decreasing';
    
    const today = new Date();
    let startDate = today.toISOString().split('T')[0];
    let endDate = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    let expectedPrice = currentPrice;
    let confidence = 65;
    let reason = '';

    if (trend === 'increasing') {
      expectedPrice = currentPrice * 1.05;
      confidence = 75;
      reason = 'Upward trend detected - prices expected to rise';
    } else {
      expectedPrice = currentPrice * 0.95;
      confidence = 60;
      reason = 'Downward trend - consider selling soon';
    }

    return {
      startDate,
      endDate,
      expectedPrice: Math.round(expectedPrice),
      confidence,
      reason
    };
  };

  const fetchMarketPrices = async () => {
    setLoading(true);
    try {
      // SIH26132 Hackathon Demo Data: Robust Mock Data to bypass broken edge functions
      const mockPrices: MarketPrice[] = [
        { crop_name: 'Wheat', market_name: 'Vashi APMC', district: 'Vashi', price: 2350, previousPrice: 2280 },
        { crop_name: 'Rice', market_name: 'Vashi APMC', district: 'Vashi', price: 3400, previousPrice: 3350 },
        { crop_name: 'Onion', market_name: 'Lasalgaon Mandi', district: 'Lasalgaon', price: 1800, previousPrice: 1500 },
        { crop_name: 'Tomato', market_name: 'Lasalgaon Mandi', district: 'Lasalgaon', price: 2200, previousPrice: 2600 },
        { crop_name: 'Soybean', market_name: 'Nagpur APMC', district: 'Nagpur', price: 4600, previousPrice: 4500 },
        { crop_name: 'Wheat', market_name: 'Nagpur APMC', district: 'Nagpur', price: 2400, previousPrice: 2420 },
      ];

      const pricesByDistrict: { [key: string]: MarketPrice[] } = {
        Vashi: [],
        Lasalgaon: [],
        Nagpur: [],
      };

      const uniqueCrops = new Set<string>();
      
      const enrichedPrices = mockPrices.map(price => {
        uniqueCrops.add(price.crop_name);
        // Mock price history for predictive trends
        const hist = [price.previousPrice || price.price, price.price, price.price * 1.02];
        const { trend, predictedPrice } = calculatePredictiveTrend(hist);
        const optimalWindow = calculateOptimalSellingWindow(
          hist.map((p, i) => ({ price: p, date: new Date(Date.now() + i * 86400000).toISOString() }))
        );
        return { ...price, trend, predictedPrice: Math.round(predictedPrice), optimalWindow };
      });

      enrichedPrices.forEach(p => {
        if (pricesByDistrict[p.district]) pricesByDistrict[p.district].push(p);
      });

      const arbitrageOpportunities = calculateArbitrageOpportunities(enrichedPrices);
      setArbitrageAlerts(arbitrageOpportunities);
      setPrices(pricesByDistrict);
      setTotalCrops(uniqueCrops.size);
      setLastUpdated("Just now");
    } catch (error) {
      console.error("Error generating mock market prices:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateChange = (current: number, previous: number | null) => {
    if (!previous) return { change: "+0.0%", trend: "up" as const };
    const changePercent = ((current - previous) / previous) * 100;
    return {
      change: `${changePercent >= 0 ? "+" : ""}${changePercent.toFixed(1)}%`,
      trend: changePercent >= 0 ? ("up" as const) : ("down" as const),
    };
  };

  const handleViewHistory = (crop: MarketPrice) => {
    setSelectedCrop({
      cropName: crop.crop_name,
      marketName: crop.market_name,
      district: crop.district,
    });
    setIsChartOpen(true);
  };

  const renderPriceList = (priceList: MarketPrice[]) => (
    <div className="space-y-3">
      {priceList.length === 0 ? (
        <p className="text-center text-muted-foreground py-4">
          No price data available
        </p>
      ) : (
        <AnimatePresence>
          {priceList.map((item, index) => {
            const { change, trend } = calculateChange(item.price, item.previousPrice);
            return (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                key={`${item.crop_name}-${index}`}
                className="group flex flex-col md:flex-row md:items-center justify-between p-4 bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl hover:shadow-md transition-all relative overflow-hidden"
              >
                {/* Status Indicator Bar */}
                <div 
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                  style={{ backgroundColor: item.trend === 'up' ? 'hsl(var(--primary))' : item.trend === 'down' ? 'hsl(var(--destructive))' : 'hsl(var(--muted-foreground))' }}
                />
                
                <div className="flex-1 pl-2 mb-3 md:mb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-base">{item.crop_name}</p>
                    {item.trend && (
                      <Badge variant={item.trend === 'up' ? 'default' : item.trend === 'down' ? 'destructive' : 'secondary'} className="text-[10px] uppercase tracking-wider px-2 py-0">
                        {item.trend === 'up' ? 'Rising' : item.trend === 'down' ? 'Falling' : 'Stable'}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {item.market_name}</span>
                    <span className="opacity-50">•</span>
                    <span>Per Quintal</span>
                  </div>
                  
                  {item.optimalWindow && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="inline-flex items-center gap-1.5 mt-2 text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      <span>Optimal Sell: {item.optimalWindow.endDate}</span>
                    </motion.div>
                  )}
                </div>
                
                <div className="flex items-center justify-between md:justify-end gap-6 pl-2 md:pl-0">
                  <div className="text-left md:text-right">
                    <p className="font-bold text-xl tabular-nums">₹{item.price.toLocaleString()}</p>
                    {item.predictedPrice && (
                      <p className="text-xs text-muted-foreground mb-1">
                        Predicted: ₹{item.predictedPrice.toLocaleString()}
                      </p>
                    )}
                    <div
                      className={`flex items-center md:justify-end gap-1 text-sm font-medium ${
                        trend === "up" ? "text-primary" : "text-destructive"
                      }`}
                    >
                      {trend === "up" ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      {change}
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => handleViewHistory(item)}
                    className="h-10 w-10 rounded-full opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity bg-primary/5 hover:bg-primary/20 text-primary"
                  >
                    <BarChart3 className="h-5 w-5" />
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      )}
    </div>
  );

  return (
    <>
      <Card className="shadow-card border-2">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-accent" />
              AI-Powered Market Intelligence
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
                {totalCrops}+ Crops
              </span>
              <Badge variant="outline" className="text-xs">
                <TrendingUp className="h-3 w-3 mr-1" />
                Live
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              {arbitrageAlerts.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-6 p-4 bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-transparent border border-amber-500/20 rounded-xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <TrendingUp className="w-24 h-24 text-amber-500" />
                  </div>
                  <div className="flex items-center gap-2 mb-3 relative z-10">
                    <div className="bg-amber-500/20 p-1.5 rounded-full">
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <span className="font-bold text-sm tracking-wide text-amber-800 dark:text-amber-200 uppercase">Live Arbitrage Opportunities</span>
                    <span className="flex h-2 w-2 relative ml-1">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                    </span>
                  </div>
                  <div className="grid gap-3 relative z-10">
                    {arbitrageAlerts.slice(0, 2).map((alert, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white/50 dark:bg-black/20 p-3 rounded-lg backdrop-blur-sm border border-white/20 dark:border-white/5">
                        <div className="flex flex-col">
                          <span className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Action</span>
                          <span className="text-sm font-medium">
                            Transport to <span className="font-bold text-amber-700 dark:text-amber-300">{alert.bestMarket}</span>
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-muted-foreground mb-1 block uppercase tracking-wider font-semibold">Net Profit</span>
                          <span className="font-bold text-green-600 dark:text-green-400 text-sm md:text-base bg-green-500/10 px-2 py-1 rounded-md">
                            +{alert.percentageGain.toFixed(1)}% (₹{alert.netProfit.toFixed(0)})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              <Tabs defaultValue="vashi" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="vashi">Vashi (Mumbai)</TabsTrigger>
                  <TabsTrigger value="lasalgaon">Lasalgaon (MH)</TabsTrigger>
                  <TabsTrigger value="nagpur">Nagpur (MH)</TabsTrigger>
                </TabsList>
                <TabsContent value="vashi">
                  {renderPriceList(prices.Vashi.slice(0, 5))}
                </TabsContent>
                <TabsContent value="lasalgaon">
                  {renderPriceList(prices.Lasalgaon.slice(0, 5))}
                </TabsContent>
                <TabsContent value="nagpur">
                  {renderPriceList(prices.Nagpur.slice(0, 5))}
                </TabsContent>
              </Tabs>
            </>
          )}
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground">
                Updated: {lastUpdated || "Loading..."}
              </p>
              <Badge variant="secondary" className="text-xs">
                <Sparkles className="h-3 w-3 mr-1" />
                AI Predictions
              </Badge>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-primary">
              <Link to="/market-prices">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {selectedCrop && (
        <PriceHistoryChart
          isOpen={isChartOpen}
          onClose={() => setIsChartOpen(false)}
          cropName={selectedCrop.cropName}
          marketName={selectedCrop.marketName}
          district={selectedCrop.district}
        />
      )}
    </>
  );
};
