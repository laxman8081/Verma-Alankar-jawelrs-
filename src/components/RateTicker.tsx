import React from 'react';
import { DailyGoldSilverRates } from '../types';
import { formatINR } from '../utils/formatters';
import { TrendingUp, Calculator, Edit3 } from 'lucide-react';

interface RateTickerProps {
  rates: DailyGoldSilverRates;
  onOpenCalculator: () => void;
  isStaffMode: boolean;
  onEditRates?: () => void;
}

export const RateTicker: React.FC<RateTickerProps> = ({
  rates,
  onOpenCalculator,
  isStaffMode,
  onEditRates
}) => {
  return (
    <div className="bg-gradient-to-r from-amber-900 via-yellow-900 to-amber-950 text-amber-100 border-b border-amber-700/60 shadow-inner">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex flex-col md:flex-row items-center justify-between gap-2.5">
        {/* Ticker Items */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 bg-amber-950/70 border border-amber-500/30 px-2.5 py-1 rounded-full flex-shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-semibold text-amber-200">आज का भाव:</span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 bg-black/25 px-2.5 py-1 rounded-md border border-amber-500/20">
            <span className="text-amber-300 font-medium text-xs">22K सोना (916):</span>
            <span className="font-bold text-amber-100">{formatINR(rates.gold22kPer10g)}</span>
            <span className="text-[10px] text-amber-300/80">/10 ग्राम</span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 bg-black/25 px-2.5 py-1 rounded-md border border-amber-500/20">
            <span className="text-amber-300 font-medium text-xs">24K शुद्ध सोना:</span>
            <span className="font-bold text-amber-100">{formatINR(rates.gold24kPer10g)}</span>
            <span className="text-[10px] text-amber-300/80">/10 ग्राम</span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 bg-black/25 px-2.5 py-1 rounded-md border border-amber-500/20">
            <span className="text-slate-200 font-medium text-xs">विशुद्ध चांदी (925):</span>
            <span className="font-bold text-white">{formatINR(rates.silverPerKg)}</span>
            <span className="text-[10px] text-slate-300">/किलो ({formatINR(rates.silverPer10g)}/10g)</span>
          </div>
        </div>

        {/* Action buttons on ticker */}
        <div className="flex items-center gap-2 ml-auto md:ml-0 flex-shrink-0">
          {isStaffMode && onEditRates && (
            <button
              onClick={onEditRates}
              className="flex items-center gap-1 bg-amber-600 hover:bg-amber-500 text-amber-950 font-bold px-2 py-1 rounded text-xs transition-colors shadow-sm"
              title="आज के भाव बदलें (Staff Rate Update)"
            >
              <Edit3 className="w-3 h-3" />
              <span>भाव अपडेट</span>
            </button>
          )}

          <button
            onClick={onOpenCalculator}
            className="flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold px-3 py-1 rounded-full text-xs transition-all shadow-sm hover:scale-105 active:scale-95"
          >
            <Calculator className="w-3.5 h-3.5 text-amber-900" />
            <span>रेट कैलकुलेटर</span>
            <TrendingUp className="w-3 h-3 text-amber-800" />
          </button>
        </div>
      </div>
    </div>
  );
};
