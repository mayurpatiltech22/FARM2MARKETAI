/**
 * marketplaceStore.ts
 * A localStorage-backed store for the B2B Marketplace.
 * Enables full farmer→offer→negotiate→transaction flow without needing DB tables.
 */

export interface CropLot {
  id: string;
  seller_id: string;
  seller_name: string;
  seller_type: 'farmer' | 'fpo';
  crop_name: string;
  crop_variety?: string;
  harvest_date: string;
  harvest_season?: string;
  quality_grade: 'A' | 'B' | 'C' | 'D';
  moisture_content?: number;
  foreign_matter_percentage?: number;
  damaged_grains_percentage?: number;
  protein_content?: number;
  volume_available: number;
  volume_unit: string;
  storage_location: string;
  storage_type?: string;
  expected_price_per_quintal?: number;
  minimum_acceptable_price?: number;
  is_price_negotiable: boolean;
  transport_available: boolean;
  status: 'active' | 'pending_verification' | 'reserved' | 'sold';
  created_at: string;
}

export interface Offer {
  id: string;
  lot_id: string;
  lot_crop_name: string;
  lot_seller_id: string;
  lot_seller_name: string;
  buyer_id: string;
  buyer_name: string;
  offered_price_per_quintal: number;
  requested_volume: number;
  buyer_arranges_transport: boolean;
  delivery_location: string;
  offer_valid_until: string;
  status: 'pending' | 'accepted' | 'rejected' | 'counter_offered' | 'completed';
  counter_price?: number;
  negotiation_round: number;
  negotiation_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface B2BTransaction {
  id: string;
  offer_id: string;
  lot_id: string;
  crop_name: string;
  buyer_id: string;
  buyer_name: string;
  seller_id: string;
  seller_name: string;
  final_price_per_quintal: number;
  final_volume: number;
  total_value: number;
  delivery_location: string;
  transport_arranged_by: string;
  expected_delivery_date: string;
  status: 'pending' | 'advance_paid' | 'quality_inspected' | 'in_transit' | 'delivered' | 'payment_completed';
  created_at: string;
  completed_at?: string;
}

const LOTS_KEY = 'b2b_crop_lots';
const OFFERS_KEY = 'b2b_offers';
const TRANSACTIONS_KEY = 'b2b_transactions';

function load<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]') as T[];
  } catch {
    return [];
  }
}

function save<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Crop Lots ──────────────────────────────────────────────────────────────

export function getLots(): CropLot[] {
  return load<CropLot>(LOTS_KEY);
}

export function addLot(lot: Omit<CropLot, 'id' | 'created_at'>): CropLot {
  const lots = getLots();
  const newLot: CropLot = {
    ...lot,
    id: `lot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    created_at: new Date().toISOString(),
  };
  save(LOTS_KEY, [newLot, ...lots]);
  return newLot;
}

export function updateLotStatus(lotId: string, status: CropLot['status']): void {
  const lots = getLots().map(l => l.id === lotId ? { ...l, status } : l);
  save(LOTS_KEY, lots);
}

// ─── Offers ─────────────────────────────────────────────────────────────────

export function getOffers(): Offer[] {
  return load<Offer>(OFFERS_KEY);
}

export function addOffer(offer: Omit<Offer, 'id' | 'created_at' | 'updated_at' | 'negotiation_round' | 'status'>): Offer {
  const offers = getOffers();
  const newOffer: Offer = {
    ...offer,
    id: `offer_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    status: 'pending',
    negotiation_round: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  save(OFFERS_KEY, [newOffer, ...offers]);
  return newOffer;
}

export function acceptOffer(offerId: string): B2BTransaction | null {
  const offers = getOffers();
  const offer = offers.find(o => o.id === offerId);
  if (!offer) return null;

  const updatedOffers = offers.map(o =>
    o.id === offerId ? { ...o, status: 'accepted' as const, updated_at: new Date().toISOString() } : o
  );
  save(OFFERS_KEY, updatedOffers);

  // Mark lot as reserved
  updateLotStatus(offer.lot_id, 'reserved');

  // Create transaction
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 7);

  const transaction = createTransaction({
    offer_id: offer.id,
    lot_id: offer.lot_id,
    crop_name: offer.lot_crop_name,
    buyer_id: offer.buyer_id,
    buyer_name: offer.buyer_name,
    seller_id: offer.lot_seller_id,
    seller_name: offer.lot_seller_name,
    final_price_per_quintal: offer.counter_price || offer.offered_price_per_quintal,
    final_volume: offer.requested_volume,
    total_value: (offer.counter_price || offer.offered_price_per_quintal) * offer.requested_volume,
    delivery_location: offer.delivery_location,
    transport_arranged_by: offer.buyer_arranges_transport ? 'buyer' : 'seller',
    expected_delivery_date: deliveryDate.toISOString(),
  });

  return transaction;
}

export function rejectOffer(offerId: string): void {
  const offers = getOffers().map(o =>
    o.id === offerId ? { ...o, status: 'rejected' as const, updated_at: new Date().toISOString() } : o
  );
  save(OFFERS_KEY, offers);
}

export function counterOffer(offerId: string, counterPrice: number, notes?: string): void {
  const offers = getOffers().map(o =>
    o.id === offerId
      ? {
          ...o,
          status: 'counter_offered' as const,
          counter_price: counterPrice,
          negotiation_round: o.negotiation_round + 1,
          negotiation_notes: notes,
          updated_at: new Date().toISOString(),
        }
      : o
  );
  save(OFFERS_KEY, offers);
}

export function acceptCounter(offerId: string): B2BTransaction | null {
  // Buyer accepts a counter from seller — same as accept
  return acceptOffer(offerId);
}

// ─── Transactions ────────────────────────────────────────────────────────────

export function getTransactions(): B2BTransaction[] {
  return load<B2BTransaction>(TRANSACTIONS_KEY);
}

function createTransaction(data: Omit<B2BTransaction, 'id' | 'created_at' | 'status'>): B2BTransaction {
  const transactions = getTransactions();
  const tx: B2BTransaction = {
    ...data,
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  save(TRANSACTIONS_KEY, [tx, ...transactions]);
  return tx;
}

export function advanceTransactionStatus(txId: string): void {
  const statusFlow: B2BTransaction['status'][] = [
    'pending', 'advance_paid', 'quality_inspected', 'in_transit', 'delivered', 'payment_completed'
  ];

  const transactions = getTransactions().map(tx => {
    if (tx.id !== txId) return tx;
    const idx = statusFlow.indexOf(tx.status);
    const nextStatus = statusFlow[Math.min(idx + 1, statusFlow.length - 1)];
    return {
      ...tx,
      status: nextStatus,
      completed_at: nextStatus === 'payment_completed' ? new Date().toISOString() : tx.completed_at
    };
  });

  save(TRANSACTIONS_KEY, transactions);

  // If completed, mark lot as sold
  const tx = transactions.find(t => t.id === txId);
  if (tx?.status === 'payment_completed') {
    updateLotStatus(tx.lot_id, 'sold');
    const offers = getOffers().map(o =>
      o.id === tx.offer_id ? { ...o, status: 'completed' as const } : o
    );
    save(OFFERS_KEY, offers);
  }
}

export function clearAll(): void {
  localStorage.removeItem(LOTS_KEY);
  localStorage.removeItem(OFFERS_KEY);
  localStorage.removeItem(TRANSACTIONS_KEY);
}
