import React from 'react';
import { SHOP_INFO } from '../data/catalogData';
import { 
  X, Phone, MapPin, Clock, ShieldCheck, Gem, 
  Sparkles, Gift, MessageCircle, Award, Navigation 
} from 'lucide-react';

interface ShopInfoModalProps {
  onClose: () => void;
  onOpenCustomOrder: () => void;
}

export const ShopInfoModal: React.FC<ShopInfoModalProps> = ({
  onClose,
  onOpenCustomOrder,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-amber-300 relative my-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center font-bold"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header with VAJ Emblem */}
        <div className="text-center pb-6 border-b border-stone-200">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-950 via-red-900 to-amber-900 mx-auto mb-3 flex flex-col items-center justify-center border-2 border-amber-400 shadow-md">
            <span className="text-sm font-extrabold text-amber-300 tracking-wider">💎 VAJ</span>
            <span className="text-[8px] text-amber-200 font-medium">SINCE 1998</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-red-950">
            वर्मा अलंकार ज्वेलर्स
          </h2>
          <p className="text-sm font-semibold text-stone-700 mt-0.5">
            Verma Alankar Jewelers
          </p>

          <div className="mt-2 inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-950 font-bold text-xs border border-amber-300">
            प्रोप्राइटर: गंगा वर्मा (ग्राम प्रधान - बसडिला)
          </div>

          <p className="text-xs text-amber-900 italic mt-2">
            "आपकी अपनी विश्वसनीय ज्वेलरी दुकान • हर खुशी के लिए खास आभूषण"
          </p>
        </div>

        {/* Features from the brand poster */}
        <div className="py-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center flex-shrink-0">
              <Gem className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-stone-900">
                शुद्ध सोना एवं चांदी के आभूषण
              </h4>
              <p className="text-[11px] text-stone-600 mt-0.5">
                100% 916 BIS हॉलमार्क सरकारी प्रमाणित शुद्धता एवं हॉलमार्क मुहर।
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-stone-900">
                कस्टम डिजाइन (ऑर्डर पर तैयार)
              </h4>
              <p className="text-[11px] text-stone-600 mt-0.5">
                आपकी पसंद, वजन व फोटो के अनुसार अनुभवी कारीगरों द्वारा हस्तनिर्मित गढ़ाई।
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center flex-shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-stone-900">
                शादी-विवाह एवं सभी अवसरों के लिए खास
              </h4>
              <p className="text-[11px] text-stone-600 mt-0.5">
                दुल्हन का सम्पूर्ण जेवर सेट, गुलबंद, मंगलसूत्र, नथ, पायल और बिछिया।
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-stone-900">
                किफायती दाम और भरोसेमंद गुणवत्ता
              </h4>
              <p className="text-[11px] text-stone-600 mt-0.5">
                कंप्यूटरीकृत डिजिटल कांटा तौल रसीद, न्यूनतम मेकिंग चार्ज एवं पक्का बिल।
              </p>
            </div>
          </div>
        </div>

        {/* Address & Contact Info Box */}
        <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-3">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-red-800 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block text-stone-800 text-xs sm:text-sm">दुकान का पता (Store Address):</strong>
              <p className="text-stone-600 mt-0.5">
                {SHOP_INFO.address}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block text-stone-800">खुलने का समय (Store Timings):</strong>
              <p className="text-stone-600 mt-0.5">
                प्रातः 09:00 बजे से रात्रि 08:30 बजे तक (सप्ताह के सातों दिन खुला)
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block text-stone-800">संपर्क सूत्र (Call / WhatsApp):</strong>
              <p className="text-stone-800 font-semibold mt-0.5 flex gap-3">
                <a href={`tel:${SHOP_INFO.phone1}`} className="hover:text-red-900 underline">
                  {SHOP_INFO.phone1}
                </a>
                <span>•</span>
                <a href={`tel:${SHOP_INFO.phone2}`} className="hover:text-red-900 underline">
                  {SHOP_INFO.phone2}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <a
            href={`tel:${SHOP_INFO.phone1}`}
            className="flex-1 py-2.5 px-4 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>गंगा वर्मा जी को कॉल करें ({SHOP_INFO.phone1})</span>
          </a>

          <a
            href={`https://wa.me/91${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent('नमस्ते गंगा वर्मा जी, वर्मा अलंकार ज्वेलर्स में दुकान विजिट या आभूषण के लिए जानकारी चाहिए।')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>व्हाट्सएप पर चैट करें</span>
          </a>
        </div>
      </div>
    </div>
  );
};
