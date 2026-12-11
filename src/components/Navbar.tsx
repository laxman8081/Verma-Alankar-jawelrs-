import React from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Sparkles,
  Search,
  PlusCircle,
  Clock,
  Shield,
  Sliders,
  Lock,
  ShieldCheck,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { SHOP_INFO } from '../data/catalogData';
import { OwnerVerificationResult } from '../firebase';

export type AppTab = 'catalog' | 'track' | 'custom' | 'rates' | 'about' | 'admin';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onOpenCalculator: () => void;
  onOpenCustomModal: () => void;
  onOpenShopInfo: () => void;
  authStatus: OwnerVerificationResult;
  isStaffMode: boolean;
  setIsStaffMode: (val: boolean) => void;
  onOpenOwnerLogin: () => void;
  onLogout: () => void;
  orderCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenCalculator,
  onOpenCustomModal,
  onOpenShopInfo,
  authStatus,
  isStaffMode,
  setIsStaffMode,
  onOpenOwnerLogin,
  onLogout,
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

        <div className="flex items-center gap-2 sm:gap-3 ml-auto text-xs">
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
            href={`https://wa.me/91${SHOP_INFO.whatsappNumber}?text=${encodeURIComponent(
              'नमस्ते गंगा वर्मा जी, वर्मा अलंकार ज्वेलर्स से संपर्क करना है।'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 bg-emerald-700/80 hover:bg-emerald-600 text-white px-2 py-0.5 rounded text-[11px] font-medium transition-colors"
          >
            <MessageCircle className="w-3 h-3" />
            <span>व्हाट्सएप</span>
          </a>

          {/* Owner-Only Secure Auth Controls */}
          {authStatus.isOwner ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsStaffMode(!isStaffMode)}
                className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border tracking-wider transition-all flex items-center gap-1 ${
                  isStaffMode
                    ? 'bg-amber-400 text-red-950 border-amber-300'
                    : 'text-amber-200 border-amber-500/50 hover:bg-white/10'
                }`}
                title="Toggle Owner Staff Mode"
              >
                <ShieldCheck className="w-3 h-3" />
                <span>{isStaffMode ? 'स्टाफ मोड ON' : 'स्टाफ मोड OFF'}</span>
              </button>

              <button
                onClick={onLogout}
                className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-800 hover:bg-red-700 text-white border border-red-500/40 flex items-center gap-1"
                title="Logout Owner Session"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">लॉगआउट</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenOwnerLogin}
              className="px-2 py-0.5 rounded text-[10px] font-semibold text-amber-300/80 border border-amber-600/40 hover:text-amber-100 hover:border-amber-400/60 transition-all flex items-center gap-1"
              title="Owner Login"
            >
              <Lock className="w-3 h-3" />
              <span>मालिक लॉगिन</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Branding Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Brand Emblem & Titles with Official Logo */}
        <div
          onClick={() => setActiveTab('catalog')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white p-0.5 shadow-md border-2 border-amber-400 flex-shrink-0 group-hover:scale-105 transition-transform overflow-hidden">
            <img
              src="/assets/aistudio/1000458525-removebg-preview_bca9c03d.png"
              alt="Verma Alankar Jewelers Logo"
              className="w-full h-full object-contain"
            />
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

          {authStatus.isOwner && isStaffMode && (
            <button
              onClick={() => setActiveTab('admin')}
              className="hidden md:flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-red-950 border border-amber-500 transition-colors shadow-xs"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Owner Dashboard</span>
            </button>
          )}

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
            {authStatus.isOwner && orderCount > 0 && (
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

          {authStatus.isOwner && isStaffMode && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold rounded-t-md transition-all whitespace-nowrap border-b-2 ${
                activeTab === 'admin'
                  ? 'border-amber-600 text-red-950 bg-amber-100/80'
                  : 'border-transparent text-amber-900 hover:bg-amber-50'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-red-800" />
              <span>मालिक डैशबोर्ड (Owner Admin)</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
