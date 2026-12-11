import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  Search, MapPin, Building2, Calendar, Target, TrendingUp,
  Loader2, Plus, Wheat, Clock, RefreshCw, ShieldCheck, IndianRupee, Package
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────
interface BuyerRequirement {
  id: string;
  buyer_id: string;
  buyer_name: string;
  buyer_type: string;
  crop_name: string;
  quality_requirement: string;
  required_volume: number;
  volume_unit: string;
  offered_price_per_quintal: number;
  delivery_location: string;
  demand_start_date: string;
  demand_end_date: string;
  special_requirements?: string;
  status: 'active' | 'fulfilled' | 'expired';
  created_at: string;
}

// ── Demo data (pre-seeded) ────────────────────────────────────────────────────
const DEMO_REQUIREMENTS: BuyerRequirement[] = [
  {
    id: 'demo-1',
    buyer_id: 'demo',
    buyer_name: 'ABC Foods Pvt. Ltd.',
    buyer_type: 'food_processor',
    crop_name: 'Onion',
    quality_requirement: 'A',
    required_volume: 500,
    volume_unit: 'quintals',
    offered_price_per_quintal: 2800,
    delivery_location: 'Mumbai, Maharashtra',
    demand_start_date: new Date().toISOString().split('T')[0],
    demand_end_date: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    special_requirements: 'Moisture below 12%. Uniform size 50-70mm preferred.',
    status: 'active',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'demo-2',
    buyer_id: 'demo',
    buyer_name: 'GreenFresh Exports',
    buyer_type: 'exporter',
    crop_name: 'Tomato',
    quality_requirement: 'A',
    required_volume: 200,
    volume_unit: 'quintals',
    offered_price_per_quintal: 1800,
    delivery_location: 'Pune, Maharashtra',
    demand_start_date: new Date().toISOString().split('T')[0],
    demand_end_date: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    special_requirements: 'Firm, export-grade tomatoes. No cracks or bruises.',
    status: 'active',
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'demo-3',
    buyer_id: 'demo',
    buyer_name: 'National Flour Mills',
    buyer_type: 'food_processor',
    crop_name: 'Wheat',
    quality_requirement: 'A',
    required_volume: 2000,
    volume_unit: 'quintals',
    offered_price_per_quintal: 2400,
    delivery_location: 'Nagpur, Maharashtra',
    demand_start_date: new Date().toISOString().split('T')[0],
    demand_end_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    special_requirements: 'Protein content ≥ 11%. Moisture ≤ 13%.',
    status: 'active',
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'demo-4',
    buyer_id: 'demo',
    buyer_name: 'Reliance Agri Trader',
    buyer_type: 'trader',
    crop_name: 'Soybean',
    quality_requirement: 'B',
    required_volume: 800,
    volume_unit: 'quintals',
    offered_price_per_quintal: 5200,
    delivery_location: 'Aurangabad, Maharashtra',
    demand_start_date: new Date().toISOString().split('T')[0],
    demand_end_date: new Date(Date.now() + 20 * 86400000).toISOString().split('T')[0],
    status: 'active',
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 'demo-5',
    buyer_id: 'demo',
    buyer_name: 'KisanSeva FPO',
    buyer_type: 'fpo',
    crop_name: 'Maize',
    quality_requirement: 'B',
    required_volume: 1000,
    volume_unit: 'quintals',
    offered_price_per_quintal: 1900,
    delivery_location: 'Kolhapur, Maharashtra',
    demand_start_date: new Date().toISOString().split('T')[0],
    demand_end_date: new Date(Date.now() + 25 * 86400000).toISOString().split('T')[0],
    special_requirements: 'Animal feed grade acceptable.',
    status: 'active',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 'demo-6',
    buyer_id: 'demo',
    buyer_name: 'SunFresh Juices',
    buyer_type: 'food_processor',
    crop_name: 'Tomato',
    quality_requirement: 'B',
    required_volume: 300,
    volume_unit: 'quintals',
    offered_price_per_quintal: 1200,
    delivery_location: 'Nashik, Maharashtra',
    demand_start_date: new Date().toISOString().split('T')[0],
    demand_end_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    special_requirements: 'Processing grade tomatoes acceptable. Brix 4.5+',
    status: 'active',
    created_at: new Date().toISOString(),
  },
];

const REQS_KEY = 'b2b_buyer_requirements';

function getStoredRequirements(): BuyerRequirement[] {
  try {
    const stored = JSON.parse(localStorage.getItem(REQS_KEY) || '[]') as BuyerRequirement[];
    // Merge demo data with user-added data (demo data always shows)
    const userReqs = stored.filter(r => r.buyer_id !== 'demo');
    return [...DEMO_REQUIREMENTS, ...userReqs];
  } catch {
    return DEMO_REQUIREMENTS;
  }
}

function saveRequirement(req: BuyerRequirement): void {
  try {
    const stored = JSON.parse(localStorage.getItem(REQS_KEY) || '[]') as BuyerRequirement[];
    const userReqs = stored.filter(r => r.buyer_id !== 'demo');
    localStorage.setItem(REQS_KEY, JSON.stringify([...userReqs, req]));
  } catch { /* ignore */ }
}

const BUYER_TYPE_LABELS: Record<string, string> = {
  food_processor: 'Food Processor',
  exporter: 'Exporter',
  trader: 'Trader',
  fpo: 'FPO',
  corporate_buyer: 'Corporate Buyer',
  retailer: 'Retailer',
};

const CROP_COLORS: Record<string, string> = {
  Onion: 'from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20',
  Tomato: 'from-red-50 to-rose-50 dark:from-red-950/20 dark:to-rose-950/20',
  Wheat: 'from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20',
  Soybean: 'from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20',
  Maize: 'from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20',
  default: 'from-slate-50 to-gray-50 dark:from-slate-800/30 dark:to-slate-900/30',
};

export default function BuyerRequirements() {
  const { user } = useAuth();
  const [requirements, setRequirements] = useState<BuyerRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCrop, setFilterCrop] = useState('all');
  const [filterGrade, setFilterGrade] = useState('all');
  const [showPost, setShowPost] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);

  const [form, setForm] = useState({
    crop_name: '',
    quality_requirement: 'A',
    required_volume: '',
    offered_price_per_quintal: '',
    delivery_location: '',
    demand_end_date: '',
    special_requirements: '',
    buyer_type: 'corporate_buyer',
  });

  const refresh = useCallback(() => {
    setLoading(true);
    setRequirements(getStoredRequirements());
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    if (user) {
      supabase.from('profiles').select('*').eq('user_id', user.id).single()
        .then(({ data }) => setUserProfile(data));
    }
  }, [user, refresh]);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to post requirements'); return; }

    const newReq: BuyerRequirement = {
      id: `req_${Date.now()}`,
      buyer_id: user.id,
      buyer_name: userProfile?.business_name || userProfile?.full_name || user.email || 'Buyer',
      buyer_type: form.buyer_type,
      crop_name: form.crop_name,
      quality_requirement: form.quality_requirement,
      required_volume: parseFloat(form.required_volume),
      volume_unit: 'quintals',
      offered_price_per_quintal: parseFloat(form.offered_price_per_quintal),
      delivery_location: form.delivery_location,
      demand_start_date: new Date().toISOString().split('T')[0],
      demand_end_date: form.demand_end_date,
      special_requirements: form.special_requirements || undefined,
      status: 'active',
      created_at: new Date().toISOString(),
    };

    saveRequirement(newReq);
    toast.success('Requirement posted! Farmers can now view and respond. 🎯');
    setShowPost(false);
    setForm({ crop_name: '', quality_requirement: 'A', required_volume: '', offered_price_per_quintal: '', delivery_location: '', demand_end_date: '', special_requirements: '', buyer_type: 'corporate_buyer' });
    refresh();
  };

  const crops = ['all', ...Array.from(new Set(requirements.map(r => r.crop_name)))];

  const filtered = requirements
    .filter(r => r.status === 'active')
    .filter(r => filterCrop === 'all' || r.crop_name === filterCrop)
    .filter(r => filterGrade === 'all' || r.quality_requirement === filterGrade)
    .filter(r =>
      r.crop_name.toLowerCase().includes(search.toLowerCase()) ||
      r.buyer_name.toLowerCase().includes(search.toLowerCase()) ||
      r.delivery_location.toLowerCase().includes(search.toLowerCase())
    );

  const daysLeft = (endDate: string) => {
    const diff = new Date(endDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  };

  const gradeColor = (g: string) => ({
    A: 'bg-green-100 text-green-700 border-green-300',
    B: 'bg-blue-100 text-blue-700 border-blue-300',
    C: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  }[g] || 'bg-gray-100 text-gray-700 border-gray-300');

  const urgencyColor = (days: number) => {
    if (days <= 5) return 'bg-red-100 text-red-700';
    if (days <= 10) return 'bg-orange-100 text-orange-700';
    return 'bg-green-100 text-green-700';
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Target className="h-7 w-7 text-primary" />
                </div>
                Buyer Requirements
              </h1>
              <p className="text-slate-500 mt-2">
                Active bulk purchase demands from verified institutional buyers
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={refresh}>
                <RefreshCw className="h-4 w-4" />
              </Button>

              <Dialog open={showPost} onOpenChange={setShowPost}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" /> Post Requirement
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" /> Post New Crop Requirement
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handlePost} className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Crop *</Label>
                        <Select value={form.crop_name} onValueChange={v => setForm({ ...form, crop_name: v })} required>
                          <SelectTrigger><SelectValue placeholder="Select crop" /></SelectTrigger>
                          <SelectContent>
                            {['Wheat', 'Rice (Basmati)', 'Rice (Common)', 'Maize', 'Soybean', 'Groundnut', 'Mustard', 'Onion', 'Tomato', 'Tur Dal', 'Chana'].map(c => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Quality Grade *</Label>
                        <Select value={form.quality_requirement} onValueChange={v => setForm({ ...form, quality_requirement: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A">Grade A – Premium</SelectItem>
                            <SelectItem value="B">Grade B – Standard</SelectItem>
                            <SelectItem value="C">Grade C – Processing</SelectItem>
                            <SelectItem value="any">Any Grade</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Volume Required (Quintals) *</Label>
                        <Input type="number" min="1" required placeholder="e.g. 500" value={form.required_volume} onChange={e => setForm({ ...form, required_volume: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Target Price (₹/Quintal) *</Label>
                        <Input type="number" min="1" required placeholder="e.g. 2400" value={form.offered_price_per_quintal} onChange={e => setForm({ ...form, offered_price_per_quintal: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Delivery Location *</Label>
                        <Input required placeholder="e.g. Mumbai, Maharashtra" value={form.delivery_location} onChange={e => setForm({ ...form, delivery_location: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Buyer Type</Label>
                        <Select value={form.buyer_type} onValueChange={v => setForm({ ...form, buyer_type: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="corporate_buyer">Corporate Buyer</SelectItem>
                            <SelectItem value="food_processor">Food Processor</SelectItem>
                            <SelectItem value="exporter">Exporter</SelectItem>
                            <SelectItem value="trader">Trader</SelectItem>
                            <SelectItem value="fpo">FPO</SelectItem>
                            <SelectItem value="retailer">Retailer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Required By Date *</Label>
                      <Input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={form.demand_end_date}
                        onChange={e => setForm({ ...form, demand_end_date: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Special Requirements</Label>
                      <Input placeholder="e.g. Moisture below 12%, organic certified..." value={form.special_requirements} onChange={e => setForm({ ...form, special_requirements: e.target.value })} />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button type="button" variant="outline" className="flex-1" onClick={() => setShowPost(false)}>Cancel</Button>
                      <Button type="submit" className="flex-1">🎯 Publish Requirement</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Stats Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Active Demands', value: filtered.length, icon: Target, color: 'text-primary' },
            { label: 'Total Volume', value: `${filtered.reduce((s, r) => s + r.required_volume, 0).toLocaleString()} qtl`, icon: Package, color: 'text-blue-600' },
            { label: 'Avg. Price', value: filtered.length ? `₹${Math.round(filtered.reduce((s, r) => s + r.offered_price_per_quintal, 0) / filtered.length).toLocaleString()}/qtl` : 'N/A', icon: IndianRupee, color: 'text-green-600' },
            { label: 'Unique Buyers', value: new Set(filtered.map(r => r.buyer_name)).size, icon: Building2, color: 'text-purple-600' },
          ].map((s, i) => (
            <Card key={i} className="text-center border-0 shadow-sm">
              <CardContent className="pt-4 pb-4">
                <s.icon className={`h-6 w-6 mx-auto mb-1 ${s.color}`} />
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search crop, buyer, or location..."
              className="pl-9 bg-white dark:bg-slate-900"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterCrop} onValueChange={setFilterCrop}>
            <SelectTrigger className="w-[160px] bg-white dark:bg-slate-900">
              <Wheat className="h-4 w-4 mr-2" /><SelectValue placeholder="All Crops" />
            </SelectTrigger>
            <SelectContent>
              {crops.map(c => <SelectItem key={c} value={c}>{c === 'all' ? 'All Crops' : c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterGrade} onValueChange={setFilterGrade}>
            <SelectTrigger className="w-[140px] bg-white dark:bg-slate-900">
              <ShieldCheck className="h-4 w-4 mr-2" /><SelectValue placeholder="All Grades" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Grades</SelectItem>
              <SelectItem value="A">Grade A</SelectItem>
              <SelectItem value="B">Grade B</SelectItem>
              <SelectItem value="C">Grade C</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Cards */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-dashed">
            <Target className="h-12 w-12 mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-medium mb-2">No Requirements Found</h3>
            <p className="text-slate-500">Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(req => {
              const days = daysLeft(req.demand_end_date);
              const bgGradient = CROP_COLORS[req.crop_name] || CROP_COLORS.default;
              return (
                <Card key={req.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 border-2 hover:-translate-y-1 bg-white dark:bg-slate-900">
                  <CardHeader className={`bg-gradient-to-br ${bgGradient} pb-4`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl font-bold">{req.crop_name}</CardTitle>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                          <Building2 className="h-3 w-3" />
                          <span className="font-medium">{req.buyer_name}</span>
                        </div>
                        <Badge variant="outline" className="mt-1 text-[10px] bg-white/70">
                          {BUYER_TYPE_LABELS[req.buyer_type] || req.buyer_type}
                        </Badge>
                      </div>
                      <Badge className={`border ${gradeColor(req.quality_requirement)}`}>
                        Grade {req.quality_requirement}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1">
                          <TrendingUp className="h-3 w-3" /> VOLUME NEEDED
                        </p>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {req.required_volume.toLocaleString()} {req.volume_unit}
                        </p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1">
                          <IndianRupee className="h-3 w-3" /> OFFERED PRICE
                        </p>
                        <p className="font-bold text-primary">
                          ₹{req.offered_price_per_quintal.toLocaleString()}/qtl
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4 text-primary/60 shrink-0" />
                        <span>Delivery: <span className="text-foreground font-medium">{req.delivery_location}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary/60 shrink-0" />
                        <span className="text-muted-foreground">Required by:</span>
                        <span className="font-medium">{new Date(req.demand_end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        <Badge className={`text-[10px] px-1.5 py-0 ${urgencyColor(days)}`}>
                          {days}d left
                        </Badge>
                      </div>
                    </div>

                    {req.special_requirements && (
                      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                        <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 mb-1">SPECIAL REQUIREMENTS</p>
                        <p className="text-xs text-amber-800 dark:text-amber-300">{req.special_requirements}</p>
                      </div>
                    )}

                    <div className="flex justify-between text-sm text-muted-foreground pt-1 border-t">
                      <span>Total value:</span>
                      <span className="font-bold text-green-600">
                        ₹{(req.offered_price_per_quintal * req.required_volume).toLocaleString()}
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="pt-0 pb-4 px-6">
                    <Button
                      className="w-full gap-2"
                      onClick={() => toast.success(`Interest registered! Go to B2B Marketplace to list a matching crop lot for "${req.crop_name}".`)}
                    >
                      <Wheat className="h-4 w-4" />
                      I Can Fulfill This
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
