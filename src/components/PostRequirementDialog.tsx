import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export function PostRequirementDialog({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    crop_name: '',
    quality_requirement: 'A',
    required_volume: '',
    offered_price_per_quintal: '',
    delivery_location: '',
    demand_end_date: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Create requirement in backend
      const { error } = await supabase.from('buyer_demand').insert({
        buyer_id: user.id,
        crop_name: formData.crop_name,
        quality_requirement: formData.quality_requirement,
        required_volume: parseFloat(formData.required_volume),
        offered_price_per_quintal: parseFloat(formData.offered_price_per_quintal),
        delivery_location: formData.delivery_location,
        demand_start_date: new Date().toISOString().split('T')[0],
        demand_end_date: formData.demand_end_date,
        status: 'active'
      });

      if (error) throw error;

      toast.success('Requirement posted successfully!');
      setIsOpen(false);
      onSuccess();
    } catch (error: any) {
      console.error('Error posting requirement:', error);
      toast.error(error.message || 'Failed to post requirement.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-semibold">
          Post Requirement
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Post New Crop Requirement</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="crop_name">Crop</Label>
              <Input
                id="crop_name"
                required
                placeholder="e.g., Onion"
                value={formData.crop_name}
                onChange={(e) => setFormData({ ...formData, crop_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Quality Grade</Label>
              <Select
                value={formData.quality_requirement}
                onValueChange={(val) => setFormData({ ...formData, quality_requirement: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Grade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Grade A (Premium)</SelectItem>
                  <SelectItem value="B">Grade B (Standard)</SelectItem>
                  <SelectItem value="C">Grade C (Processing)</SelectItem>
                  <SelectItem value="any">Any Grade</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="volume">Quantity (Quintals)</Label>
              <Input
                id="volume"
                type="number"
                min="1"
                required
                placeholder="e.g., 50"
                value={formData.required_volume}
                onChange={(e) => setFormData({ ...formData, required_volume: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Target Price (₹/qtl)</Label>
              <Input
                id="price"
                type="number"
                min="1"
                required
                placeholder="e.g., 2400"
                value={formData.offered_price_per_quintal}
                onChange={(e) => setFormData({ ...formData, offered_price_per_quintal: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Delivery District</Label>
            <Input
              id="location"
              required
              placeholder="e.g., Mumbai, Nashik"
              value={formData.delivery_location}
              onChange={(e) => setFormData({ ...formData, delivery_location: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="end_date">Required By Date</Label>
            <Input
              id="end_date"
              type="date"
              required
              min={new Date().toISOString().split('T')[0]}
              value={formData.demand_end_date}
              onChange={(e) => setFormData({ ...formData, demand_end_date: e.target.value })}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t mt-6">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publish Requirement
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
