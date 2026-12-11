import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceLine,
} from "recharts";
import { TrendingUp, TrendingDown, Calendar, Sparkles, AlertCircle, Target, Activity } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

interface PriceHistoryChartProps {
  isOpen: boolean;
  onClose: () => void;
  cropName: string;
  marketName: string;
  district: string;
}

interface PriceData {
  date: string;
  price: number;
  formattedDate: string;
  predictedPrice?: number;
  upperBound?: number;
  lowerBound?: number;
}

interface PriceStats {
  min: number;
  max: number;
  avg: number;
  change: number;
  changePercent: number;
  volatility: number;
  trendStrength: number;
}

interface PredictiveInsight {
  type: 'opportunity' | 'risk' | 'neutral';
  message: string;
  confidence: number;
  timeframe: string;
}

export const PriceHistoryChart = ({
  isOpen,
  onClose,
  cropName,
  marketName,
  district,
}: PriceHistoryChartProps) => {
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [stats, setStats] = useState<PriceStats | null>(null);
  const [insights, setInsights] = useState<PredictiveInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<7 | 30 | 90>(30);

  useEffect(() => {
    if (isOpen) {
      fetchPriceHistory();
    }
  }, [isOpen, cropName, marketName, timeRange]);

  const calculateVolatility = (prices: number[]): number => {
    if (prices.length < 2) return 0;
    const returns = [];
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    }
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;
    return Math.sqrt(variance) * 100; // Return as percentage
  };

  const calculateTrendStrength = (prices: number[]): number => {
    if (prices.length < 3) return 0;
    const n = prices.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += prices[i];
      sumXY += i * prices[i];
      sumX2 += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgPrice = sumY / n;
    return (slope / avgPrice) * 100; // Normalize as percentage
  };

  const generatePredictiveInsights = (prices: number[], stats: PriceStats): PredictiveInsight[] => {
    const insights: PredictiveInsight[] = [];
    const currentPrice = prices[prices.length - 1];
    const volatility = stats.volatility;
    const trendStrength = stats.trendStrength;

    if (trendStrength > 2) {
      insights.push({
        type: 'opportunity',
        message: `Strong upward trend detected (${trendStrength.toFixed(1)}% momentum). Consider holding for potential gains.`,
        confidence: Math.min(85, 60 + trendStrength * 5),
        timeframe: '7-14 days'
      });
    } else if (trendStrength < -2) {
      insights.push({
        type: 'risk',
        message: `Declining trend (${trendStrength.toFixed(1)}% momentum). Consider selling to minimize losses.`,
        confidence: Math.min(85, 60 + Math.abs(trendStrength) * 5),
        timeframe: 'Immediate'
      });
    }

    if (volatility > 5) {
      insights.push({
        type: 'risk',
        message: `High market volatility (${volatility.toFixed(1)}%). Prices may fluctuate significantly.`,
        confidence: 75,
        timeframe: 'Short-term'
      });
    } else if (volatility < 2) {
      insights.push({
        type: 'opportunity',
        message: `Low volatility (${volatility.toFixed(1)}%). Stable market conditions for planning.`,
        confidence: 70,
        timeframe: 'Medium-term'
      });
    }

    if (currentPrice < stats.avg * 0.95) {
      insights.push({
        type: 'opportunity',
        message: `Price below average by ${((1 - currentPrice / stats.avg) * 100).toFixed(1)}%. Potential buying opportunity.`,
        confidence: 65,
        timeframe: '2-4 weeks'
      });
    } else if (currentPrice > stats.avg * 1.05) {
      insights.push({
        type: 'opportunity',
        message: `Price above average by ${((currentPrice / stats.avg - 1) * 100).toFixed(1)}%. Good selling opportunity.`,
        confidence: 65,
        timeframe: 'Current'
      });
    }

    return insights.slice(0, 3);
  };

  const generatePredictions = (historicalData: PriceData[]): PriceData[] => {
    if (historicalData.length < 5) return historicalData;

    const prices = historicalData.map(d => d.price);
    const lastPrice = prices[prices.length - 1];
    const trend = calculateTrendStrength(prices);
    const volatility = calculateVolatility(prices);

    const predictions: PriceData[] = [...historicalData];
    const lastDate = new Date(historicalData[historicalData.length - 1].date);

    for (let i = 1; i <= 7; i++) {
      const futureDate = new Date(lastDate);
      futureDate.setDate(lastDate.getDate() + i);
      
      const predictedChange = (trend / 100) * lastPrice * (i * 0.3);
      const volatilityBuffer = (volatility / 100) * lastPrice * 0.5;
      
      const predictedPrice = lastPrice + predictedChange;
      
      predictions.push({
        date: futureDate.toISOString(),
        price: lastPrice, // Keep historical price
        formattedDate: format(futureDate, "MMM dd"),
        predictedPrice: Math.max(0, predictedPrice),
        upperBound: predictedPrice + volatilityBuffer,
        lowerBound: Math.max(0, predictedPrice - volatilityBuffer)
      });
    }

    return predictions;
  };

  const fetchPriceHistory = async () => {
    setLoading(true);
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeRange);

      const { data, error } = await supabase
        .from("market_prices")
        .select("price, recorded_at")
        .eq("crop_name", cropName)
        .eq("market_name", marketName)
        .gte("recorded_at", startDate.toISOString())
        .order("recorded_at", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        const formattedData = data.map((item) => ({
          date: item.recorded_at,
          price: Number(item.price),
          formattedDate: format(new Date(item.recorded_at), "MMM dd"),
        }));

        const prices = formattedData.map((d) => d.price);
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
        const firstPrice = prices[0];
        const lastPrice = prices[prices.length - 1];
        const change = lastPrice - firstPrice;
        const changePercent = (change / firstPrice) * 100;
        const volatility = calculateVolatility(prices);
        const trendStrength = calculateTrendStrength(prices);

        const newStats: PriceStats = { min, max, avg, change, changePercent, volatility, trendStrength };
        setStats(newStats);

        const newInsights = generatePredictiveInsights(prices, newStats);
        setInsights(newInsights);

        const dataWithPredictions = generatePredictions(formattedData);
        setPriceData(dataWithPredictions);
      }
    } catch (error) {
      console.error("Error fetching price history:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {cropName} - AI Price Intelligence ({district})
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Time Range Selector */}
          <div className="flex gap-2">
            <Button
              variant={timeRange === 7 ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange(7)}
            >
              7 Days
            </Button>
            <Button
              variant={timeRange === 30 ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange(30)}
            >
              30 Days
            </Button>
            <Button
              variant={timeRange === 90 ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange(90)}
            >
              90 Days
            </Button>
          </div>

          {/* AI Insights */}
          {insights.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                <span className="font-semibold text-sm">AI-Powered Insights</span>
              </div>
              <div className="grid gap-3">
                <AnimatePresence>
                  {insights.map((insight, idx) => (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx}
                      className={`p-4 rounded-xl border relative overflow-hidden ${
                        insight.type === 'opportunity'
                          ? 'bg-gradient-to-r from-green-500/10 to-transparent border-green-500/20'
                          : insight.type === 'risk'
                          ? 'bg-gradient-to-r from-red-500/10 to-transparent border-red-500/20'
                          : 'bg-gradient-to-r from-blue-500/10 to-transparent border-blue-500/20'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${
                          insight.type === 'opportunity' ? 'bg-green-500/20' : insight.type === 'risk' ? 'bg-red-500/20' : 'bg-blue-500/20'
                        }`}>
                          {insight.type === 'opportunity' ? (
                            <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : insight.type === 'risk' ? (
                            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                          ) : (
                            <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold mb-1">{insight.message}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <Badge variant="secondary" className="text-[10px] font-medium bg-background/50 backdrop-blur-sm">
                              {insight.confidence}% confidence
                            </Badge>
                            <span className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> {insight.timeframe}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Enhanced Statistics Cards */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-4 bg-gradient-to-b from-muted/50 to-muted rounded-xl text-center border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Min</p>
                <p className="font-bold text-xl">₹{stats.min.toFixed(0)}</p>
              </div>
              <div className="p-4 bg-gradient-to-b from-muted/50 to-muted rounded-xl text-center border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Max</p>
                <p className="font-bold text-xl">₹{stats.max.toFixed(0)}</p>
              </div>
              <div className="p-4 bg-gradient-to-b from-primary/5 to-primary/10 rounded-xl text-center border border-primary/20">
                <p className="text-xs text-primary/80 uppercase tracking-wider font-semibold mb-1">Average</p>
                <p className="font-bold text-xl text-primary">₹{stats.avg.toFixed(0)}</p>
              </div>
              <div className="p-4 bg-gradient-to-b from-muted/50 to-muted rounded-xl text-center border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Volatility</p>
                <p className="font-bold text-xl">{stats.volatility.toFixed(1)}%</p>
              </div>
              <div className="p-4 bg-gradient-to-b from-muted/50 to-muted rounded-xl text-center border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Trend</p>
                <div
                  className={`flex items-center justify-center gap-1 font-bold text-xl ${
                    stats.trendStrength >= 0 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {stats.trendStrength >= 0 ? (
                    <TrendingUp className="h-5 w-5" />
                  ) : (
                    <TrendingDown className="h-5 w-5" />
                  )}
                  {Math.abs(stats.trendStrength).toFixed(1)}%
                </div>
              </div>
              <div className="p-4 bg-gradient-to-b from-muted/50 to-muted rounded-xl text-center col-span-2 md:col-span-3 border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Total Change</p>
                <div
                  className={`flex items-center justify-center gap-1 font-bold text-xl ${
                    stats.change >= 0 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {stats.change >= 0 ? (
                    <TrendingUp className="h-5 w-5" />
                  ) : (
                    <TrendingDown className="h-5 w-5" />
                  )}
                  {stats.changePercent.toFixed(1)}% (₹{stats.change.toFixed(0)})
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Chart with Predictions */}
          <div className="h-[350px] w-full">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : priceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={priceData}
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis
                    dataKey="formattedDate"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={["dataMin - 50", "dataMax + 50"]}
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    tickFormatter={(value) => `₹${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === 'predictedPrice') return [`₹${value.toFixed(0)}`, 'Predicted'];
                      if (name === 'upperBound') return [`₹${value.toFixed(0)}`, 'Upper Bound'];
                      if (name === 'lowerBound') return [`₹${value.toFixed(0)}`, 'Lower Bound'];
                      return [`₹${value.toFixed(0)}`, 'Price'];
                    }}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  
                  {/* Historical Price Line */}
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
                  />
                  
                  {/* Prediction Area */}
                  {priceData.some(d => d.predictedPrice) && (
                    <>
                      <Area
                        type="monotone"
                        dataKey="upperBound"
                        stroke="transparent"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.1}
                      />
                      <Area
                        type="monotone"
                        dataKey="lowerBound"
                        stroke="transparent"
                        fill="hsl(var(--background))"
                        fillOpacity={1}
                      />
                      <Line
                        type="monotone"
                        dataKey="predictedPrice"
                        stroke="hsl(var(--accent))"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                        name="predictedPrice"
                      />
                    </>
                  )}
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No price data available for this period
              </div>
            )}
          </div>

          {/* Legend */}
          {priceData.some(d => d.predictedPrice) && (
            <div className="flex items-center justify-center gap-6 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-1 bg-primary rounded" />
                <span>Historical Price</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-1 bg-accent rounded" style={{ borderStyle: 'dashed' }} />
                <span>Predicted Price</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-1 bg-primary/10 rounded" />
                <span>Confidence Interval</span>
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground text-center">
            Prices shown per quintal • Data from {marketName} • AI predictions for informational purposes only
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
