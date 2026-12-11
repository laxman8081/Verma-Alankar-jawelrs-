import React, { useState } from 'react';
import { DailyGoldSilverRates, MetalType } from '../types';
import { formatINR, openWhatsApp } from '../utils/formatters';
import { SHOP_INFO } from '../data/catalogData';
import { 
  X, Calculator, Scale, Sparkles, TrendingUp, 
  MessageCircle, ArrowRight, ShieldCheck, Check, Edit2 
} from 'lucide-react';

interface RateCalculatorModalProps {
  rates: DailyGoldSilverRates;
  onClose: () => void;
  onRequestCustomOrder: (weightGrams: number, metal: MetalType) => void;
  isStaffMode: boolean;
  onUpdateRates?: (updatedRates: DailyGoldSilverRates) => void;
}

export const RateCalculatorModal: React.FC<RateCalculatorModalProps> = ({
  rates,
  onClose,
  onRequestCustomOrder,
  isStaffMode,
  onUpdateRates,
}) => {
  const [selectedMetal, setSelectedMetal] = useState<MetalType>('Gold 22K (916)');
  const [weightGrams, setWeightGrams] = useState<number>(15.0);
  const [makingPercent, setMakingPercent] = useState<number>(10.0);
  const [includeGst, setIncludeGst] = useState<boolean>(true);

  // Staff mode rate editor state
  const [isEditingRates, setIsEditingRates] = useState(false);
  const [tempRates, setTempRates] = useState<DailyGoldSilverRates>({ ...rates });

  // Compute metal price per gram
  const getRatePerGram = (metal: MetalType): number => {
    switch (metal) {
      case 'Gold 24K':
        return rates.gold24kPer10g / 10;
      case 'Gold 22K (916)':
        return rates.gold22kPer10g / 10;
      case 'Gold 18K':
        return rates.gold18kPer10g / 10;
      case 'Silver (925)':
        return rates.silverPer10g / 10;
    }
  };

  const ratePerGram = getRatePerGram(selectedMetal);
  const rawMetalCost = weightGrams * ratePerGram;
  const makingCharges = (rawMetalCost * makingPercent) / 100;
  const subtotal = rawMetalCost + makingCharges;
  const gstAmount = includeGst ? subtotal * 0.03 : 0;
  const totalAmount = Math.round(subtotal + gstAmount);

  const handleSaveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateRates) {
      await onUpdateRates(tempRates);
    }
    setIsEditingRates(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-amber-300 relative my-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-sm font-bold"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center pb-4 border-b border-stone-200">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold mb-1">
            <Calculator className="w-3.5 h-3.5 text-amber-700" />
            वर्मा अलंकार ज्वेलर्स • डिजिटल रेट कैलकुलेटर
          </div>
          <h3 className="text-xl font-bold font-serif text-stone-900">
            सोने-चांदी का सटीक भाव निकालें
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            वजन एवं शुद्धता दर्ज कर तुरंत पारदर्शी मेकिंग चार्ज व कुल लागत जानें।
          </p>
        </div>

        {/* Staff Rate Editor Bar if toggled */}
        {isStaffMode && (
          <div className="my-3 p-3 bg-amber-50 rounded-xl border border-amber-300 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-950 flex items-center gap-1">
                <Edit2 className="w-3.5 h-3.5 text-amber-700" />
                स्टाफ कंट्रोल: आज का भाव बदलें
              </span>
              <button
                type="button"
                onClick={() => setIsEditingRates(!isEditingRates)}
                className="text-amber-800 underline font-semibold text-xs"
              >
                {isEditingRates ? 'कैंसिल करें' : 'भाव संपादित करें'}
              </button>
            </div>

            {isEditingRates && (
              <form onSubmit={handleSaveRates} className="mt-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700">24K सोना /10g:</label>
                    <input
                      type="number"
                      value={tempRates.gold24kPer10g}
                      onChange={(e) => setTempRates({ ...tempRates, gold24kPer10g: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700">22K 916 सोना /10g:</label>
                    <input
                      type="number"
                      value={tempRates.gold22kPer10g}
                      onChange={(e) => setTempRates({ ...tempRates, gold22kPer10g: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700">18K सोना /10g:</label>
                    <input
                      type="number"
                      value={tempRates.gold18kPer10g}
                      onChange={(e) => setTempRates({ ...tempRates, gold18kPer10g: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700">चांदी /किलो:</label>
                    <input
                      type="number"
                      value={tempRates.silverPerKg}
                      onChange={(e) => {
                        const kg = Number(e.target.value);
                        setTempRates({ ...tempRates, silverPerKg: kg, silverPer10g: Math.round(kg / 100) });
                      }}
                      className="w-full px-2 py-1 border rounded text-xs bg-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-1.5 bg-red-900 text-amber-200 rounded font-bold text-xs"
                >
                  नया भाव सेव करें
                </button>
              </form>
            )}
          </div>
        )}

        {/* Calculator Controls */}
        <div className="py-4 space-y-4 text-xs">
          {/* Metal Select */}
          <div>
            <label className="block font-bold text-stone-700 mb-1.5">
              1. धातु व शुद्धता चुनें (Select Metal):
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Gold 22K (916)', 'Gold 24K', 'Gold 18K', 'Silver (925)'] as MetalType[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMetal(m)}
                  className={`p-2 rounded-lg border font-semibold text-left transition-colors flex flex-col ${
                    selectedMetal === m
                      ? 'bg-red-950 text-amber-300 border-red-950 shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <span className="text-xs">{m}</span>
                  <span className="text-[10px] opacity-80 mt-0.5">
                    भाव: ₹{Math.round(getRatePerGram(m))}/ग्राम
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Weight input and slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-stone-700">
                2. वजन (Weight in Grams):
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="500"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(parseFloat(e.target.value) || 0)}
                  className="w-20 px-2 py-1 text-center font-bold text-sm bg-stone-50 border border-stone-300 rounded"
                />
                <span className="font-bold text-stone-600">ग्राम</span>
              </div>
            </div>

            <input
              type="range"
              min={selectedMetal.includes('Silver') ? '5' : '1'}
              max={selectedMetal.includes('Silver') ? '350' : '100'}
              step="0.5"
              value={weightGrams}
              onChange={(e) => setWeightGrams(parseFloat(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
              <span>हल्का वजन (अंगूठी/चेन)</span>
              <span>मध्यम (झुमका/कड़ा)</span>
              <span>भारी (गुलबंद/रानी हार/पायल)</span>
            </div>
          </div>

          {/* Making Charges slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-bold text-stone-700">
                3. कारीगरी मेकिंग चार्ज (Making Charges %):
              </label>
              <span className="font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                {makingPercent}%
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="18"
              step="0.5"
              value={makingPercent}
              onChange={(e) => setMakingPercent(parseFloat(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <p className="text-[10px] text-stone-500">
              * सादा चेन/कड़े के लिए 8%-10%, नक्काशीदार व ब्राइडल सेट के लिए 10%-12%
            </p>
          </div>

          {/* GST checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="gstCheck"
              checked={includeGst}
              onChange={(e) => setIncludeGst(e.target.checked)}
              className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
            />
            <label htmlFor="gstCheck" className="text-xs text-stone-700 cursor-pointer">
              3% सरकारी जीएसटी शामिल करें (पक्का बिल एवं शुद्धता वारंटी कार्ड सहित)
            </label>
          </div>

          {/* Price Calculation Summary Display */}
          <div className="p-4 bg-gradient-to-br from-amber-50 to-stone-50 rounded-xl border border-amber-300 space-y-2">
            <div className="flex justify-between text-stone-600">
              <span>शुद्ध धातु मूल्य ({weightGrams} gm):</span>
              <span className="font-semibold text-stone-800">{formatINR(rawMetalCost)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>कारीगरी (Making {makingPercent}%):</span>
              <span className="font-semibold text-stone-800">{formatINR(makingCharges)}</span>
            </div>
            {includeGst && (
              <div className="flex justify-between text-stone-600">
                <span>जीएसटी (3% GST):</span>
                <span className="font-semibold text-stone-800">{formatINR(gstAmount)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-amber-200 flex justify-between items-baseline">
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-500 block">
                  कुल अनुमानित लागत (Total Estimated Cost):
                </span>
                <span className="text-2xl font-extrabold text-red-950 font-serif">
                  {formatINR(totalAmount)}
                </span>
              </div>
              <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                100% 916 हॉलमार्क
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-stone-200 space-y-2">
          <button
            type="button"
            onClick={() => {
              const msg = `🙏 नमस्ते गंगा वर्मा जी (वर्मा अलंकार ज्वेलर्स),
मैंने आपके कैलकुलेटर पर इस आभूषण का भाव निकाला है:
- धातु: ${selectedMetal}
- वजन: ${weightGrams} ग्राम
- मेकिंग: ${makingPercent}%
- अनुमानित कुल लागत: ₹${totalAmount.toLocaleString('en-IN')}

कृपया मुझे बताएं कि क्या यह आभूषण इसी बजट में तैयार हो सकता है?`;
              openWhatsApp(SHOP_INFO.whatsappNumber, msg);
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>यह कैलकुलेशन व्हाट्सएप पर भेजें</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestCustomOrder(weightGrams, selectedMetal);
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>इस वजन ({weightGrams}g) का कस्टम आभूषण आर्डर करें</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
