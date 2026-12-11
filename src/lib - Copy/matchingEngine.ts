/**
 * matchingEngine.ts
 * AI-Driven Two-Way Matching Engine for SIH26132
 */

// Mock distances and transport rates for demo purposes
// In production, this would use a mapping API (Google Maps / Mapbox)
const getMockDistance = (loc1: string, loc2: string) => {
  if (!loc1 || !loc2) return 50; // Default 50km
  if (loc1.toLowerCase() === loc2.toLowerCase()) return 10;
  return Math.floor(Math.random() * (200 - 30) + 30); // Random distance 30-200km
};

// Transport cost per km per quintal (Approx)
const TRANSPORT_RATE_PER_KM_QUINTAL = 0.5;

export interface MatchScore {
  buyer_id?: string;
  seller_id?: string;
  matchPercentage: number;
  netRealization: number;
  transportCost: number;
  distanceKm: number;
  trustScore: number;
  recommendationReason: string;
}

/**
 * AI Logic: Calculate the Net Realization for the Farmer
 * Formula: Selling Price - Transport Cost - Handling/Expected Loss
 */
export const calculateNetRealization = (
  offeredPrice: number,
  volume: number,
  distanceKm: number,
  isBuyerArrangingTransport: boolean
) => {
  let transportCost = 0;
  if (!isBuyerArrangingTransport) {
    transportCost = distanceKm * TRANSPORT_RATE_PER_KM_QUINTAL; // ₹ per quintal
  }
  
  const handlingCost = 10; // Fixed handling cost ₹10/qtl
  const expectedLoss = offeredPrice * 0.01; // 1% expected loss during transit
  
  const netPricePerQuintal = offeredPrice - transportCost - handlingCost - expectedLoss;
  
  return {
    netPricePerQuintal,
    transportCost,
    handlingCost,
    totalNetValue: netPricePerQuintal * volume
  };
};

/**
 * Find best buyers for a Farmer's Crop Lot
 */
export const findMatchingBuyers = (
  farmerLot: any, 
  allDemands: any[]
): (any & MatchScore)[] => {
  if (!allDemands || allDemands.length === 0) return [];

  const matches = allDemands
    .filter(demand => 
      demand.crop_name.toLowerCase() === farmerLot.crop_name?.toLowerCase() &&
      demand.status === 'active'
    )
    .map(demand => {
      let score = 0;
      let reasons = [];

      // 1. Grade Match
      if (demand.quality_requirement === farmerLot.quality_grade || demand.quality_requirement === 'any') {
        score += 30;
        reasons.push("Perfect quality grade match.");
      } else {
        score -= 10;
        reasons.push("Quality mismatch.");
      }

      // 2. Volume Match
      const volDiff = Math.abs(demand.required_volume - farmerLot.volume_available);
      if (volDiff < 50) {
        score += 20;
      } else {
        score += 10;
      }

      // 3. Price & Realization Match
      const distance = getMockDistance(farmerLot.storage_location, demand.delivery_location);
      const realization = calculateNetRealization(
        demand.offered_price_per_quintal, 
        farmerLot.volume_available, 
        distance, 
        false
      );

      if (realization.netPricePerQuintal >= (farmerLot.expected_price_per_quintal || 0)) {
        score += 30;
        reasons.push(`Net realization (₹${realization.netPricePerQuintal.toFixed(2)}/qtl) exceeds your expected price.`);
      } else {
        score += 10;
        reasons.push(`Net realization is ₹${realization.netPricePerQuintal.toFixed(2)}/qtl.`);
      }

      // 4. Trust Score (Mock historical data)
      const trustScore = demand.buyer?.rating_avg ? Math.round(demand.buyer.rating_avg * 20) : 85; 
      score += (trustScore / 100) * 20;

      return {
        ...demand,
        matchPercentage: Math.min(Math.round(score), 99),
        netRealization: realization.netPricePerQuintal,
        transportCost: realization.transportCost,
        distanceKm: distance,
        trustScore,
        recommendationReason: reasons.join(" ")
      };
    });

  // Sort by highest net realization, then match percentage
  return matches.sort((a, b) => b.netRealization - a.netRealization || b.matchPercentage - a.matchPercentage);
};

/**
 * Find best farmers for a Buyer's Requirement
 */
export const findMatchingFarmers = (
  buyerDemand: any, 
  allLots: any[]
): (any & MatchScore)[] => {
  if (!allLots || allLots.length === 0) return [];

  const matches = allLots
    .filter(lot => 
      lot.crop_name.toLowerCase() === buyerDemand.crop_name?.toLowerCase() &&
      lot.status === 'active'
    )
    .map(lot => {
      let score = 0;
      let reasons = [];

      // 1. Grade Match
      if (lot.quality_grade === buyerDemand.quality_requirement || buyerDemand.quality_requirement === 'any') {
        score += 30;
      }

      // 2. Volume Match
      if (lot.volume_available >= buyerDemand.required_volume) {
        score += 25;
        reasons.push("Can fulfill entire order volume.");
      } else {
        score += 10;
        reasons.push(`Can partially fulfill (${lot.volume_available} qtl).`);
      }

      // 3. Logistics
      const distance = getMockDistance(buyerDemand.delivery_location, lot.storage_location);
      if (distance < 100) {
        score += 25;
        reasons.push(`Local supplier (${distance}km away).`);
      } else {
        score += 10;
      }

      // 4. Trust Score
      const trustScore = lot.seller?.rating_avg ? Math.round(lot.seller.rating_avg * 20) : 90;
      score += (trustScore / 100) * 20;

      return {
        ...lot,
        matchPercentage: Math.min(Math.round(score), 99),
        netRealization: lot.expected_price_per_quintal, // from buyer perspective, this is the cost
        transportCost: distance * TRANSPORT_RATE_PER_KM_QUINTAL,
        distanceKm: distance,
        trustScore,
        recommendationReason: reasons.join(" ")
      };
    });

  // Sort by highest match percentage
  return matches.sort((a, b) => b.matchPercentage - a.matchPercentage);
};
