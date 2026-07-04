import { API_CONSTANTS } from '@/config/constants';

// ──────────────────────────────────────────────────────────────────
// Business Simulation Engine — What-If Analysis
// ──────────────────────────────────────────────────────────────────
//
// This module provides a deterministic, economically grounded
// micro-simulation for retail "what-if" scenarios.  All calculations
// are client-side with zero backend calls, making the UI instantly
// responsive after the simulated network delay.
// ──────────────────────────────────────────────────────────────────

export interface WhatIfParams {
  priceChangePercent: number;       // -30 … +30
  marketingSpendChange: number;     // -100 … +200 (%)
  inventoryLevelChange: number;     // -50 … +50  (%)
  promotionIntensity: number;       // 0 … 100
  seasonalityFactor: number;        // 0.5 … 2.0
}

export interface SimulationResult {
  projectedRevenue: number;
  revenueChangePercent: number;
  projectedMargin: number;
  marginChangePercent: number;
  projectedUnitsSold: number;
  unitsSoldChangePercent: number;
  roi: number;
  customerTrafficChange: number;
  stockoutRisk: 'Low' | 'Medium' | 'High';
  recommendedAction: string;
  weeklyProjection: Array<{ week: string; baseline: number; simulated: number }>;
  impactBreakdown: Array<{ factor: string; impact: number }>;
}

// ── Baseline retail constants ────────────────────────────────────
const BASELINE = {
  weeklyRevenue: 487_000,
  weeklyUnits: 12_400,
  marginPercent: 32.5,
  priceElasticity: -1.3,       // % units change per 1% price change
  marketingROI: 0.08,          // 8 cents revenue per $1 marketing
  inventoryServiceLevel: 0.95, // fill rate
  promoLiftCeiling: 0.25,      // max 25% lift from promos
};

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function computeSimulation(params: WhatIfParams): SimulationResult {
  // ── 1. Price impact via constant-elasticity demand model ──
  const priceFactor = 1 + (BASELINE.priceElasticity * params.priceChangePercent) / 100;
  const clampedPriceFactor = clamp(priceFactor, 0.3, 2.5);

  // ── 2. Marketing impact (diminishing returns via sqrt) ──
  const mktDelta = params.marketingSpendChange / 100;
  const mktFactor = 1 + BASELINE.marketingROI * Math.sign(mktDelta) * Math.sqrt(Math.abs(mktDelta));

  // ── 3. Promotion intensity lift (logistic saturation) ──
  const promoFactor = 1 + BASELINE.promoLiftCeiling * (params.promotionIntensity / (params.promotionIntensity + 50));

  // ── 4. Seasonality multiplier (direct pass-through) ──
  const seasonFactor = params.seasonalityFactor;

  // ── 5. Inventory constraint — stockout risk ──
  const effectiveInventory = 1 + params.inventoryLevelChange / 100;
  let stockoutRisk: 'Low' | 'Medium' | 'High' = 'Low';
  let inventoryPenalty = 1;
  if (effectiveInventory < 0.7) {
    stockoutRisk = 'High';
    inventoryPenalty = 0.82;
  } else if (effectiveInventory < 0.9) {
    stockoutRisk = 'Medium';
    inventoryPenalty = 0.94;
  }

  // ── Combine factors ──
  const combinedFactor = clampedPriceFactor * mktFactor * promoFactor * seasonFactor * inventoryPenalty;

  const projectedUnits = Math.round(BASELINE.weeklyUnits * combinedFactor);
  const effectivePrice = (BASELINE.weeklyRevenue / BASELINE.weeklyUnits) * (1 + params.priceChangePercent / 100);
  const projectedRevenue = Math.round(projectedUnits * effectivePrice);

  // ── Margin: price hike improves margin, promos and marketing reduce it ──
  const marginDelta = (params.priceChangePercent * 0.6)
    - (params.promotionIntensity * 0.04)
    - (Math.max(0, params.marketingSpendChange) * 0.015);
  const projectedMarginPct = clamp(BASELINE.marginPercent + marginDelta, 5, 60);
  const projectedMargin = Math.round(projectedRevenue * projectedMarginPct / 100);

  // ── ROI (return relative to incremental spend) ──
  const incrementalRevenue = projectedRevenue - BASELINE.weeklyRevenue;
  const incrementalCost = Math.max(0, params.marketingSpendChange / 100) * 50_000
    + (params.promotionIntensity / 100) * 20_000;
  const roi = incrementalCost > 0 ? +(incrementalRevenue / incrementalCost).toFixed(2) : 0;

  // ── Customer traffic proxy ──
  const customerTrafficChange = +((combinedFactor - 1) * 100 * 0.6).toFixed(1);

  // ── Recommended action ──
  let recommendedAction = 'Maintain current strategy';
  if (incrementalRevenue > 30_000 && roi > 1.5) {
    recommendedAction = 'Strongly recommended — high ROI opportunity';
  } else if (incrementalRevenue > 10_000) {
    recommendedAction = 'Proceed with caution — moderate upside';
  } else if (incrementalRevenue < -10_000) {
    recommendedAction = 'Not recommended — negative revenue impact';
  }

  // ── Weekly projection (8 weeks) ──
  const weeklyProjection = Array.from({ length: 8 }, (_, i) => {
    const weekLabel = `W${i + 1}`;
    const baseline = BASELINE.weeklyRevenue + (Math.sin(i * 0.8) * 15_000);
    const simulated = baseline * combinedFactor + (Math.cos(i * 1.2) * 8_000);
    return { week: weekLabel, baseline: Math.round(baseline), simulated: Math.round(simulated) };
  });

  // ── Impact breakdown ──
  const impactBreakdown = [
    { factor: 'Price Change', impact: +((clampedPriceFactor - 1) * 100).toFixed(1) },
    { factor: 'Marketing Spend', impact: +((mktFactor - 1) * 100).toFixed(1) },
    { factor: 'Promotions', impact: +((promoFactor - 1) * 100).toFixed(1) },
    { factor: 'Seasonality', impact: +((seasonFactor - 1) * 100).toFixed(1) },
    { factor: 'Inventory Constraint', impact: +((inventoryPenalty - 1) * 100).toFixed(1) },
  ];

  return {
    projectedRevenue,
    revenueChangePercent: +(((projectedRevenue - BASELINE.weeklyRevenue) / BASELINE.weeklyRevenue) * 100).toFixed(1),
    projectedMargin,
    marginChangePercent: +(projectedMarginPct - BASELINE.marginPercent).toFixed(1),
    projectedUnitsSold: projectedUnits,
    unitsSoldChangePercent: +(((projectedUnits - BASELINE.weeklyUnits) / BASELINE.weeklyUnits) * 100).toFixed(1),
    roi,
    customerTrafficChange,
    stockoutRisk,
    recommendedAction,
    weeklyProjection,
    impactBreakdown,
  };
}

export const WhatIfService = {
  /**
   * Runs a what-if simulation with the given parameters.
   * Simulates a network delay before returning results.
   */
  async simulate(params: WhatIfParams): Promise<SimulationResult> {
    await new Promise((r) => setTimeout(r, API_CONSTANTS.MOCK_DELAY_MS));
    return computeSimulation(params);
  },
};
