import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  FileText, Clock, CheckCircle2, AlertTriangle, TrendingUp,
  Calendar, MapPin, Truck, ShieldCheck, IndianRupee, Building2, Loader2,
  ArrowRight, Package, RefreshCw
} from 'lucide-react';
import {
  getTransactions, advanceTransactionStatus,
  type B2BTransaction
} from '@/lib/marketplaceStore';

const STATUS_FLOW: B2BTransaction['status'][] = [
  'pending', 'advance_paid', 'quality_inspected', 'in_transit', 'delivered', 'payment_completed'
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending Advance',
  advance_paid: 'Advance Paid',
  quality_inspected: 'Quality Inspected',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  payment_completed: 'Payment Complete',
};

const STATUS_NEXT: Record<string, string> = {
  pending: 'Pay Advance (30%)',
  advance_paid: 'Mark Quality Inspected',
  quality_inspected: 'Mark In Transit',
  in_transit: 'Mark Delivered',
  delivered: 'Mark Payment Complete',
};

const STATUS_COLOR: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  advance_paid: 'bg-blue-100 text-blue-700 border-blue-300',
  quality_inspected: 'bg-purple-100 text-purple-700 border-purple-300',
  in_transit: 'bg-orange-100 text-orange-700 border-orange-300',
  delivered: 'bg-green-100 text-green-700 border-green-300',
  payment_completed: 'bg-emerald-100 text-emerald-700 border-emerald-300',
};

export default function Transactions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<B2BTransaction[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    const all = getTransactions().filter(tx =>
      tx.buyer_id === user?.id || tx.seller_id === user?.id
    );
    setTransactions(all);
    setLoading(false);
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const filteredTx = transactions.filter(tx => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return tx.status === 'pending';
    if (activeTab === 'in-progress') return ['advance_paid', 'quality_inspected', 'in_transit'].includes(tx.status);
    if (activeTab === 'completed') return ['delivered', 'payment_completed'].includes(tx.status);
    return true;
  });

  const handleAdvance = (txId: string) => {
    advanceTransactionStatus(txId);
    toast.success('Transaction status updated!');
    refresh();
  };

  const getProgress = (status: B2BTransaction['status']) => {
    const idx = STATUS_FLOW.indexOf(status);
    return Math.round(((idx + 1) / STATUS_FLOW.length) * 100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/20 rounded-lg">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">Transaction Management</h1>
            </div>
            <p className="text-muted-foreground">
              Track all B2B deals from offer acceptance to final payment
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={refresh} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button variant="outline" asChild>
              <Link to="/crop-lots">Go to Marketplace</Link>
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Deals', value: transactions.length, color: 'text-primary', icon: FileText },
            { label: 'In Progress', value: transactions.filter(t => ['advance_paid', 'quality_inspected', 'in_transit'].includes(t.status)).length, color: 'text-blue-600', icon: Clock },
            { label: 'Completed', value: transactions.filter(t => t.status === 'payment_completed').length, color: 'text-green-600', icon: CheckCircle2 },
            { label: 'Total Value', value: `₹${transactions.reduce((sum, t) => sum + t.total_value, 0).toLocaleString()}`, color: 'text-emerald-600', icon: IndianRupee },
          ].map((stat, i) => (
            <Card key={i} className="text-center">
              <CardContent className="pt-6">
                <stat.icon className={`h-8 w-8 mx-auto mb-2 ${stat.color}`} />
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="in-progress">In Progress</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Transactions List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredTx.length === 0 ? (
          <div className="text-center py-16 bg-muted/30 rounded-xl border-2 border-dashed">
            <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Transactions Yet</h3>
            <p className="text-muted-foreground mb-4">
              Transactions appear here once a buyer's offer is accepted.
            </p>
            <Button onClick={() => navigate('/crop-lots')}>
              Go to Marketplace
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredTx.map(tx => {
              const progress = getProgress(tx.status);
              const isComplete = tx.status === 'payment_completed';
              const isBuyerView = tx.buyer_id === user?.id;

              return (
                <Card key={tx.id} className="border-2 overflow-hidden">
                  <CardHeader className="pb-4 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <Package className="h-5 w-5 text-primary" />
                          <CardTitle className="text-lg">{tx.crop_name}</CardTitle>
                          <Badge className={`border ${STATUS_COLOR[tx.status]}`}>
                            {STATUS_LABELS[tx.status]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          ID: <code className="bg-muted px-1 rounded text-xs">{tx.id.slice(0, 16)}…</code>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">₹{tx.total_value.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">Total Value</p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-6 space-y-6">
                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium">Transaction Progress</span>
                        <span className="text-muted-foreground">{progress}%</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all duration-500 ${isComplete ? 'bg-emerald-500' : 'bg-primary'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      {/* Step indicators */}
                      <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
                        {STATUS_FLOW.map(s => (
                          <span key={s} className={`text-center ${tx.status === s ? 'text-primary font-bold' : STATUS_FLOW.indexOf(s) < STATUS_FLOW.indexOf(tx.status) ? 'text-green-600' : ''}`}>
                            {STATUS_LABELS[s].split(' ')[0]}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><Building2 className="h-3 w-3" /> Seller</p>
                        <p className="font-semibold">{tx.seller_name}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><Building2 className="h-3 w-3" /> Buyer</p>
                        <p className="font-semibold">{tx.buyer_name}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><IndianRupee className="h-3 w-3" /> Price</p>
                        <p className="font-semibold">₹{tx.final_price_per_quintal.toLocaleString()}/qtl</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><TrendingUp className="h-3 w-3" /> Volume</p>
                        <p className="font-semibold">{tx.final_volume} quintals</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><MapPin className="h-3 w-3" /> Delivery</p>
                        <p className="font-semibold text-xs">{tx.delivery_location}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><Truck className="h-3 w-3" /> Transport by</p>
                        <p className="font-semibold capitalize">{tx.transport_arranged_by}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><Calendar className="h-3 w-3" /> Expected Delivery</p>
                        <p className="font-semibold">{new Date(tx.expected_delivery_date).toLocaleDateString()}</p>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><Clock className="h-3 w-3" /> Created</p>
                        <p className="font-semibold">{new Date(tx.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {/* Payment Milestones Visual */}
                    <div className="border rounded-lg p-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <IndianRupee className="h-4 w-4 text-primary" /> Payment Milestones
                      </h4>
                      <div className="space-y-2">
                        {[
                          { name: 'Advance Payment (30%)', amount: tx.total_value * 0.3, trigger: 'advance_paid' },
                          { name: 'On Quality Inspection (20%)', amount: tx.total_value * 0.2, trigger: 'quality_inspected' },
                          { name: 'On Delivery (40%)', amount: tx.total_value * 0.4, trigger: 'delivered' },
                          { name: 'Final Settlement (10%)', amount: tx.total_value * 0.1, trigger: 'payment_completed' },
                        ].map((milestone, i) => {
                          const milestoneIdx = STATUS_FLOW.indexOf(milestone.trigger as B2BTransaction['status']);
                          const currentIdx = STATUS_FLOW.indexOf(tx.status);
                          const isPaid = currentIdx >= milestoneIdx;
                          return (
                            <div key={i} className={`flex items-center justify-between p-2 rounded-lg ${isPaid ? 'bg-green-50 dark:bg-green-900/20' : 'bg-muted/50'}`}>
                              <div className="flex items-center gap-2">
                                {isPaid
                                  ? <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                                  : <Clock className="h-4 w-4 text-muted-foreground shrink-0" />}
                                <span className={`text-sm ${isPaid ? 'text-green-700 dark:text-green-300 font-medium' : 'text-muted-foreground'}`}>
                                  {milestone.name}
                                </span>
                              </div>
                              <span className={`text-sm font-bold ${isPaid ? 'text-green-600' : 'text-muted-foreground'}`}>
                                ₹{milestone.amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {!isComplete && (
                      <div className="flex gap-3">
                        <Button
                          className="flex-1 gap-2"
                          onClick={() => handleAdvance(tx.id)}
                        >
                          <ArrowRight className="h-4 w-4" />
                          {STATUS_NEXT[tx.status] || 'Advance Status'}
                        </Button>
                      </div>
                    )}

                    {isComplete && (
                      <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 flex items-center gap-3">
                        <CheckCircle2 className="h-8 w-8 text-emerald-600 shrink-0" />
                        <div>
                          <p className="font-bold text-emerald-700 dark:text-emerald-300">Transaction Complete!</p>
                          <p className="text-sm text-emerald-600 dark:text-emerald-400">
                            Full payment of ₹{tx.total_value.toLocaleString()} has been settled. Completed on {tx.completed_at ? new Date(tx.completed_at).toLocaleDateString() : 'N/A'}.
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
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