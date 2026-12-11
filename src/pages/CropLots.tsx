import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Search, Filter, Plus, Wheat, ShieldCheck, Activity, Target, Calendar,
  MapPin, Scale, Droplets, Sparkles, Building2, TrendingUp, Package,
  CheckCircle2, AlertCircle, Clock, Star, Handshake, ArrowRight, RefreshCw
} from 'lucide-react';
import {
  getLots, addLot, getOffers, addOffer, acceptOffer, rejectOffer, counterOffer,
  type CropLot, type Offer,
} from '@/lib/marketplaceStore';
import { LiveAuctions } from '@/components/LiveAuctions';

export default function CropLots() {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('lots');

  // Market lots state
  const [lots, setLots] = useState<CropLot[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Dialogs
  const [showCreateLot, setShowCreateLot] = useState(false);
  const [showMakeOffer, setShowMakeOffer] = useState(false);
  const [showCounter, setShowCounter] = useState(false);
  const [selectedLot, setSelectedLot] = useState<CropLot | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forms
  const [lotForm, setLotForm] = useState({
    crop_name: '', crop_variety: '', harvest_date: '', harvest_season: 'kharif',
    quality_grade: 'A', moisture_content: '', foreign_matter_percentage: '',
    damaged_grains_percentage: '', protein_content: '', volume_available: '',
    volume_unit: 'quintal', storage_location: '', storage_type: 'farm',
    expected_price_per_quintal: '', minimum_acceptable_price: '',
    is_price_negotiable: true, transport_available: false,
  });

  const [offerForm, setOfferForm] = useState({
    offered_price_per_quintal: '', requested_volume: '',
    buyer_arranges_transport: true, delivery_location: '',
  });

  const [counterForm, setCounterForm] = useState({ counter_price: '', notes: '' });

  // ── Load data ──────────────────────────────────────────────────────────────
  const refresh = useCallback(() => {
    setLots(getLots());
    setOffers(getOffers());
  }, []);

  useEffect(() => {
    refresh();
    if (user) {
      supabase.from('profiles').select('*').eq('user_id', user.id).single()
        .then(({ data }) => setUserProfile(data));
    }
  }, [user, refresh]);

  // ── Derived state ──────────────────────────────────────────────────────────
  const isFarmer = !userProfile || userProfile?.user_type === 'farmer' || userProfile?.user_type === 'fpo';
  const isBuyer = userProfile?.user_type === 'corporate_buyer' || userProfile?.user_type === 'institutional_buyer' || userProfile?.user_type === 'buyer';

  const filteredLots = lots
    .filter(l => l.status === 'active')
    .filter(l => {
      const q = searchQuery.toLowerCase();
      return l.crop_name.toLowerCase().includes(q) || l.storage_location.toLowerCase().includes(q);
    })
    .filter(l => selectedGrade === 'all' || l.quality_grade === selectedGrade)
    .sort((a, b) => {
      if (sortBy === 'lowest_price') return (a.expected_price_per_quintal || 0) - (b.expected_price_per_quintal || 0);
      if (sortBy === 'highest_price') return (b.expected_price_per_quintal || 0) - (a.expected_price_per_quintal || 0);
      if (sortBy === 'largest_qty') return b.volume_available - a.volume_available;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const myLots = lots.filter(l => l.seller_id === user?.id);

  // Offers visible to current user
  const myOffers = offers.filter(o => o.buyer_id === user?.id);
  const offersOnMyLots = offers.filter(o => o.lot_seller_id === user?.id);
  const pendingNegotiations = [...myOffers, ...offersOnMyLots].filter(
    (o, i, arr) => arr.findIndex(x => x.id === o.id) === i // deduplicate
  );

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleCreateLot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please login first'); return; }
    if (!lotForm.crop_name || !lotForm.harvest_date || !lotForm.volume_available || !lotForm.storage_location) {
      toast.error('Please fill all required fields'); return;
    }
    setIsSubmitting(true);
    try {
      addLot({
        seller_id: user.id,
        seller_name: userProfile?.full_name || user.email || 'Farmer',
        seller_type: (userProfile?.user_type === 'fpo' ? 'fpo' : 'farmer'),
        crop_name: lotForm.crop_name,
        crop_variety: lotForm.crop_variety || undefined,
        harvest_date: lotForm.harvest_date,
        harvest_season: lotForm.harvest_season,
        quality_grade: lotForm.quality_grade as 'A' | 'B' | 'C' | 'D',
        moisture_content: lotForm.moisture_content ? parseFloat(lotForm.moisture_content) : undefined,
        foreign_matter_percentage: lotForm.foreign_matter_percentage ? parseFloat(lotForm.foreign_matter_percentage) : undefined,
        damaged_grains_percentage: lotForm.damaged_grains_percentage ? parseFloat(lotForm.damaged_grains_percentage) : undefined,
        protein_content: lotForm.protein_content ? parseFloat(lotForm.protein_content) : undefined,
        volume_available: parseFloat(lotForm.volume_available),
        volume_unit: lotForm.volume_unit,
        storage_location: lotForm.storage_location,
        storage_type: lotForm.storage_type,
        expected_price_per_quintal: lotForm.expected_price_per_quintal ? parseFloat(lotForm.expected_price_per_quintal) : undefined,
        minimum_acceptable_price: lotForm.minimum_acceptable_price ? parseFloat(lotForm.minimum_acceptable_price) : undefined,
        is_price_negotiable: lotForm.is_price_negotiable,
        transport_available: lotForm.transport_available,
        status: 'active',
      });
      toast.success('Crop lot listed successfully! 🌾');
      setShowCreateLot(false);
      setLotForm({
        crop_name: '', crop_variety: '', harvest_date: '', harvest_season: 'kharif',
        quality_grade: 'A', moisture_content: '', foreign_matter_percentage: '',
        damaged_grains_percentage: '', protein_content: '', volume_available: '',
        volume_unit: 'quintal', storage_location: '', storage_type: 'farm',
        expected_price_per_quintal: '', minimum_acceptable_price: '',
        is_price_negotiable: true, transport_available: false,
      });
      refresh();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create lot');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMakeOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedLot) { toast.error('Please login and select a lot'); return; }
    if (!offerForm.offered_price_per_quintal || !offerForm.requested_volume || !offerForm.delivery_location) {
      toast.error('Please fill all required fields'); return;
    }
    setIsSubmitting(true);
    try {
      addOffer({
        lot_id: selectedLot.id,
        lot_crop_name: selectedLot.crop_name,
        lot_seller_id: selectedLot.seller_id,
        lot_seller_name: selectedLot.seller_name,
        buyer_id: user.id,
        buyer_name: userProfile?.business_name || userProfile?.full_name || user.email || 'Buyer',
        offered_price_per_quintal: parseFloat(offerForm.offered_price_per_quintal),
        requested_volume: parseFloat(offerForm.requested_volume),
        buyer_arranges_transport: offerForm.buyer_arranges_transport,
        delivery_location: offerForm.delivery_location,
        offer_valid_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      });
      toast.success('Offer sent to farmer! 📨');
      setShowMakeOffer(false);
      setOfferForm({ offered_price_per_quintal: '', requested_volume: '', buyer_arranges_transport: true, delivery_location: '' });
      refresh();
      setActiveTab('negotiations');
    } catch (err: any) {
      toast.error(err.message || 'Failed to send offer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptOffer = (offer: Offer) => {
    const tx = acceptOffer(offer.id);
    if (tx) {
      toast.success('Offer accepted! Transaction created. 🎉');
      refresh();
      setActiveTab('negotiations');
    }
  };

  const handleRejectOffer = (offer: Offer) => {
    rejectOffer(offer.id);
    toast.error('Offer rejected.');
    refresh();
  };

  const handleCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOffer || !counterForm.counter_price) return;
    counterOffer(selectedOffer.id, parseFloat(counterForm.counter_price), counterForm.notes);
    toast.success('Counter offer sent!');
    setShowCounter(false);
    setCounterForm({ counter_price: '', notes: '' });
    refresh();
  };

  // ── UI Helpers ─────────────────────────────────────────────────────────────
  const gradeColor = (g: string) => ({
    A: 'bg-green-100 text-green-700 border-green-300',
    B: 'bg-blue-100 text-blue-700 border-blue-300',
    C: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    D: 'bg-red-100 text-red-700 border-red-300',
  }[g] || 'bg-gray-100 text-gray-700 border-gray-300');

  const statusColor = (s: string) => ({
    active: 'bg-green-600', pending_verification: 'bg-yellow-600',
    reserved: 'bg-purple-600', sold: 'bg-gray-600',
  }[s] || 'bg-slate-600');

  const offerStatusColor = (s: string) => ({
    pending: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    counter_offered: 'bg-blue-100 text-blue-700',
    completed: 'bg-emerald-100 text-emerald-700',
  }[s] || 'bg-gray-100 text-gray-700');

  // ── JSX ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">

        {/* Page Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">B2B Crop Marketplace</h1>
            </div>
            <p className="text-muted-foreground">
              Farmer/FPO lists lots → Buyers make offers → Negotiate → Complete transaction
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={refresh} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
            {(isFarmer || !user) && (
              <Dialog open={showCreateLot} onOpenChange={setShowCreateLot}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    List Crop Lot
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Wheat className="h-5 w-5 text-primary" /> List Your Crop Lot
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateLot} className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Crop Name *</Label>
                        <Select value={lotForm.crop_name} onValueChange={v => setLotForm({ ...lotForm, crop_name: v })} required>
                          <SelectTrigger><SelectValue placeholder="Select crop" /></SelectTrigger>
                          <SelectContent>
                            {['Wheat', 'Rice (Basmati)', 'Rice (Common)', 'Maize', 'Soybean', 'Groundnut', 'Mustard', 'Onion', 'Tomato', 'Tur Dal', 'Chana'].map(c => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Variety</Label>
                        <Input placeholder="e.g., Sharbati, Lokwan" value={lotForm.crop_variety} onChange={e => setLotForm({ ...lotForm, crop_variety: e.target.value })} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Harvest Date *</Label>
                        <Input type="date" required value={lotForm.harvest_date} onChange={e => setLotForm({ ...lotForm, harvest_date: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Season</Label>
                        <Select value={lotForm.harvest_season} onValueChange={v => setLotForm({ ...lotForm, harvest_season: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="kharif">Kharif</SelectItem>
                            <SelectItem value="rabi">Rabi</SelectItem>
                            <SelectItem value="summer">Summer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="bg-muted/50 p-4 rounded-lg">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-primary" /> Quality Specifications
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Quality Grade *</Label>
                          <Select value={lotForm.quality_grade} onValueChange={v => setLotForm({ ...lotForm, quality_grade: v })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="A">Grade A – Premium</SelectItem>
                              <SelectItem value="B">Grade B – Standard</SelectItem>
                              <SelectItem value="C">Grade C – Fair</SelectItem>
                              <SelectItem value="D">Grade D – Basic</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Moisture Content (%)</Label>
                          <Input type="number" step="0.1" min="0" max="25" placeholder="e.g. 12.5" value={lotForm.moisture_content} onChange={e => setLotForm({ ...lotForm, moisture_content: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Foreign Matter (%)</Label>
                          <Input type="number" step="0.1" min="0" max="10" placeholder="e.g. 1.5" value={lotForm.foreign_matter_percentage} onChange={e => setLotForm({ ...lotForm, foreign_matter_percentage: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Damaged Grains (%)</Label>
                          <Input type="number" step="0.1" min="0" max="10" placeholder="e.g. 2.0" value={lotForm.damaged_grains_percentage} onChange={e => setLotForm({ ...lotForm, damaged_grains_percentage: e.target.value })} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Volume Available * (Quintals)</Label>
                        <Input type="number" min="1" required placeholder="e.g. 500" value={lotForm.volume_available} onChange={e => setLotForm({ ...lotForm, volume_available: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Storage Location *</Label>
                        <Input required placeholder="e.g. Nashik, Maharashtra" value={lotForm.storage_location} onChange={e => setLotForm({ ...lotForm, storage_location: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Expected Price (₹/Quintal)</Label>
                        <Input type="number" min="0" placeholder="e.g. 2500" value={lotForm.expected_price_per_quintal} onChange={e => setLotForm({ ...lotForm, expected_price_per_quintal: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Minimum Acceptable Price (₹/qtl)</Label>
                        <Input type="number" min="0" placeholder="e.g. 2300" value={lotForm.minimum_acceptable_price} onChange={e => setLotForm({ ...lotForm, minimum_acceptable_price: e.target.value })} />
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={lotForm.is_price_negotiable} onChange={e => setLotForm({ ...lotForm, is_price_negotiable: e.target.checked })} className="rounded" />
                        <span className="text-sm">Price negotiable</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={lotForm.transport_available} onChange={e => setLotForm({ ...lotForm, transport_available: e.target.checked })} className="rounded" />
                        <span className="text-sm">Transport available</span>
                      </label>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button type="button" variant="outline" onClick={() => setShowCreateLot(false)} className="flex-1">Cancel</Button>
                      <Button type="submit" disabled={isSubmitting} className="flex-1">
                        {isSubmitting ? 'Listing...' : '🌾 List Lot'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="lots" className="gap-2"><Package className="h-4 w-4" /> Market Lots <Badge variant="secondary" className="ml-1">{filteredLots.length}</Badge></TabsTrigger>
            <TabsTrigger value="my-lots" className="gap-2"><Scale className="h-4 w-4" /> My Lots <Badge variant="secondary" className="ml-1">{myLots.length}</Badge></TabsTrigger>
            <TabsTrigger value="negotiations" className="gap-2"><Handshake className="h-4 w-4" /> Negotiations <Badge variant="secondary" className="ml-1">{pendingNegotiations.filter(o => o.status === 'pending' || o.status === 'counter_offered').length}</Badge></TabsTrigger>
            <TabsTrigger value="auctions" className="gap-2"><Activity className="h-4 w-4" /> Live Auctions</TabsTrigger>
          </TabsList>

          {/* ── Market Lots Tab ── */}
          <TabsContent value="lots">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search crops, locations..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
              </div>
              <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                <SelectTrigger className="w-[160px]"><Filter className="h-4 w-4 mr-2" /><SelectValue placeholder="Grade" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grades</SelectItem>
                  <SelectItem value="A">Grade A</SelectItem>
                  <SelectItem value="B">Grade B</SelectItem>
                  <SelectItem value="C">Grade C</SelectItem>
                  <SelectItem value="D">Grade D</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]"><TrendingUp className="h-4 w-4 mr-2" /><SelectValue placeholder="Sort by" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="lowest_price">Lowest Price</SelectItem>
                  <SelectItem value="highest_price">Highest Price</SelectItem>
                  <SelectItem value="largest_qty">Largest Quantity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filteredLots.length === 0 ? (
              <div className="text-center py-16 bg-muted/30 rounded-xl border-2 border-dashed">
                <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Active Lots</h3>
                <p className="text-muted-foreground mb-4">Farmers haven't listed any lots yet.</p>
                {isFarmer && <Button onClick={() => setShowCreateLot(true)}>List Your First Lot</Button>}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLots.map(lot => (
                  <Card key={lot.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 border-2">
                    <CardHeader className="pb-3 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">{lot.crop_name}</CardTitle>
                          {lot.crop_variety && <p className="text-sm text-muted-foreground">{lot.crop_variety}</p>}
                        </div>
                        <Badge className={`${gradeColor(lot.quality_grade)} border`}>Grade {lot.quality_grade}</Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <Building2 className="h-3 w-3" />
                        <span>{lot.seller_name}</span>
                        <Badge className={`${statusColor(lot.status)} text-white text-[10px] px-1.5 py-0`}>
                          {lot.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        {lot.moisture_content && (
                          <div className="flex items-center gap-1 text-xs"><Droplets className="h-3 w-3 text-blue-500" /> Moisture: {lot.moisture_content}%</div>
                        )}
                        {lot.protein_content && (
                          <div className="flex items-center gap-1 text-xs"><Sparkles className="h-3 w-3 text-purple-500" /> Protein: {lot.protein_content}%</div>
                        )}
                        {lot.foreign_matter_percentage !== undefined && (
                          <div className="flex items-center gap-1 text-xs"><AlertCircle className="h-3 w-3 text-orange-500" /> Foreign: {lot.foreign_matter_percentage}%</div>
                        )}
                        {lot.damaged_grains_percentage !== undefined && (
                          <div className="flex items-center gap-1 text-xs"><Activity className="h-3 w-3 text-red-500" /> Damaged: {lot.damaged_grains_percentage}%</div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Volume</span>
                          <span className="font-semibold">{lot.volume_available} {lot.volume_unit}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" /> {lot.storage_location}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" /> Harvested: {new Date(lot.harvest_date).toLocaleDateString()}
                        </div>
                      </div>

                      {lot.expected_price_per_quintal && (
                        <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Expected Price</span>
                            <span className="font-bold text-lg text-green-600">₹{lot.expected_price_per_quintal.toLocaleString()}/qtl</span>
                          </div>
                          {lot.minimum_acceptable_price && (
                            <p className="text-xs text-muted-foreground mt-1">Min: ₹{lot.minimum_acceptable_price.toLocaleString()}/qtl</p>
                          )}
                          {lot.is_price_negotiable && <Badge variant="outline" className="text-xs mt-1">Negotiable</Badge>}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="border-t pt-3">
                      {lot.seller_id !== user?.id ? (
                        <Button
                          className="w-full gap-2"
                          disabled={lot.status !== 'active'}
                          onClick={() => { setSelectedLot(lot); setShowMakeOffer(true); }}
                        >
                          <Handshake className="h-4 w-4" /> Make Offer
                        </Button>
                      ) : (
                        <Badge variant="secondary" className="w-full justify-center py-2">Your Lot</Badge>
                      )}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ── My Lots Tab ── */}
          <TabsContent value="my-lots">
            {myLots.length === 0 ? (
              <div className="text-center py-16 bg-muted/30 rounded-xl border-2 border-dashed">
                <Wheat className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Lots Listed</h3>
                <p className="text-muted-foreground mb-4">List your first crop lot to start receiving offers from buyers.</p>
                <Button onClick={() => setShowCreateLot(true)}>List Crop Lot</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myLots.map(lot => {
                  const lotOffers = offers.filter(o => o.lot_id === lot.id);
                  const pendingCount = lotOffers.filter(o => o.status === 'pending').length;
                  return (
                    <Card key={lot.id} className="border-2 overflow-hidden">
                      <CardHeader className="pb-3 bg-muted/30">
                        <div className="flex justify-between">
                          <CardTitle>{lot.crop_name}</CardTitle>
                          <Badge className={`${statusColor(lot.status)} text-white`}>{lot.status.replace('_', ' ')}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{lot.volume_available} qtl • {lot.storage_location}</p>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Grade</span>
                          <Badge className={`${gradeColor(lot.quality_grade)} border`}>Grade {lot.quality_grade}</Badge>
                        </div>
                        {lot.expected_price_per_quintal && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Your Price</span>
                            <span className="font-bold text-green-600">₹{lot.expected_price_per_quintal.toLocaleString()}/qtl</span>
                          </div>
                        )}
                        {pendingCount > 0 && (
                          <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                              🔔 {pendingCount} pending offer{pendingCount > 1 ? 's' : ''}
                            </p>
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="border-t pt-3">
                        <Button variant="outline" className="w-full" onClick={() => setActiveTab('negotiations')}>
                          View Offers ({lotOffers.length})
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ── Negotiations Tab ── */}
          <TabsContent value="negotiations">
            {pendingNegotiations.length === 0 ? (
              <div className="text-center py-16 bg-muted/30 rounded-xl border-2 border-dashed">
                <Handshake className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Active Negotiations</h3>
                <p className="text-muted-foreground">Offers made on lots will appear here for negotiation.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingNegotiations.map(offer => {
                  const isSellerView = offer.lot_seller_id === user?.id;
                  const isBuyerView = offer.buyer_id === user?.id;
                  const canAct = (isSellerView && (offer.status === 'pending')) ||
                    (isBuyerView && offer.status === 'counter_offered');

                  return (
                    <Card key={offer.id} className="border-2">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <Wheat className="h-5 w-5 text-primary" />
                              {offer.lot_crop_name}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">
                              {isSellerView ? `Offer from: ${offer.buyer_name}` : `Your offer to: ${offer.lot_seller_name}`}
                            </p>
                          </div>
                          <Badge className={offerStatusColor(offer.status)}>
                            {offer.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Offered Price</p>
                            <p className="font-bold text-primary text-lg">₹{offer.offered_price_per_quintal}/qtl</p>
                          </div>
                          {offer.counter_price && (
                            <div>
                              <p className="text-xs text-muted-foreground">Counter Price</p>
                              <p className="font-bold text-blue-600 text-lg">₹{offer.counter_price}/qtl</p>
                            </div>
                          )}
                          <div>
                            <p className="text-xs text-muted-foreground">Volume</p>
                            <p className="font-semibold">{offer.requested_volume} qtl</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Delivery</p>
                            <p className="font-semibold text-sm">{offer.delivery_location}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Total Value</p>
                            <p className="font-bold text-green-600">
                              ₹{((offer.counter_price || offer.offered_price_per_quintal) * offer.requested_volume).toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Round</p>
                            <p className="font-semibold">#{offer.negotiation_round}</p>
                          </div>
                        </div>
                        {offer.negotiation_notes && (
                          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-sm">
                            <p className="font-medium mb-1">Seller's Note:</p>
                            <p className="text-muted-foreground">{offer.negotiation_notes}</p>
                          </div>
                        )}
                        {offer.status === 'accepted' && (
                          <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg flex items-center gap-2 text-green-700">
                            <CheckCircle2 className="h-5 w-5" />
                            <div>
                              <p className="font-semibold">Deal Accepted!</p>
                              <p className="text-sm">A transaction has been created. View it in the <Link to="/transactions" className="underline font-medium">Transactions</Link> tab.</p>
                            </div>
                          </div>
                        )}
                        {offer.status === 'rejected' && (
                          <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg flex items-center gap-2 text-red-700">
                            <AlertCircle className="h-5 w-5" />
                            <p className="font-semibold">Offer Rejected by Seller</p>
                          </div>
                        )}
                      </CardContent>
                      {canAct && (
                        <CardFooter className="border-t pt-3 gap-3">
                          {/* Seller actions on pending offer */}
                          {isSellerView && offer.status === 'pending' && (
                            <>
                              <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleAcceptOffer(offer)}>
                                <CheckCircle2 className="h-4 w-4 mr-2" /> Accept
                              </Button>
                              <Button variant="outline" className="flex-1" onClick={() => { setSelectedOffer(offer); setShowCounter(true); }}>
                                Counter Offer
                              </Button>
                              <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleRejectOffer(offer)}>
                                Reject
                              </Button>
                            </>
                          )}
                          {/* Buyer actions on counter offer */}
                          {isBuyerView && offer.status === 'counter_offered' && (
                            <>
                              <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleAcceptOffer(offer)}>
                                <CheckCircle2 className="h-4 w-4 mr-2" /> Accept Counter (₹{offer.counter_price}/qtl)
                              </Button>
                              <Button variant="outline" className="flex-1 text-red-600" onClick={() => handleRejectOffer(offer)}>
                                Decline
                              </Button>
                            </>
                          )}
                        </CardFooter>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ── Live Auctions Tab ── */}
          <TabsContent value="auctions">
            <LiveAuctions />
          </TabsContent>
        </Tabs>
      </main>
      <Footer />

      {/* Make Offer Dialog */}
      <Dialog open={showMakeOffer} onOpenChange={setShowMakeOffer}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Handshake className="h-5 w-5 text-primary" /> Make Digital Offer
            </DialogTitle>
          </DialogHeader>
          {selectedLot && (
            <div className="mb-4 p-3 bg-muted rounded-lg text-sm">
              <p className="font-semibold">{selectedLot.crop_name} – Grade {selectedLot.quality_grade}</p>
              <p className="text-muted-foreground">{selectedLot.volume_available} qtl • {selectedLot.storage_location}</p>
              {selectedLot.expected_price_per_quintal && (
                <p className="mt-1">Seller asks: <span className="font-bold text-green-600">₹{selectedLot.expected_price_per_quintal.toLocaleString()}/qtl</span></p>
              )}
            </div>
          )}
          <form onSubmit={handleMakeOffer} className="space-y-4">
            <div className="space-y-2">
              <Label>Your Offer (₹/Quintal) *</Label>
              <Input type="number" min="0" required placeholder="Enter your bid price" value={offerForm.offered_price_per_quintal} onChange={e => setOfferForm({ ...offerForm, offered_price_per_quintal: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Volume Required (Quintals) *</Label>
              <Input type="number" min="1" max={selectedLot?.volume_available} required placeholder={`Max: ${selectedLot?.volume_available}`} value={offerForm.requested_volume} onChange={e => setOfferForm({ ...offerForm, requested_volume: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Delivery Location *</Label>
              <Input required placeholder="e.g., Mumbai, Maharashtra" value={offerForm.delivery_location} onChange={e => setOfferForm({ ...offerForm, delivery_location: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={offerForm.buyer_arranges_transport} onChange={e => setOfferForm({ ...offerForm, buyer_arranges_transport: e.target.checked })} />
              <span className="text-sm">I will arrange transport</span>
            </label>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setShowMakeOffer(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? 'Sending...' : 'Send Offer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Counter Offer Dialog */}
      <Dialog open={showCounter} onOpenChange={setShowCounter}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Counter Offer</DialogTitle>
          </DialogHeader>
          {selectedOffer && (
            <p className="text-sm text-muted-foreground mb-4">
              Buyer offered ₹{selectedOffer.offered_price_per_quintal}/qtl for {selectedOffer.requested_volume} qtl.
            </p>
          )}
          <form onSubmit={handleCounter} className="space-y-4">
            <div className="space-y-2">
              <Label>Your Counter Price (₹/Quintal) *</Label>
              <Input type="number" min="0" required placeholder="Enter your counter price" value={counterForm.counter_price} onChange={e => setCounterForm({ ...counterForm, counter_price: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Note to Buyer</Label>
              <Input placeholder="e.g., Price includes loading charges" value={counterForm.notes} onChange={e => setCounterForm({ ...counterForm, notes: e.target.value })} />
            </div>
            <div className="flex gap-3">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setShowCounter(false)}>Cancel</Button>
              <Button type="submit" className="flex-1">Send Counter</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}