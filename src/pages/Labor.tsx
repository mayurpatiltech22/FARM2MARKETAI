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
import { Search, MapPin, Loader2, Warehouse, Plus, IndianRupee, ShieldCheck, Snowflake, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StorageWarehousing() {
  const [facilities, setFacilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newStorage, setNewStorage] = useState({
    warehouse_name: '',
    location: '',
    capacity_quintals: '',
    price_per_quintal_per_month: '',
    facility_type: 'Standard'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchFacilities();
  }, [user]);

  const fetchFacilities = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('storage_availability')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setFacilities(data || []);
    }
    
    setLoading(false);
  };

  const handleListStorage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to list a storage facility');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('storage_availability')
        .insert({
          provider_id: user.id,
          warehouse_name: newStorage.warehouse_name,
          location: newStorage.location,
          capacity_quintals: parseFloat(newStorage.capacity_quintals),
          available_quintals: parseFloat(newStorage.capacity_quintals),
          price_per_quintal_per_month: parseFloat(newStorage.price_per_quintal_per_month),
          status: 'active'
        });

      if (error) throw error;

      toast.success('Storage facility listed successfully!');
      setIsDialogOpen(false);
      fetchFacilities();
      setNewStorage({
        warehouse_name: '',
        location: '',
        capacity_quintals: '',
        price_per_quintal_per_month: '',
        facility_type: 'Standard'
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to list storage');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredFacilities = facilities.filter(fac => {
    return fac.warehouse_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           fac.location.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <Warehouse className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Institutional Storage & Warehousing</h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl">
              Find and book verified cold storage and secure warehouses for your agricultural commodities.
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-md hover:shadow-lg transition-all gap-2 bg-indigo-600 hover:bg-indigo-700">
                <Plus className="h-5 w-5" />
                List Storage Facility
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-white dark:bg-slate-900">
              <DialogHeader>
                <DialogTitle className="text-xl flex items-center gap-2">
                  <Warehouse className="h-5 w-5 text-indigo-600" />
                  Register Warehouse
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleListStorage} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Warehouse Name</Label>
                  <Input
                    placeholder="e.g. Apex Cold Storage"
                    value={newStorage.warehouse_name}
                    onChange={(e) => setNewStorage({ ...newStorage, warehouse_name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input
                    placeholder="e.g. Nashik Industrial Area"
                    value={newStorage.location}
                    onChange={(e) => setNewStorage({ ...newStorage, location: e.target.value })}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Total Capacity (q)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 5000"
                      value={newStorage.capacity_quintals}
                      onChange={(e) => setNewStorage({ ...newStorage, capacity_quintals: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Price (₹/q/mo)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 150"
                      value={newStorage.price_per_quintal_per_month}
                      onChange={(e) => setNewStorage({ ...newStorage, price_per_quintal_per_month: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                  List Facility
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by warehouse name or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          </div>
        ) : filteredFacilities.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed">
            <Warehouse className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-medium text-slate-600 mb-2">No storage facilities found</h3>
            <p className="text-slate-500">List your storage facility to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredFacilities.map((fac, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  key={fac.id}
                >
                  <Card className="h-full flex flex-col border-2 overflow-hidden hover:shadow-lg transition-all bg-white dark:bg-slate-900">
                    <CardHeader className="pb-3 border-b bg-slate-50 dark:bg-slate-800/50">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {fac.warehouse_name}
                          </CardTitle>
                          <div className="flex items-center gap-1 mt-1 text-sm text-slate-500">
                            <MapPin className="h-4 w-4" /> {fac.location}
                          </div>
                        </div>
                        <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-indigo-200">
                          Verified
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 pt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-xs uppercase font-semibold text-slate-500">Available Space</p>
                          <p className="font-bold text-lg text-slate-900 dark:text-white">{fac.available_quintals} <span className="text-sm font-normal text-slate-500">q</span></p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs uppercase font-semibold text-slate-500">Rate (Per Mo.)</p>
                          <p className="font-bold text-lg text-indigo-600">₹{fac.price_per_quintal_per_month}<span className="text-sm font-normal text-indigo-600/70">/q</span></p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3" /> Secure
                        </Badge>
                        <Badge variant="outline" className="bg-cyan-50 text-cyan-700 border-cyan-200 flex items-center gap-1">
                          <Snowflake className="h-3 w-3" /> Cold Storage Available
                        </Badge>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 pb-4 px-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
                      <Button className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
                        Request Booking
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
