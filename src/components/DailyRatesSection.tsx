import React from 'react';
import { DailyGoldSilverRates, MetalType } from '../types';
import { formatINR } from '../utils/formatters';
import { SHOP_INFO } from '../data/catalogData';
import { 
  TrendingUp, ShieldCheck, Scale, Clock, Calculator, 
  HelpCircle, CheckCircle, ArrowRight, Sparkles 
} from 'lucide-react';

interface DailyRatesSectionProps {
  rates: DailyGoldSilverRates;
  onOpenCalculator: () => void;
  onRequestCustomOrder: () => void;
}

export const DailyRatesSection: React.FC<DailyRatesSectionProps> = ({
  rates,
  onOpenCalculator,
  onRequestCustomOrder,
}) => {
  return (
    <section className="py-6 sm:py-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-semibold mb-2">
          <Clock className="w-3.5 h-3.5 text-amber-700" />
          {rates.lastUpdated}
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900">
          आज का सोना-चांदी बाजार भाव
        </h2>
        <p className="text-stone-600 text-sm mt-1.5">
          वर्मा अलंकार ज्वेलर्स (प्रो. गंगा वर्मा) — 100% पारदर्शी दरें एवं शुद्धता गारंटी
        </p>
      </div>

      {/* Rate Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 22K Gold (916) - Most Popular */}
        <div className="bg-gradient-to-br from-amber-50 to-amber-100/60 rounded-2xl p-5 border-2 border-amber-400 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-red-800 text-amber-200 text-[10px] font-bold uppercase tracking-wider">
            सर्वाधिक लोकप्रिय
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-amber-900 text-xs font-bold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>22 कैरेट सोना (916)</span>
            </div>
            <p className="text-xs text-stone-500">
              हॉलमार्क आभूषणों के लिए मानक
            </p>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-bold font-serif text-red-950">
                {formatINR(rates.gold22kPer10g)}
              </span>
              <span className="text-xs text-stone-600 block mt-0.5">प्रति 10 ग्राम (1 तोला)</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-amber-200/80 text-[11px] text-amber-900 font-semibold flex items-center justify-between">
            <span>प्रति ग्राम भाव:</span>
            <span>{formatINR(rates.gold22kPer10g / 10)}/g</span>
          </div>
        </div>

        {/* 24K Pure Gold */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-stone-700 text-xs font-bold mb-1">
              <span>24 कैरेट शुद्ध सोना (999)</span>
            </div>
            <p className="text-xs text-stone-500">
              सिक्के, बिस्किट एवं निवेश
            </p>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-bold font-serif text-stone-900">
                {formatINR(rates.gold24kPer10g)}
              </span>
              <span className="text-xs text-stone-600 block mt-0.5">प्रति 10 ग्राम</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-stone-700 font-semibold flex items-center justify-between">
            <span>प्रति ग्राम भाव:</span>
            <span>{formatINR(rates.gold24kPer10g / 10)}/g</span>
          </div>
        </div>

        {/* 18K Gold */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-stone-700 text-xs font-bold mb-1">
              <span>18 कैरेट सोना (750)</span>
            </div>
            <p className="text-xs text-stone-500">
              डायमंड व फैंसी स्टोन ज्वेलरी
            </p>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-bold font-serif text-stone-900">
                {formatINR(rates.gold18kPer10g)}
              </span>
              <span className="text-xs text-stone-600 block mt-0.5">प्रति 10 ग्राम</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-stone-700 font-semibold flex items-center justify-between">
            <span>प्रति ग्राम भाव:</span>
            <span>{formatINR(rates.gold18kPer10g / 10)}/g</span>
          </div>
        </div>

        {/* Fine Silver 925 */}
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-5 border border-slate-300 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-slate-800 text-xs font-bold mb-1">
              <span>विशुद्ध चांदी (925 Fine)</span>
            </div>
            <p className="text-xs text-stone-500">
              पायल, बिछिया, बर्तन व सिक्के
            </p>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-bold font-serif text-slate-950">
                {formatINR(rates.silverPerKg)}
              </span>
              <span className="text-xs text-slate-600 block mt-0.5">प्रति 1 किलोग्राम</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-800 font-semibold flex items-center justify-between">
            <span>प्रति 10 ग्राम:</span>
            <span>{formatINR(rates.silverPer10g)}/10g</span>
          </div>
        </div>
      </div>

      {/* Action CTA Bar */}
      <div className="p-6 bg-gradient-to-r from-red-950 via-red-900 to-amber-950 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
        <div>
          <h3 className="text-lg font-bold font-serif text-amber-100">
            अपने बजट और वजन के अनुसार कीमत जानना चाहते हैं?
          </h3>
          <p className="text-xs text-amber-200/90 mt-0.5">
            हमारे लाइव कैलकुलेटर का उपयोग करें — मेकिंग चार्ज और वजन दर्ज कर तुरंत सटीक अनुमान पाएं।
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCalculator}
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-red-950 font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Calculator className="w-4 h-4 text-red-900" />
            <span>कैलकुलेटर खोलें</span>
          </button>

          <button
            onClick={onRequestCustomOrder}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm transition-colors border border-amber-300/40"
          >
            <span>ऑर्डर दें</span>
          </button>
        </div>
      </div>

      {/* FAQ & Buying Guide */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
        <h3 className="text-lg font-bold font-serif text-stone-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-700" />
          सोना-चांदी खरीदते समय ध्यान देने योग्य जरूरी बातें
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
            <h4 className="font-bold text-stone-900 text-sm mb-1">
              1. 916 हॉलमार्क का क्या अर्थ है?
            </h4>
            <p className="text-stone-600 leading-relaxed">
              916 का अर्थ है कि आभूषण में 91.6% शुद्ध सोना है (यानी 22 कैरेट)। भारत सरकार के मानक ब्यूरो (BIS) द्वारा प्रमाणित लेजर मुहर हर आभूषण पर अनिवार्य रूप से लगी होती है।
            </p>
          </div>

          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
            <h4 className="font-bold text-stone-900 text-sm mb-1">
              2. मेकिंग चार्ज (गढ़ाई खर्च) कैसे तय होता है?
            </h4>
            <p className="text-stone-600 leading-relaxed">
              सादे कड़े या चेन में कम मेकिंग चार्ज (8%-10%) लगता है, जबकि बारीक नक्काशीदार ब्राइडल हार या कुंदन काम में कुशल कारीगरों का श्रम अधिक होता है (10%-12%)। हमारे यहां मेकिंग चार्ज पूरी तरह पारदर्शी है।
            </p>
          </div>

          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
            <h4 className="font-bold text-stone-900 text-sm mb-1">
              3. पुराना सोना बदलकर नया बनवाने की सुविधा:
            </h4>
            <p className="text-stone-600 leading-relaxed">
              गंगा वर्मा जी की दुकान पर आप अपना पुराना सोना लाकर उसकी कंप्यूटर जांच करवा सकते हैं और उचित भाव पर नया आभूषण तैयार करवा सकते हैं।
            </p>
          </div>

          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
            <h4 className="font-bold text-stone-900 text-sm mb-1">
              4. शादी-विवाह के आर्डर में समय:
            </h4>
            <p className="text-stone-600 leading-relaxed">
              शादी के संपूर्ण दुल्हन सेट के लिए कृपया लगन की तारीख से 10 से 15 दिन पूर्व ऑर्डर बुक कराएं, ताकि हमारे कारीगर पूरी तसल्ली और उच्च फिनिशिंग के साथ आभूषण तैयार कर सकें।
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
