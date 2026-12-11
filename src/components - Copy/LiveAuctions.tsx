import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Timer, Gavel, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const LiveAuctions = () => {
  const { toast } = useToast();
  const [bids, setBids] = useState<Record<string, number>>({
    'lot-1': 2450,
    'lot-2': 4700,
    'lot-3': 7350,
  });

  const [timeRemaining, setTimeRemaining] = useState<Record<string, number>>({
    'lot-1': 145, // seconds
    'lot-2': 320,
    'lot-3': 45,
  });

  const [myBids, setMyBids] = useState<Record<string, string>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        const newTimes = { ...prev };
        Object.keys(newTimes).forEach(key => {
          if (newTimes[key] > 0) newTimes[key] -= 1;
        });
        return newTimes;
      });

      // Simulate occasional competitive bids
      if (Math.random() > 0.7) {
        const lotKeys = Object.keys(bids);
        const randomLot = lotKeys[Math.floor(Math.random() * lotKeys.length)];
        if (timeRemaining[randomLot] > 0) {
          setBids(prev => ({
            ...prev,
            [randomLot]: prev[randomLot] + Math.floor(Math.random() * 5 + 1) * 10
          }));
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [bids, timeRemaining]);

  const handleBid = (lotId: string) => {
    const currentBid = bids[lotId];
    const myBidAmount = parseInt(myBids[lotId] || '0');

    if (myBidAmount <= currentBid) {
      toast({
        title: "Bid too low",
        description: `You must bid higher than ₹${currentBid}`,
        variant: "destructive"
      });
      return;
    }

    setBids(prev => ({ ...prev, [lotId]: myBidAmount }));
    toast({
      title: "Bid Placed Successfully!",
      description: `You are now the highest bidder for Lot ${lotId} at ₹${myBidAmount}`,
    });
    setMyBids(prev => ({ ...prev, [lotId]: '' }));
  };

  const formatTime = (seconds: number) => {
    if (seconds <= 0) return "Auction Ended";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const auctionLots = [
    {
      id: 'lot-1',
      crop: 'Premium Red Onion',
      volume: '500 Quintals',
      grade: 'Grade A+',
      district: 'Nashik',
      basePrice: 2200,
      participants: 12
    },
    {
      id: 'lot-2',
      crop: 'Organic Soybean',
      volume: '1200 Quintals',
      grade: 'Grade A',
      district: 'Latur',
      basePrice: 4500,
      participants: 24
    },
    {
      id: 'lot-3',
      crop: 'Long Staple Cotton',
      volume: '800 Quintals',
      grade: 'Grade A',
      district: 'Amravati',
      basePrice: 7100,
      participants: 8
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Gavel className="h-6 w-6 text-primary" />
            Live e-Auctions
          </h2>
          <p className="text-muted-foreground">Compete in real-time for AI-certified premium crop lots</p>
        </div>
        <Badge variant="outline" className="animate-pulse bg-red-50 text-red-600 border-red-200">
          <span className="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
          Live Now
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {auctionLots.map(lot => {
          const isEndingSoon = timeRemaining[lot.id] > 0 && timeRemaining[lot.id] <= 60;
          const isEnded = timeRemaining[lot.id] <= 0;

          return (
            <Card key={lot.id} className={`overflow-hidden border-2 transition-all duration-300 ${isEndingSoon ? 'border-orange-300 shadow-md' : ''} ${isEnded ? 'opacity-70 grayscale-[50%]' : ''}`}>
              <CardHeader className="bg-slate-50 border-b pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{lot.crop}</CardTitle>
                    <p className="text-sm text-muted-foreground">{lot.district} • {lot.volume}</p>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    AI Certified
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="p-5 space-y-4">
                <div className="flex justify-between items-center bg-slate-100 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Timer className={`w-5 h-5 ${isEndingSoon ? 'text-orange-500 animate-pulse' : 'text-slate-500'}`} />
                    <span className={`font-mono font-bold text-lg ${isEndingSoon ? 'text-orange-600' : ''}`}>
                      {formatTime(timeRemaining[lot.id])}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Users className="w-4 h-4" />
                    {lot.participants} Bidders
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Current Highest Bid</p>
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-bold text-primary">₹{bids[lot.id]}</span>
                    <span className="text-sm text-muted-foreground mb-1">/ quintal</span>
                    <TrendingUp className="w-5 h-5 text-green-500 mb-1 ml-auto" />
                  </div>
                </div>

                {!isEnded ? (
                  <div className="flex gap-2 pt-2">
                    <Input 
                      type="number"
                      placeholder={`> ₹${bids[lot.id]}`}
                      value={myBids[lot.id] || ''}
                      onChange={(e) => setMyBids(prev => ({ ...prev, [lot.id]: e.target.value }))}
                      className="font-mono"
                    />
                    <Button onClick={() => handleBid(lot.id)} className="shrink-0 bg-primary hover:bg-primary/90">
                      Place Bid
                    </Button>
                  </div>
                ) : (
                  <Button disabled className="w-full" variant="secondary">
                    Auction Closed
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
