import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Search, MapPin, Loader2, Truck, Plus, Route, IndianRupee, Clock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LogisticsCoordination() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // New Request Form State
  const [newRequest, setNewRequest] = useState({
    pickup_location: '',
    drop_location: '',
    distance_km: '',
    vehicle_type: 'truck_10t',
    expected_cost: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchRequests();
  }, [user]);

  const fetchRequests = async () => {
    setLoading(true);
    // Fetch all active transport requests
    const { data, error } = await supabase
      .from('transport_requests')
      .select('*, buyer:profiles!transport_requests_buyer_id_fkey(business_name, full_name)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setRequests(data || []);
    }
    
    setLoading(false);
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to create a request');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('transport_requests')
        .insert({
          buyer_id: user.id, // using buyer_id as the requester for demo
          pickup_location: newRequest.pickup_location,
          drop_location: newRequest.drop_location,
          cost: parseFloat(newRequest.expected_cost),
          status: 'pending'
        });

      if (error) throw error;

      toast.success('Transport request created successfully!');
      setIsDialogOpen(false);
      fetchRequests();
      setNewRequest({
        pickup_location: '',
        drop_location: '',
        distance_km: '',
        vehicle_type: 'truck_10t',
        expected_cost: ''
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to create request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRequests = requests.filter(req => {
    return req.pickup_location.toLowerCase().includes(searchQuery.toLowerCase()) ||
           req.drop_location.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Truck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Logistics Coordination</h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl">
              Connect with verified transport providers to move your commodity lots safely and efficiently.
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-md hover:shadow-lg transition-all gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="h-5 w-5" />
                Post Transport Request
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-white dark:bg-slate-900">
              <DialogHeader>
                <DialogTitle className="text-xl flex items-center gap-2">
                  <Route className="h-5 w-5 text-blue-600" />
                  New Logistics Request
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateRequest} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Pickup Location</Label>
                  <Input
                    placeholder="e.g. Warehouse A, Indore"
                    value={newRequest.pickup_location}
                    onChange={(e) => setNewRequest({ ...newRequest, pickup_location: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Drop Location</Label>
                  <Input
                    placeholder="e.g. Processing Plant, Mumbai"
                    value={newRequest.drop_location}
                    onChange={(e) => setNewRequest({ ...newRequest, drop_location: e.target.value })}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Distance (km)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 500"
                      value={newRequest.distance_km}
                      onChange={(e) => setNewRequest({ ...newRequest, distance_km: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Expected Budget (₹)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 15000"
                      value={newRequest.expected_cost}
                      onChange={(e) => setNewRequest({ ...newRequest, expected_cost: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full mt-6 bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Publish Request
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search routes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed">
            <Truck className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-medium text-slate-600 mb-2">No active logistics requests</h3>
            <p className="text-slate-500">Post a new request to find transport providers.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredRequests.map((req, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  key={req.id}
                >
                  <Card className="h-full flex flex-col border-2 overflow-hidden hover:shadow-lg transition-all bg-white dark:bg-slate-900">
                    <CardHeader className="pb-3 border-b bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex justify-between items-start">
                        <div>
                          <Badge variant="outline" className="mb-2 bg-blue-50 text-blue-700 border-blue-200">
                            ID: {req.id.substring(0, 8).toUpperCase()}
                          </Badge>
                          <CardTitle className="text-base flex flex-col gap-2 mt-1">
                            <span className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-slate-400" /> {req.pickup_location}
                            </span>
                            <span className="flex items-center gap-2 text-slate-400">
                              <Route className="h-4 w-4" /> To
                            </span>
                            <span className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-blue-600" /> {req.drop_location}
                            </span>
                          </CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 pt-4 space-y-4">
                      <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border">
                        <span className="text-sm font-medium text-slate-500">Budget</span>
                        <span className="font-bold text-lg text-blue-600">₹{req.cost?.toLocaleString() || 'Negotiable'}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <Clock className="h-4 w-4" />
                        Posted: {new Date(req.created_at).toLocaleDateString()}
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 pb-4 px-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
                      <Button className="w-full mt-4 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
                        Provide Quote
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
