import React, { useState } from 'react';
import { JewelryItem, DailyGoldSilverRates } from '../types';
import { formatINR, openWhatsApp, generateItemInquiryMessage } from '../utils/formatters';
import { SHOP_INFO } from '../data/catalogData';
import { 
  X, ShieldCheck, Scale, Sparkles, MessageCircle, 
  ArrowRight, Check, Phone, Info, Share2 
} from 'lucide-react';

interface ProductDetailModalProps {
  item: JewelryItem | null;
  onClose: () => void;
  onRequestCustomOrder: (item: JewelryItem) => void;
  rates: DailyGoldSilverRates;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  onClose,
  onRequestCustomOrder,
  rates,
}) => {
  if (!item) return null;

  const isGold = item.metal.includes('Gold');
  const ratePerGram = isGold
    ? (item.metal.includes('24K') ? rates.gold24kPer10g : rates.gold22kPer10g) / 10
    : rates.silverPer10g / 10;

  const rawMetalPrice = item.weightGrams * ratePerGram;
  const makingChargeAmount = (rawMetalPrice * item.makingChargePercent) / 100;
  const subtotal = rawMetalPrice + makingChargeAmount;
  const gst = subtotal * 0.03; // 3% GST on jewelry in India
  const calculatedLivePrice = Math.round(subtotal + gst);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-amber-300 relative my-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image */}
          <div className="relative bg-stone-100 min-h-[280px] md:min-h-full flex items-center justify-center overflow-hidden">
            <img
              src={item.imageUrl}
              alt={item.hindiName}
              className="w-full h-full object-cover object-center max-h-[420px]"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5 items-start">
              <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider shadow-sm ${
                isGold ? 'bg-amber-500 text-red-950 border border-amber-300' : 'bg-slate-700 text-white'
              }`}>
                {item.purity}
              </span>
              {item.isBestSeller && (
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-red-800 text-amber-200 shadow-sm">
                  ★ बेस्ट सेलर
                </span>
              )}
            </div>

            <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-xs text-white p-2.5 rounded-lg text-xs flex justify-between items-center border border-amber-400/30">
              <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
                <Scale className="w-4 h-4" /> कुल वजन:
              </span>
              <span className="font-bold text-sm text-white">
                {item.weightGrams.toFixed(2)} ग्राम (gm)
              </span>
            </div>
          </div>

          {/* Right: Details & Pricing */}
          <div className="p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span className="font-semibold text-amber-900">{item.metal}</span>
                <span className="font-mono text-stone-400">कोड: {item.id}</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold font-serif text-stone-900 leading-snug">
                {item.hindiName}
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 font-medium mt-0.5">
                {item.name}
              </p>

              <div className="mt-3 p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-stone-700 leading-relaxed">
                {item.hindiDescription}
                <p className="text-[11px] text-stone-500 mt-1 italic">
                  {item.description}
                </p>
              </div>

              {/* Purity & Shop Guarantees */}
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>100% सरकारी BIS 916 हॉलमार्क लेजर मुहर</span>
                </div>
                <div className="flex items-center gap-2 text-stone-700">
                  <Check className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>दुकान की पक्की जीएसटी रसीद एवं शुद्धता वारंटी कार्ड</span>
                </div>
                <div className="flex items-center gap-2 text-stone-700">
                  <Check className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>वजन व साइज के अनुसार मनपसंद कस्टम बदलाव उपलब्ध</span>
                </div>
              </div>

              {/* Price Calculation Card */}
              <div className="mt-4 p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-2">
                <div className="flex justify-between text-stone-600">
                  <span>धातु मूल्य ({item.weightGrams}g @ ₹{Math.round(ratePerGram)}/g):</span>
                  <span className="font-medium text-stone-800">{formatINR(rawMetalPrice)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>मेकिंग चार्ज ({item.makingChargePercent}%):</span>
                  <span className="font-medium text-stone-800">{formatINR(makingChargeAmount)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>लागू जीएसटी (3% GST):</span>
                  <span className="font-medium text-stone-800">{formatINR(gst)}</span>
                </div>
                <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-500 block">
                      अनुमानित आज का कुल मूल्य:
                    </span>
                    <span className="text-xl font-extrabold text-red-950 font-serif">
                      {formatINR(calculatedLivePrice)}
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-500 italic">
                    (आज के लाइव भाव अनुसार)
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2 border-t border-stone-200">
              <button
                onClick={() => {
                  const msg = generateItemInquiryMessage(item);
                  openWhatsApp(SHOP_INFO.whatsappNumber, msg);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>व्हाट्सएप पर भाव व उपलब्धता पूछें</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onRequestCustomOrder(item);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>इस डिजाइन का कस्टम ऑर्डर बुक करें</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
