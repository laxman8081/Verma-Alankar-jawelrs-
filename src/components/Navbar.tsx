import React from 'react';
import { Phone, MessageCircle, MapPin, Sparkles, Search, PlusCircle, Clock, Shield, Sliders } from 'lucide-react';
import { SHOP_INFO } from '../data/catalogData';

interface NavbarProps {
  activeTab: 'catalog' | 'track' | 'custom' | 'rates' | 'about';
  setActiveTab: (tab: 'catalog' | 'track' | 'custom' | 'rates' | 'about') => void;
  onOpenCalculator: () => void;
  onOpenCustomModal: () => void;
  onOpenShopInfo: () => void;
  isStaffMode: boolean;
  setIsStaffMode: (val: boolean) => void;
  orderCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenCalculator,
  onOpenCustomModal,
  onOpenShopInfo,
  isStaffMode,
  setIsStaffMode,
  orderCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-200/70 shadow-sm">
      {/* Top Banner - Shop Dignitary, Address & Hotlines */}
      <div className="bg-gradient-to-r from-red-950 via-red-900 to-amber-950 text-amber-100 text-xs px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            100% 916 हॉलमार्क प्रमाणित आभूषण
          </span>
          <span className="hidden md:inline-block text-amber-400/50">|</span>
          <span className="hidden md:inline-flex items-center gap-1 text-amber-200">
            <MapPin className="w-3 h-3 text-amber-400" />
            {SHOP_INFO.address}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 ml-auto text-xs">
          <span className="hidden sm:inline-block bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-400/30 text-[11px]">
            प्रो. गंगा वर्मा (ग्राम प्रधान - बसडिला)
          </span>

          <a 
            href={`tel:${SHOP_INFO.phone1}`} 
            className="flex items-center gap-1 font-semibold hover:text-amber-300 transition-colors text-amber-200"
            title="Call Shop"
          >
            <Phone className="w-3 h-3 text-emerald-400" />
            <span>{SHOP_INFO.phone1}</span>
          </a>

          <a 
            href={`https://wa.me/91${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent('नमस्ते गंगा वर्मा जी, वर्मा अलंकार ज्वेलर्स से संपर्क करना है।')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 bg-emerald-700/80 hover:bg-emerald-600 text-white px-2 py-0.5 rounded text-[11px] font-medium transition-colors"
          >
            <MessageCircle className="w-3 h-3" />
            <span>व्हाट्सएप</span>
          </a>

          <button
            onClick={() => setIsStaffMode(!isStaffMode)}
            className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold border tracking-wider transition-all ${
              isStaffMode 
                ? 'bg-amber-400 text-red-950 border-amber-300' 
                : 'text-amber-300/80 border-amber-600/40 hover:text-amber-200'
            }`}
            title="Toggle Shop Staff Admin Controls"
          >
            {isStaffMode ? '✓ स्टाफ मोड ON' : 'स्टाफ'}
          </button>
        </div>
      </div>

      {/* Main Branding Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Brand Emblem & Titles */}
        <div 
          onClick={() => setActiveTab('catalog')} 
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          {/* Emblem Icon mimicking the VAJ crest from user poster */}
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-amber-100 via-amber-200 to-amber-500 p-0.5 shadow-md flex-shrink-0 group-hover:scale-105 transition-transform">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-red-950 via-red-900 to-red-950 flex flex-col items-center justify-center text-center p-1 border border-amber-300/60">
              <span className="text-[9px] sm:text-[10px] text-amber-300 font-extrabold tracking-wider leading-none">
                💎 VAJ
              </span>
              <span className="text-[7px] text-amber-200/90 font-medium tracking-tighter">
                EST. 1998
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-red-950 font-serif leading-none">
                वर्मा अलंकार ज्वेलर्स
              </h1>
              <span className="hidden sm:inline-block text-[10px] bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider">
                Verma Alankar
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 font-medium mt-0.5 flex items-center gap-1.5">
              <span>प्रो. गंगा वर्मा</span>
              <span className="text-amber-600 font-semibold">• ग्राम प्रधान बसडिला</span>
              <span className="hidden md:inline-block text-stone-400">|</span>
              <span className="hidden md:inline-block text-amber-800 text-xs italic">
                हर खुशी के लिए खास आभूषण
              </span>
            </p>
          </div>
        </div>

        {/* Quick Actions Header */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCalculator}
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-700" />
            <span>भाव कैलकुलेटर</span>
          </button>

          <button
            onClick={onOpenCustomModal}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-red-800 to-amber-700 hover:from-red-900 hover:to-amber-800 text-white shadow-sm transition-all hover:shadow"
          >
            <PlusCircle className="w-4 h-4 text-amber-200" />
            <span className="whitespace-nowrap">नया ऑर्डर दें</span>
          </button>
        </div>
      </div>

      {/* Navigation Tab Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <nav className="flex space-x-1 sm:space-x-3 overflow-x-auto scrollbar-none py-1 border-t border-stone-100">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-md transition-all whitespace-nowrap border-b-2 ${
              activeTab === 'catalog'
                ? 'border-red-800 text-red-900 bg-red-50/60'
                : 'border-transparent text-stone-600 hover:text-red-900 hover:bg-stone-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>डिजिटल कैटलॉग (Catalog)</span>
          </button>

          <button
            onClick={() => setActiveTab('track')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-md transition-all whitespace-nowrap border-b-2 relative ${
              activeTab === 'track'
                ? 'border-red-800 text-red-900 bg-red-50/60'
                : 'border-transparent text-stone-600 hover:text-red-900 hover:bg-stone-50'
            }`}
          >
            <Search className="w-3.5 h-3.5 text-amber-600" />
            <span>ऑर्डर ट्रैकिंग (Track Order)</span>
            {orderCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-bold">
                {orderCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-md transition-all whitespace-nowrap border-b-2 ${
              activeTab === 'custom'
                ? 'border-red-800 text-red-900 bg-red-50/60'
                : 'border-transparent text-stone-600 hover:text-red-900 hover:bg-stone-50'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>कस्टम ऑर्डर बुक करें (Custom Order)</span>
          </button>

          <button
            onClick={() => setActiveTab('rates')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-md transition-all whitespace-nowrap border-b-2 ${
              activeTab === 'rates'
                ? 'border-red-800 text-red-900 bg-red-50/60'
                : 'border-transparent text-stone-600 hover:text-red-900 hover:bg-stone-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>आज का सोना-चांदी भाव (Daily Rates)</span>
          </button>

          <button
            onClick={onOpenShopInfo}
            className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-t-md transition-all whitespace-nowrap border-b-2 border-transparent text-stone-600 hover:text-red-900 hover:bg-stone-50"
          >
            <MapPin className="w-3.5 h-3.5 text-amber-600" />
            <span>दुकान परिचय व संपर्क (About)</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
