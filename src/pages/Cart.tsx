import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Briefcase, Handshake, CheckCircle2, XCircle, ArrowRight, UserCircle, Scale, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function Cart() {
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    
    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user!.id)
      .single();
      
    setUserProfile(profile);

    // Fetch offers where user is buyer OR user is the seller of the lot
    const { data, error } = await supabase
      .from('digital_offers')
      .select(`
        *,
        buyer:profiles!digital_offers_buyer_id_fkey(business_name, full_name),
        lot:crop_lots(crop_name, volume_available, seller_id, quality_grade, expected_price_per_quintal, profiles!crop_lots_seller_id_fkey(business_name, full_name))
      `)
      .or(`buyer_id.eq.${user!.id},lot.seller_id.eq.${user!.id}`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setOffers(data || []);
    }
    
    setLoading(false);
  };

  const handleOfferAction = async (offerId: string, action: 'accepted' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('digital_offers')
        .update({ status: action })
        .eq('id', offerId);

      if (error) throw error;
      
      toast.success(`Offer ${action} successfully!`);
      
      // If accepted, we should theoretically create a transaction, but let's just update the UI for now.
      if (action === 'accepted') {
        const offer = offers.find(o => o.id === offerId);
        if (offer) {
          await supabase.from('transactions').insert({
            offer_id: offerId,
            buyer_id: offer.buyer_id,
            seller_id: offer.lot.seller_id,
            lot_id: offer.lot_id,
            total_amount: offer.offer_price_per_quintal * offer.lot.volume_available,
            status: 'payment_pending'
          });
          toast.success('Transaction created. Awaiting payment.');
        }
      }

      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update offer');
    }
  };

  const isSeller = (offer: any) => offer.lot.seller_id === user?.id;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Handshake className="h-8 w-8 text-primary" />
            Negotiation & Bidding Desk
          </h1>
          <p className="text-slate-500 mt-2">Manage active offers, negotiate prices, and finalize deals.</p>
        </div>

        {offers.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed">
            <Briefcase className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-medium text-slate-600 mb-2">No active negotiations</h3>
            <p className="text-slate-500">You have not sent or received any digital offers yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map(offer => {
              const userIsSeller = isSeller(offer);
              const counterpartyName = userIsSeller 
                ? (offer.buyer.business_name || offer.buyer.full_name) 
                : (offer.lot.profiles.business_name || offer.lot.profiles.full_name);

              return (
                <Card key={offer.id} className="border-2 overflow-hidden shadow-sm bg-white dark:bg-slate-900">
                  <CardHeader className="bg-slate-50 dark:bg-slate-800/50 pb-3 border-b">
                    <div className="flex justify-between items-start">
                      <div>
                        <Badge variant="outline" className="mb-2 bg-white dark:bg-slate-800">
                          {userIsSeller ? 'Received Offer' : 'Sent Offer'}
                        </Badge>
                        <CardTitle className="text-lg">{offer.lot.crop_name}</CardTitle>
                        <div className="text-sm font-medium text-slate-500 flex items-center gap-1 mt-1">
                          <UserCircle className="h-4 w-4" />
                          {userIsSeller ? 'From: ' : 'To: '} {counterpartyName}
                        </div>
                      </div>
                      <Badge 
                        className={`
                          ${offer.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                            offer.status === 'accepted' ? 'bg-green-100 text-green-700' : 
                            'bg-red-100 text-red-700'}
                        `}
                      >
                        {offer.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs uppercase font-semibold text-slate-500">Offer Price</p>
                        <p className="font-bold text-lg text-primary">₹{offer.offer_price_per_quintal}/q</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs uppercase font-semibold text-slate-500">Total Volume</p>
                        <p className="font-bold text-lg">{offer.lot.volume_available} q</p>
                      </div>
                    </div>
                    
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">Total Value:</span>
                      <span className="font-bold text-lg">₹{(offer.offer_price_per_quintal * offer.lot.volume_available).toLocaleString()}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      Valid until: {new Date(offer.valid_until).toLocaleDateString()}
                    </div>
                  </CardContent>
                  
                  {offer.status === 'pending' && userIsSeller && (
                    <CardFooter className="pt-0 flex gap-2">
                      <Button 
                        className="flex-1 bg-green-600 hover:bg-green-700" 
                        onClick={() => handleOfferAction(offer.id, 'accepted')}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Accept
                      </Button>
                      <Button 
                        variant="destructive" 
                        className="flex-1"
                        onClick={() => handleOfferAction(offer.id, 'rejected')}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </CardFooter>
                  )}
                  {offer.status === 'pending' && !userIsSeller && (
                    <CardFooter className="pt-0">
                      <Button variant="outline" className="w-full" disabled>
                        Awaiting Seller Response...
                      </Button>
                    </CardFooter>
                  )}
                  {offer.status === 'accepted' && (
                    <CardFooter className="pt-0">
                      <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => window.location.href = '/orders'}>
                        View Transaction <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </CardFooter>
                  )}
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
