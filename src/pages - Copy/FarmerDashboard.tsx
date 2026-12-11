import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Bot, 
  TrendingUp, 
  Truck, 
  Warehouse, 
  ShieldCheck, 
  PlayCircle,
  MapPin,
  Clock,
  ArrowRight,
  Package,
  Users,
  IndianRupee,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

// Demo Scenario Types
interface NetRealization {
  sellingPrice: number;
  transportCost: number;
  storageCost: number;
  expectedSpoilage: number;
  netRealization: number;
}

interface BuyerMatch {
  name: string;
  offeredPrice: number;
  distance: number;
  paymentDays: number;
  trustScore: number;
  matchScore: number;
  verified: boolean;
}

export default function FarmerDashboard() {
  const { user } = useAuth();
  
  // State for the AI Advisor
  const [isDemoActive, setIsDemoActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  
  // Demo Data States
  const [currentNet, setCurrentNet] = useState<NetRealization | null>(null);
  const [futureNet, setFutureNet] = useState<NetRealization | null>(null);
  const [matchedBuyers, setMatchedBuyers] = useState<BuyerMatch[]>([]);
  const [recommendation, setRecommendation] = useState<{action: string, waitDays?: number, targetBuyer?: string, profitDelta: number} | null>(null);

  // FPO State
  const [fpoLots, setFpoLots] = useState([
    { id: 1, farmer: 'Ramesh Patil', volume: 500, status: 'Aggregated' },
    { id: 2, farmer: 'Suresh Pawar', volume: 700, status: 'Aggregated' },
    { id: 3, farmer: 'Tukaram Shinde', volume: 300, status: 'Aggregated' },
  ]);
  
  const [userContribution, setUserContribution] = useState(5000);
  const [hasContributed, setHasContributed] = useState(false);
  const baseVolumeKg = 1500;
  const totalVolumeKg = baseVolumeKg + (Number(userContribution) || 0);
  const totalVolumeTonnes = (totalVolumeKg / 1000).toFixed(1);

  const handleContribute = () => {
    if (userContribution <= 0) return;
    setHasContributed(true);
    toast.success(`Successfully aggregated ${userContribution} kg into the FPO lot!`);
  };

  const runSIHDemoScenario = () => {
    setIsDemoActive(false);
    setAnalyzing(true);
    
    // Simulate the AI Engine Pipeline
    setTimeout(() => {
      // 1. Current Net Realization Calculation
      setCurrentNet({
        sellingPrice: 23.00,
        transportCost: 0.60,
        storageCost: 0.00, // No storage if sold today
        expectedSpoilage: 0.00,
        netRealization: 22.40 // 23 - 0.6
      });

      // 2. Future Predicted Net Realization (After 3 days)
      setFutureNet({
        sellingPrice: 25.00, // Predicted price increase
        transportCost: 0.60, // Assuming transport remains same
        storageCost: 0.15, // Cost of storing for 3 days
        expectedSpoilage: 0.15, // Minor spoilage risk
        netRealization: 24.10 // 25 - (0.6 + 0.15 + 0.15)
      });

      // 3. Buyer Matching Engine (Weighted Score: Price 30%, Quantity 20%, Quality 15%, Distance 15%, Trust 10%, Payment 10%)
      setMatchedBuyers([
        { name: 'ABC Foods', offeredPrice: 25.00, distance: 35, paymentDays: 2, trustScore: 94, matchScore: 94, verified: true },
        { name: 'FreshMart', offeredPrice: 24.50, distance: 15, paymentDays: 5, trustScore: 88, matchScore: 88, verified: true },
        { name: 'XYZ Processing', offeredPrice: 24.80, distance: 110, paymentDays: 1, trustScore: 91, matchScore: 81, verified: false },
      ]);

      // 4. Sell / Wait Decision Engine
      setRecommendation({
        action: 'WAIT',
        waitDays: 3,
        targetBuyer: 'ABC Foods',
        profitDelta: 1.70 // 24.10 - 22.40
      });

      setAnalyzing(false);
      setIsDemoActive(true);
      toast.success("AI Analysis Complete: Found 12 Markets, 37 Buyers, 8 Transport Options.");
    }, 2500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        
        {/* Welcome & Demo Trigger */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
              <Bot className="h-8 w-8 text-primary" />
              AI Selling Advisor
            </h1>
            <p className="text-muted-foreground">Actionable intelligence on WHAT, WHERE, WHEN, and WHO to sell to.</p>
          </div>
          
          <Button 
            onClick={runSIHDemoScenario} 
            disabled={analyzing}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg animate-pulse"
            size="lg"
          >
            {analyzing ? (
              <span className="flex items-center gap-2"><Activity className="h-5 w-5 animate-spin" /> Analyzing Markets...</span>
            ) : (
              <span className="flex items-center gap-2"><PlayCircle className="h-5 w-5" /> Run SIH26132 Demo Scenario</span>
            )}
          </Button>
        </div>

        <Tabs defaultValue="advisor" className="space-y-6">
          <TabsList className="bg-white dark:bg-slate-900 border">
            <TabsTrigger value="advisor">Personal Advisor</TabsTrigger>
            <TabsTrigger value="fpo">FPO Aggregation</TabsTrigger>
          </TabsList>

          {/* AI ADVISOR TAB */}
          <TabsContent value="advisor" className="space-y-6">
            {!isDemoActive && !analyzing ? (
              <Card className="border-2 border-dashed bg-transparent p-12 text-center">
                <Bot className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-medium mb-2">No active analysis</h3>
                <p className="text-muted-foreground">Click "Run SIH26132 Demo Scenario" to simulate the Nashik Onion case study.</p>
              </Card>
            ) : analyzing ? (
              <div className="py-24 text-center">
                <Bot className="h-20 w-20 text-primary mx-auto mb-6 animate-bounce" />
                <h2 className="text-2xl font-bold text-primary mb-2">Processing Market Variables...</h2>
                <p className="text-muted-foreground">Calculating Net Realization across 12 markets and 37 buyers...</p>
              </div>
            ) : (
              <AnimatePresence>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                >
                  {/* HERO CARD - AI SELLING ADVISOR */}
                  <Card className="lg:col-span-1 border-2 border-primary/50 shadow-xl overflow-hidden bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 relative">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-indigo-500 to-primary"></div>
                    <CardHeader className="text-center pb-2">
                      <Badge variant="outline" className="mx-auto bg-primary/10 text-primary border-primary/20 mb-2">
                        🤖 AI RECOMMENDATION ENGINE
                      </Badge>
                      <CardTitle className="text-xl">Onion — 5 Tonnes</CardTitle>
                      <p className="text-sm font-medium text-muted-foreground mt-1">Grade A — Nashik, MH</p>
                    </CardHeader>
                    
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-2 gap-4 border-y py-4">
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Current Net</p>
                          <p className="text-2xl font-bold text-slate-700 dark:text-slate-300">₹{currentNet?.netRealization.toFixed(2)}<span className="text-sm font-normal">/kg</span></p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Predicted Net (3D)</p>
                          <p className="text-2xl font-bold text-green-600">₹{futureNet?.netRealization.toFixed(2)}<span className="text-sm font-normal">/kg</span></p>
                        </div>
                      </div>

                      <div className="bg-green-100 dark:bg-green-950/30 p-4 rounded-xl border border-green-200 dark:border-green-900 text-center">
                        <p className="text-xs font-bold text-green-700 dark:text-green-400 uppercase tracking-widest mb-1">Recommended Action</p>
                        <h2 className="text-3xl font-extrabold text-green-700 dark:text-green-400 mb-2">
                          🟢 WAIT 3 DAYS
                        </h2>
                        <p className="text-sm text-green-800 dark:text-green-300">
                          Potential Additional Realization: <b>+₹{recommendation?.profitDelta.toFixed(2)}/kg</b>
                        </p>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border shadow-sm text-center">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Best Matched Buyer</p>
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <h3 className="font-bold text-lg text-primary">{matchedBuyers[0].name}</h3>
                          <ShieldCheck className="h-4 w-4 text-blue-500" />
                        </div>
                        <p className="text-sm font-medium">Offered: ₹{matchedBuyers[0].offeredPrice}/kg</p>
                        <div className="flex items-center justify-center gap-1 mt-2 text-xs text-muted-foreground">
                          <Activity className="h-3 w-3" />
                          Trust Score: {matchedBuyers[0].trustScore}/100
                        </div>
                      </div>
                      
                      <div className="bg-slate-900 text-white p-4 rounded-xl text-center shadow-inner">
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Expected Earnings</p>
                        <h2 className="text-4xl font-black tabular-nums">
                          ₹{((futureNet?.netRealization || 0) * 5000).toLocaleString()}
                        </h2>
                      </div>
                    </CardContent>
                  </Card>

                  {/* XAI: WHY THIS RECOMMENDATION? */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* EXPLAINABLE AI: Net Realization Calculation */}
                    <Card>
                      <CardHeader className="pb-2 border-b bg-slate-50 dark:bg-slate-900">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Activity className="h-5 w-5 text-indigo-500" />
                          Net Realization Calculator
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <div className="grid md:grid-cols-2 gap-8">
                          <div>
                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-slate-500"><Clock className="h-4 w-4" /> SELL TODAY</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between text-slate-600"><p>Selling Price (Highest Bid)</p><p>₹{currentNet?.sellingPrice.toFixed(2)}</p></div>
                              <div className="flex justify-between text-red-500"><p>- Transport (Vashi APMC)</p><p>₹{currentNet?.transportCost.toFixed(2)}</p></div>
                              <div className="flex justify-between text-red-500"><p>- Storage Cost</p><p>₹{currentNet?.storageCost.toFixed(2)}</p></div>
                              <div className="flex justify-between text-red-500"><p>- Expected Spoilage Loss</p><p>₹{currentNet?.expectedSpoilage.toFixed(2)}</p></div>
                              <div className="border-t pt-2 mt-2 flex justify-between font-bold text-base">
                                <p>Current Net Realization</p><p>₹{currentNet?.netRealization.toFixed(2)}/kg</p>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-green-600"><TrendingUp className="h-4 w-4" /> WAIT 3 DAYS (Predicted)</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between text-slate-600"><p>Selling Price (Predicted Bid)</p><p>₹{futureNet?.sellingPrice.toFixed(2)}</p></div>
                              <div className="flex justify-between text-red-500"><p>- Transport (ABC Foods)</p><p>₹{futureNet?.transportCost.toFixed(2)}</p></div>
                              <div className="flex justify-between text-red-500"><p>- Storage Cost (3 Days)</p><p>₹{futureNet?.storageCost.toFixed(2)}</p></div>
                              <div className="flex justify-between text-red-500"><p>- Expected Spoilage Loss</p><p>₹{futureNet?.expectedSpoilage.toFixed(2)}</p></div>
                              <div className="border-t pt-2 mt-2 flex justify-between font-bold text-base text-green-600">
                                <p>Future Net Realization</p><p>₹{futureNet?.netRealization.toFixed(2)}/kg</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* EXPLAINABLE AI: Buyer Matching Engine */}
                    <Card>
                      <CardHeader className="pb-2 border-b bg-slate-50 dark:bg-slate-900">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Users className="h-5 w-5 text-blue-500" />
                          AI Buyer Match Scores
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="divide-y">
                          {matchedBuyers.map((buyer, index) => (
                            <div key={buyer.name} className={`p-4 flex flex-col md:flex-row items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors ${index === 0 ? 'bg-primary/5' : ''}`}>
                              <div className="flex items-center gap-4">
                                <div className={`flex flex-col items-center justify-center h-14 w-14 rounded-lg font-bold text-xl ${index === 0 ? 'bg-primary text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                                  {buyer.matchScore}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-bold">{buyer.name}</h4>
                                    {buyer.verified && <ShieldCheck className="h-4 w-4 text-blue-500" />}
                                    {index === 0 && <Badge className="bg-primary hover:bg-primary ml-2">🥇 Best Match</Badge>}
                                  </div>
                                  <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {buyer.distance} km away</span>
                                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Pays in {buyer.paymentDays} days</span>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="text-right">
                                <p className="font-bold text-lg text-green-600">₹{buyer.offeredPrice.toFixed(2)}/kg</p>
                                <p className="text-xs text-muted-foreground font-medium">Trust Score: {buyer.trustScore}/100</p>
                              </div>
                              
                              <Button asChild variant={index === 0 ? "default" : "outline"} size="sm">
                                <Link to="/cart">Review Offer</Link>
                              </Button>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <AlertCard />
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </TabsContent>

          {/* FPO AGGREGATION TAB */}
          <TabsContent value="fpo">
             <Card>
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-b">
                <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-500">
                  <Users className="h-6 w-6" />
                  FPO Collective Bargaining
                </CardTitle>
                <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">Combine produce with other farmers to attract institutional buyers.</p>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-bold mb-4 text-lg">Active Local Aggregation</h3>
                    <div className="space-y-3">
                      {fpoLots.map(lot => (
                        <div key={lot.id} className="flex justify-between items-center p-3 border rounded-lg bg-slate-50 dark:bg-slate-900">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                              {lot.farmer.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{lot.farmer}</p>
                              <p className="text-xs text-muted-foreground">Onion (Grade A)</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-sm">{lot.volume} kg</p>
                            <Badge variant="outline" className="text-[10px] uppercase">{lot.status}</Badge>
                          </div>
                        </div>
                      ))}
                      <div className={`flex justify-between items-center p-3 border-2 ${hasContributed ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 'border-primary border-dashed bg-primary/5'} rounded-lg`}>
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full ${hasContributed ? 'bg-green-500' : 'bg-primary'} flex items-center justify-center text-white font-bold`}>
                            You
                          </div>
                          <div>
                            <p className="font-medium text-sm">Your Contribution</p>
                            <p className={`text-xs font-medium ${hasContributed ? 'text-green-600' : 'text-primary'}`}>{hasContributed ? "Aggregated" : "Ready to pool"}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {hasContributed ? (
                            <p className="font-bold text-sm">{Number(userContribution).toLocaleString()} kg</p>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Input 
                                type="number" 
                                value={userContribution} 
                                onChange={(e) => setUserContribution(Number(e.target.value))}
                                className="w-24 h-8 text-right bg-white dark:bg-slate-900"
                              />
                              <span className="text-sm font-bold">kg</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col justify-center">
                    <div className="bg-slate-900 text-white p-6 rounded-xl text-center shadow-xl">
                      <Package className="h-12 w-12 text-amber-400 mx-auto mb-3" />
                      <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-2">Total Pooled Volume</p>
                      <h2 className="text-5xl font-black mb-4">{totalVolumeTonnes} <span className="text-xl font-normal">Tonnes</span></h2>
                      
                      <div className="bg-white/10 rounded-lg p-4 mb-6">
                        {totalVolumeKg >= 5000 ? (
                          <>
                            <p className="text-sm font-medium mb-1 text-green-400">Institutional Buyer Unlocked!</p>
                            <p className="text-xs text-slate-300">By pooling {totalVolumeTonnes} tonnes, you qualify for <b>ITC Agri's</b> bulk pricing tier (+₹2.50/kg premium).</p>
                          </>
                        ) : (
                          <>
                            <p className="text-sm font-medium mb-1 text-amber-400">More Volume Needed</p>
                            <p className="text-xs text-slate-300">Pool at least 5.0 tonnes total to unlock institutional bulk pricing.</p>
                          </>
                        )}
                      </div>

                      <Button 
                        className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold disabled:opacity-50 disabled:bg-slate-500 disabled:text-white" 
                        size="lg"
                        onClick={handleContribute}
                        disabled={hasContributed || userContribution <= 0}
                      >
                        {hasContributed ? "Lot Aggregated ✓" : "Create Aggregated Lot"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
}

function AlertCard() {
  return (
    <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 p-4 rounded-xl flex gap-3">
      <Bot className="h-6 w-6 text-blue-600 flex-shrink-0" />
      <div>
        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-1">Why wait 3 days?</h4>
        <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
          Historical analysis of Nashik APMC data indicates an 87% probability of price recovery for Grade A onions by Thursday due to an expected dip in inbound supply. Your storage costs (₹0.15/kg) are vastly outweighed by the predicted price bump (+₹1.70/kg). Additionally, ABC Foods has an active verified demand for your exact volume.
        </p>
      </div>
    </div>
  )
}
