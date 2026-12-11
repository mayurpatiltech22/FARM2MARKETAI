import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Package, AlertTriangle, CreditCard, CheckCircle2, Truck, ShieldCheck, MapPin } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_STEPS = [
  { id: 'payment_pending', label: 'Payment Pending', icon: CreditCard },
  { id: 'quality_check', label: 'Quality Check', icon: ShieldCheck },
  { id: 'in_transit', label: 'In Transit', icon: Truck },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
];

export default function Orders() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  
  const [disputeText, setDisputeText] = useState('');
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);

  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user]);

  const fetchTransactions = async () => {
    setLoading(true);
    
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        buyer:profiles!transactions_buyer_id_fkey(business_name, full_name),
        seller:profiles!transactions_seller_id_fkey(business_name, full_name),
        lot:crop_lots(crop_name, storage_location)
      `)
      .or(`buyer_id.eq.${user!.id},seller_id.eq.${user!.id}`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setTransactions(data || []);
    }
    
    setLoading(false);
  };

  const advanceTransactionStatus = async (transactionId: string, currentStatus: string) => {
    const currentIndex = STATUS_STEPS.findIndex(s => s.id === currentStatus);
    if (currentIndex === -1 || currentIndex === STATUS_STEPS.length - 1) return;
    
    const nextStatus = STATUS_STEPS[currentIndex + 1].id;
    
    try {
      const { error } = await supabase
        .from('transactions')
        .update({ status: nextStatus })
        .eq('id', transactionId);

      if (error) throw error;
      
      toast.success(`Transaction moved to: ${STATUS_STEPS[currentIndex + 1].label}`);
      fetchTransactions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update transaction status');
    }
  };

  const handleRaiseDispute = async (transactionId: string) => {
    if (!disputeText.trim()) {
      toast.error('Please describe the issue');
      return;
    }
    
    setIsSubmittingDispute(true);
    try {
      const { error } = await supabase
        .from('disputes')
        .insert({
          transaction_id: transactionId,
          raised_by: user!.id,
          dispute_reason: disputeText,
          status: 'open'
        });

      if (error) throw error;
      
      await supabase
        .from('transactions')
        .update({ status: 'disputed' })
        .eq('id', transactionId);

      toast.success('Dispute raised successfully. Our resolution team will intervene.');
      setDisputeText('');
      fetchTransactions();
    } catch (err: any) {
      toast.error(err.message || 'Failed to raise dispute');
    } finally {
      setIsSubmittingDispute(false);
    }
  };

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
            <Package className="h-8 w-8 text-primary" />
            Active Transactions
          </h1>
          <p className="text-slate-500 mt-2">Track milestones, payments, logistics, and dispute resolution.</p>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed">
            <Package className="h-16 w-16 mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-medium text-slate-600 mb-2">No active transactions</h3>
            <p className="text-slate-500">Completed deals will appear here for tracking.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {transactions.map(txn => {
              const isBuyer = txn.buyer_id === user?.id;
              const counterparty = isBuyer ? txn.seller : txn.buyer;
              
              const currentStepIndex = STATUS_STEPS.findIndex(s => s.id === txn.status);
              const isDisputed = txn.status === 'disputed';

              return (
                <Card key={txn.id} className={`border-2 overflow-hidden shadow-sm ${isDisputed ? 'border-red-200 bg-red-50/10' : 'bg-white dark:bg-slate-900'}`}>
                  <CardHeader className={`pb-4 border-b ${isDisputed ? 'bg-red-50 dark:bg-red-950/20' : 'bg-slate-50 dark:bg-slate-800/50'}`}>
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <CardTitle className="text-xl text-slate-900 dark:text-white">{txn.lot.crop_name}</CardTitle>
                          <Badge variant="outline" className="bg-white dark:bg-slate-800">
                            ID: {txn.id.substring(0, 8).toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                          {isBuyer ? 'Purchased from: ' : 'Sold to: '} 
                          <span className="font-bold text-slate-900 dark:text-white">{counterparty.business_name || counterparty.full_name}</span>
                        </p>
                      </div>
                      
                      <div className="text-left md:text-right">
                        <p className="text-xs uppercase font-semibold text-slate-500 mb-1">Transaction Value</p>
                        <p className="font-black text-2xl text-primary">₹{txn.total_amount.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-6">
                    {/* Milestone Timeline */}
                    <div className="relative mb-8 mt-2">
                      {isDisputed ? (
                        <div className="flex items-center gap-4 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
                          <AlertTriangle className="h-6 w-6 flex-shrink-0" />
                          <div>
                            <h4 className="font-bold text-sm">Transaction Disputed</h4>
                            <p className="text-xs mt-1">A grievance has been raised. Escrow payments are frozen until resolution.</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center relative">
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-slate-800 -z-10 rounded-full" />
                          
                          <div 
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary -z-10 rounded-full transition-all duration-500" 
                            style={{ width: currentStepIndex >= 0 ? `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%` : '0%' }}
                          />

                          {STATUS_STEPS.map((step, idx) => {
                            const isCompleted = idx <= currentStepIndex;
                            const isCurrent = idx === currentStepIndex;
                            const StepIcon = step.icon;
                            
                            return (
                              <div key={step.id} className="flex flex-col items-center gap-2">
                                <div 
                                  className={`h-10 w-10 rounded-full flex items-center justify-center border-4 transition-colors ${
                                    isCompleted 
                                      ? 'bg-primary border-primary/20 text-white shadow-md' 
                                      : 'bg-slate-100 border-white text-slate-400 dark:bg-slate-800 dark:border-slate-900'
                                  }`}
                                >
                                  <StepIcon className="h-4 w-4" />
                                </div>
                                <span className={`text-xs font-bold uppercase tracking-wider ${isCurrent ? 'text-primary' : isCompleted ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400'}`}>
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border">
                        <MapPin className="h-5 w-5 text-slate-400 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-sm">Origin/Storage</h4>
                          <p className="text-sm text-slate-500 mt-1">{txn.lot.storage_location}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="bg-slate-50 dark:bg-slate-800/50 pt-4 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-xs text-slate-500 font-medium">
                      Started: {new Date(txn.created_at).toLocaleDateString()}
                    </div>
                    
                    <div className="flex gap-3 w-full sm:w-auto">
                      {/* Action buttons based on status for Demo purposes */}
                      {!isDisputed && currentStepIndex < STATUS_STEPS.length - 1 && (
                         <Button 
                           variant="outline" 
                           className="flex-1 sm:flex-none border-primary text-primary hover:bg-primary/10"
                           onClick={() => advanceTransactionStatus(txn.id, txn.status)}
                         >
                           Simulate Next Step
                         </Button>
                      )}

                      {!isDisputed && txn.status !== 'completed' && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="destructive" className="flex-1 sm:flex-none gap-2">
                              <AlertTriangle className="h-4 w-4" />
                              Raise Dispute
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle className="text-red-600 flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5" />
                                Raise Transaction Dispute
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 mt-2">
                              <p className="text-sm text-slate-600">
                                Filing a dispute will immediately freeze escrow payments until the issue is resolved by our arbitration team.
                              </p>
                              <div className="space-y-2">
                                <Label>Reason for Dispute</Label>
                                <Textarea 
                                  placeholder="E.g., Quality does not match grade, logistics delayed..."
                                  value={disputeText}
                                  onChange={(e) => setDisputeText(e.target.value)}
                                  className="min-h-[100px]"
                                />
                              </div>
                              <Button 
                                variant="destructive" 
                                className="w-full" 
                                disabled={isSubmittingDispute}
                                onClick={() => handleRaiseDispute(txn.id)}
                              >
                                {isSubmittingDispute && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                                Submit Dispute
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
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
