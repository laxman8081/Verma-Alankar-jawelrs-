import React from 'react';
import { SHOP_INFO } from '../data/catalogData';
import { Phone, MapPin, Clock, ShieldCheck, Gem, Sparkles, MessageCircle, Lock, Code2 } from 'lucide-react';
import { AppTab } from './Navbar';

interface FooterProps {
  setActiveTab: (tab: AppTab) => void;
  onOpenCalculator: () => void;
  onOpenShopInfo: () => void;
  isOwner: boolean;
  onOpenOwnerLogin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  setActiveTab,
  onOpenCalculator,
  onOpenShopInfo,
  isOwner,
  onOpenOwnerLogin,
}) => {
  return (
    <footer className="bg-gradient-to-b from-stone-900 to-black text-amber-100/90 pt-12 pb-8 border-t-2 border-amber-500/40 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-stone-800 text-xs">
          {/* Col 1: Shop Brand, Official Logo & Owner Photo */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-full bg-white border border-amber-400 p-0.5 flex items-center justify-center overflow-hidden flex-shrink-0">
                <img
                  src="/assets/aistudio/1000458525-removebg-preview_bca9c03d.png"
                  alt="VAJ Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="text-base font-bold font-serif text-amber-200">
                  वर्मा अलंकार ज्वेलर्स
                </h3>
                <p className="text-[10px] text-amber-400 font-medium">
                  SINCE 1998 • 28+ वर्षों का विश्वास
                </p>
              </div>
            </div>

            <div className="p-2.5 bg-white/5 border border-amber-500/25 rounded-xl flex items-center gap-3 text-amber-200">
              <img
                src="/assets/aistudio/IMG-20261108-WA0000_15f84323.jpg"
                alt="प्रोप्राइटर गंगा वर्मा"
                className="w-11 h-11 rounded-full object-cover border border-amber-400 flex-shrink-0"
              />
              <div>
                <span className="font-bold text-amber-300 block">प्रोप्राइटर: गंगा वर्मा</span>
                <span className="text-[11px] text-stone-300">ग्राम प्रधान - बसडिला</span>
              </div>
            </div>

            <p className="text-stone-400 leading-relaxed">
              आपकी अपनी विश्वसनीय ज्वेलरी दुकान। शुद्ध 916 हॉलमार्क सोने एवं विशुद्ध चांदी के आभूषणों के विश्वसनीय विक्रेता।
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="font-bold text-amber-300 uppercase tracking-wider mb-3 text-xs">
              त्वरित सेवाएं (Quick Links)
            </h4>
            <ul className="space-y-2 text-stone-300">
              <li>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>•</span> डिजिटल कैटलॉग ब्राउज करें
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('track')}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>•</span> कस्टम ऑर्डर लाइव ट्रैकिंग
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('custom')}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>•</span> नया कस्टम आभूषण ऑर्डर दें
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenCalculator}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>•</span> आज का सोने-चांदी भाव कैलकुलेटर
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenShopInfo}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5"
                >
                  <span>•</span> दुकान परिचय व विशेषताएं
                </button>
              </li>
              {!isOwner && (
                <li className="pt-1">
                  <button
                    onClick={onOpenOwnerLogin}
                    className="text-amber-400/80 hover:text-amber-300 transition-colors flex items-center gap-1.5"
                  >
                    <Lock className="w-3 h-3" />
                    <span>मालिक लॉगिन (Owner Access)</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Trust Badges */}
          <div>
            <h4 className="font-bold text-amber-300 uppercase tracking-wider mb-3 text-xs">
              हमारी 4 मुख्य विशेषताएं
            </h4>
            <ul className="space-y-2.5 text-stone-300">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>100% 916 BIS हॉलमार्क शुद्धता गारंटी</span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>कस्टम डिजाइन व कुशल कारीगरों द्वारा गढ़ाई</span>
              </li>
              <li className="flex items-start gap-2">
                <Gem className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>शादी-विवाह के लिए खास सम्पूर्ण दुल्हन सेट</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>किफायती मेकिंग चार्ज व कंप्यूटरीकृत वजन रसीद</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Shop Location, Hotline & Developer Credit */}
          <div className="space-y-3">
            <h4 className="font-bold text-amber-300 uppercase tracking-wider mb-3 text-xs">
              दुकान का पता व संपर्क
            </h4>
            <div className="flex items-start gap-2 text-stone-300">
              <MapPin className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{SHOP_INFO.address}</span>
            </div>

            <div className="flex items-center gap-2 text-stone-300">
              <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>सुबह 9:00 बजे से रात 8:30 बजे तक</span>
            </div>

            <div className="pt-1 flex flex-col gap-2">
              <a
                href={`tel:${SHOP_INFO.phone1}`}
                className="inline-flex items-center gap-2 text-amber-300 font-bold hover:text-white"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>कॉल: {SHOP_INFO.phone1}, {SHOP_INFO.phone2}</span>
              </a>

              <a
                href={`https://wa.me/91${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(
                  'नमस्ते गंगा वर्मा जी, वर्मा अलंकार ज्वेलर्स से बात करनी है।'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>व्हाट्सएप पर संपर्क करें</span>
              </a>
            </div>

            {/* Developer Photo & Credit */}
            <div className="mt-3 p-2.5 bg-white/5 border border-amber-500/20 rounded-xl flex items-center gap-3">
              <img
                src="/assets/aistudio/laxman-professional_c16af4b7.jpg"
                alt="Laxman Verma - Website Developer"
                className="w-10 h-10 rounded-full object-cover border border-amber-400 flex-shrink-0"
              />
              <div>
                <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1">
                  <Code2 className="w-3 h-3" /> Website Developer
                </span>
                <span className="font-bold text-amber-100 block">Laxman Verma (लक्ष्मण वर्मा)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 gap-3">
          <p>© 1998 - 2026 वर्मा अलंकार ज्वेलर्स (Verma Alankar Jewelers). सर्वाधिकार सुरक्षित।</p>
          <p className="text-stone-400">
            प्रोप्राइटर: <strong className="text-amber-300 font-medium">गंगा वर्मा</strong> • Developed by{' '}
            <strong className="text-amber-300 font-medium">Laxman Verma</strong>
          </p>
        </div>
      </div>
    </footer>
  );
};
