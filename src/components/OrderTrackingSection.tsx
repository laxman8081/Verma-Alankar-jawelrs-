import React, { useState, useEffect } from 'react';
import { CustomOrder, OrderStage, OrderTrackingPublic } from '../types';
import { formatINR, openWhatsApp, generateOrderWhatsAppMessage } from '../utils/formatters';
import { SHOP_INFO } from '../data/catalogData';
import { fetchPublicOrderTracking } from '../services/firestoreService';
import {
  Search,
  Clock,
  Calendar,
  Phone,
  FileText,
  ShieldCheck,
  Sparkles,
  Printer,
  MessageCircle,
  AlertCircle,
  ChevronRight,
  Check,
  Lock,
} from 'lucide-react';

interface OrderTrackingSectionProps {
  orders: CustomOrder[];
  onRequestNewOrder: () => void;
  isOwner: boolean;
  isStaffMode: boolean;
  onUpdateOrderStatus?: (orderId: string, newStage: OrderStage) => void;
}

const STAGE_CONFIG: Record<OrderStage, { label: string; hindiLabel: string; color: string; step: number }> = {
  booked: { label: 'Order Booked', hindiLabel: 'बयाना एवं ऑर्डर दर्ज', color: 'bg-blue-600', step: 1 },
  design_cad: { label: 'Design Approved', hindiLabel: 'डिजाइन व सांचा स्वीकृत', color: 'bg-indigo-600', step: 2 },
  crafting: { label: 'Handcrafting', hindiLabel: 'कारीगर द्वारा गढ़ाई कार्य', color: 'bg-amber-600', step: 3 },
  hallmarking: { label: 'Hallmark Certification', hindiLabel: 'BIS 916 हॉलमार्किंग जांच', color: 'bg-purple-600', step: 4 },
  ready: { label: 'Ready for Pickup', hindiLabel: 'तैयार है - दुकान से प्राप्त करें', color: 'bg-emerald-600', step: 5 },
  delivered: { label: 'Delivered', hindiLabel: 'सकुशल सुपुर्दगी पूर्ण', color: 'bg-stone-800', step: 6 },
};

export const OrderTrackingSection: React.FC<OrderTrackingSectionProps> = ({
  orders,
  onRequestNewOrder,
  isOwner,
  isStaffMode,
  onUpdateOrderStatus,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<CustomOrder | null>(isOwner ? orders[0] || null : null);
  const [publicTrackingResult, setPublicTrackingResult] = useState<OrderTrackingPublic | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  useEffect(() => {
    if (isOwner && orders.length > 0 && !searchedOrder) {
      setSearchedOrder(orders[0]);
    }
    if (!isOwner) {
      setSearchedOrder(null);
      setShowReceiptModal(false);
    }
  }, [isOwner, orders]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchInput.trim();
    if (!query) return;

    setHasSearched(true);

    if (isOwner) {
      const qLower = query.toLowerCase();
      const found = orders.find(
        (o) =>
          o.orderId.toLowerCase() === qLower ||
          o.orderId.toLowerCase().includes(qLower) ||
          o.customerPhone.includes(qLower) ||
          o.customerName.toLowerCase().includes(qLower)
      );
      setSearchedOrder(found || null);
      return;
    }

    // Public visitor: exact Order ID lookup in sanitized orderTracking (zero PII)
    setSearching(true);
    try {
      const result = await fetchPublicOrderTracking(query);
      setPublicTrackingResult(result);
    } catch {
      setPublicTrackingResult(null);
    } finally {
      setSearching(false);
    }
  };

  const handleQuickSelect = (order: CustomOrder) => {
    if (!isOwner) return;
    setSearchedOrder(order);
    setSearchInput(order.orderId);
    setHasSearched(true);
  };

  // Active display item (either full Owner order OR sanitized Public tracking summary)
  const activeDisplay = isOwner ? searchedOrder : publicTrackingResult;

  return (
    <section className="py-6 sm:py-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-900 border border-red-300 text-xs font-semibold mb-2">
          <Clock className="w-3.5 h-3.5 text-red-700" />
          लाइव ऑर्डर ट्रैकिंग सिस्टम • कस्टम ज्वेलरी
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900">
          अपने आभूषण ऑर्डर की स्थिति जांचें
        </h2>
        <p className="text-stone-600 text-sm mt-1.5">
          {isOwner
            ? 'ऑर्डर नंबर, नाम या मोबाइल नंबर दर्ज कर पूरा ऑर्डर और भुगतान विवरण देखें।'
            : 'गोपनीयता सुरक्षा हेतु अपना सटीक ऑर्डर नंबर (उदा: VAJ-2026-101) दर्ज कर आभूषण निर्माण की स्थिति देखें।'}
        </p>
      </div>

      {/* Search Box */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-amber-200 shadow-sm mb-8">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-700" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={
                isOwner
                  ? 'ऑर्डर नंबर (उदा: VAJ-2026-101), नाम या मोबाइल नंबर दर्ज करें...'
                  : 'अपना सटीक ऑर्डर नंबर दर्ज करें (उदा: VAJ-2026-101)...'
              }
              className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-600/50 focus:border-amber-600 text-sm sm:text-base font-medium"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-6 py-3 bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-sm sm:text-base rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 flex-shrink-0"
          >
            <Search className="w-4 h-4 text-amber-300" />
            <span>{searching ? 'खोज रहे हैं...' : 'ऑर्डर खोजें'}</span>
          </button>
        </form>

        {/* Quick Select only shown to verified Owner to protect customer privacy */}
        {isOwner && orders.length > 0 && (
          <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-stone-500 font-medium">मालिक त्वरित चयन (Owner Quick Select):</span>
            {orders.slice(0, 8).map((o) => (
              <button
                key={o.orderId}
                type="button"
                onClick={() => handleQuickSelect(o)}
                className={`px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  searchedOrder?.orderId === o.orderId
                    ? 'bg-amber-100 text-amber-950 border-amber-400'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <span>{o.orderId}</span>
                <span className="text-[11px] text-stone-500">({o.customerName.split(' ')[0]})</span>
              </button>
            ))}
          </div>
        )}

        {!isOwner && (
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center gap-2 text-xs text-stone-500">
            <Lock className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
            <span>
              ग्राहक गोपनीयता सुरक्षा: पब्लिक मोड में केवल सटीक Order ID द्वारा निर्माण स्थिति दिखती है। मोबाइल व बकाया राशि केवल दुकान मालिक देख सकते हैं।
            </span>
          </div>
        )}
      </div>

      {/* Searched Order Results Card */}
      {activeDisplay ? (
        <div className="bg-white rounded-2xl border border-amber-300/80 shadow-md overflow-hidden mb-10">
          {/* Order Banner Header */}
          <div className="bg-gradient-to-r from-red-950 via-red-900 to-amber-950 text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded bg-amber-400 text-red-950 font-mono font-bold text-xs">
                  {activeDisplay.orderId}
                </span>
                {isOwner && searchedOrder && (
                  <span className="text-xs text-amber-200 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-300" />
                    ऑर्डर तिथि: {searchedOrder.orderDate}
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-serif text-amber-100">
                {activeDisplay.ornamentType}
              </h3>
              {isOwner && searchedOrder && (
                <p className="text-xs sm:text-sm text-amber-200/90 mt-1 flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-white">ग्राहक: {searchedOrder.customerName}</span>
                  <span>•</span>
                  <span>फोन: {searchedOrder.customerPhone}</span>
                  <span>•</span>
                  <span>स्थान: {searchedOrder.customerVillage}</span>
                </p>
              )}
            </div>

            {/* Current Stage Pill */}
            <div className="flex flex-col md:items-end gap-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-amber-300/40 text-amber-200 text-xs font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>वर्तमान स्थिति: {STAGE_CONFIG[activeDisplay.currentStage].hindiLabel}</span>
              </div>
              <p className="text-xs text-amber-300/90 font-medium">
                अपेक्षित डिलीवरी: <strong>{activeDisplay.expectedDeliveryDate}</strong>
              </p>
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="p-5 sm:p-8 bg-amber-50/20 border-b border-stone-200">
            <h4 className="text-sm font-bold uppercase tracking-wider text-stone-700 mb-6 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              आभूषण निर्माण चरण एवं प्रगति (Work Timeline)
            </h4>

            <div className="relative">
              <div className="hidden md:block absolute top-5 left-8 right-8 h-1 bg-stone-200 -z-0">
                <div
                  className="h-full bg-gradient-to-r from-red-800 to-amber-500 transition-all duration-500"
                  style={{
                    width: `${((STAGE_CONFIG[activeDisplay.currentStage].step - 1) / 5) * 100}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 relative z-10">
                {activeDisplay.milestones.map((milestone, idx) => {
                  const isCurrent = milestone.stage === activeDisplay.currentStage;
                  const isPast = milestone.completed;

                  return (
                    <div
                      key={milestone.stage}
                      className={`flex md:flex-col items-start md:items-center gap-3 md:text-center p-3 md:p-2 rounded-xl transition-all ${
                        isCurrent
                          ? 'bg-amber-100/80 md:bg-transparent border md:border-transparent border-amber-300'
                          : ''
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 transition-transform ${
                          isPast
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : isCurrent
                            ? 'bg-amber-500 text-red-950 ring-4 ring-amber-200 animate-bounce'
                            : 'bg-stone-200 text-stone-500'
                        }`}
                      >
                        {isPast ? <Check className="w-5 h-5 stroke-[3]" /> : idx + 1}
                      </div>

                      <div className="flex-1 md:w-full">
                        <div className="font-bold text-xs sm:text-sm text-stone-900 leading-tight">
                          {milestone.hindiTitle.split('(')[0]}
                        </div>
                        {milestone.date && (
                          <div className="text-[11px] font-medium text-amber-900 mt-1">{milestone.date}</div>
                        )}
                        <p className="text-[11px] text-stone-500 mt-1 line-clamp-2 md:line-clamp-3">
                          {milestone.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className={`p-5 sm:p-8 grid grid-cols-1 ${isOwner ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}>
            {/* Ornament Specs */}
            <div className="bg-stone-50 rounded-xl p-4 border border-stone-200 space-y-3">
              <h5 className="font-bold text-sm text-stone-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                आभूषण विनिर्देश (Jewelry Specifications)
              </h5>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-stone-200">
                  <span className="text-stone-500">धातु एवं शुद्धता:</span>
                  <span className="font-bold text-stone-800">
                    {activeDisplay.metal} ({activeDisplay.purity})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-200">
                  <span className="text-stone-500">अनुमानित लक्ष्य वजन:</span>
                  <span className="font-bold text-stone-800">{activeDisplay.targetWeightGrams} ग्राम</span>
                </div>
                {activeDisplay.finalWeightGrams && (
                  <div className="flex justify-between py-1 border-b border-stone-200">
                    <span className="text-stone-500">तैयार वजन (कंप्यूटर तौल):</span>
                    <span className="font-bold text-emerald-800">{activeDisplay.finalWeightGrams} ग्राम</span>
                  </div>
                )}
                {isOwner && searchedOrder?.karigarName && (
                  <div className="flex justify-between py-1 border-b border-stone-200">
                    <span className="text-stone-500">कारीगर (Master Artisan):</span>
                    <span className="font-semibold text-stone-800">{searchedOrder.karigarName}</span>
                  </div>
                )}
                {isOwner && searchedOrder?.hallmarkCertNo && (
                  <div className="flex justify-between py-1 border-b border-stone-200">
                    <span className="text-stone-500">BIS हॉलमार्क कोड:</span>
                    <span className="font-mono font-bold text-amber-900">{searchedOrder.hallmarkCertNo}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Accounts & Payments: strictly Owner-only */}
            {isOwner && searchedOrder && (
              <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-200 space-y-3">
                <h5 className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-amber-800" />
                  लेखा-जोखा एवं भुगतान (Accounts)
                </h5>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-amber-200/80">
                    <span className="text-stone-600">कुल अनुमानित राशि:</span>
                    <span className="font-bold text-base text-stone-900">
                      {formatINR(searchedOrder.estimatedTotal)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-amber-200/80">
                    <span className="text-stone-600">अग्रिम बयाना जमा (Advance):</span>
                    <span className="font-bold text-emerald-700">{formatINR(searchedOrder.advancePaid)}</span>
                  </div>

                  <div className="flex justify-between items-center py-1 border-b border-amber-200/80 bg-white/60 p-2 rounded">
                    <span className="text-stone-700 font-semibold">बाकी देय राशि (Balance):</span>
                    <span
                      className={`font-bold text-base ${
                        searchedOrder.balanceDue === 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {searchedOrder.balanceDue === 0 ? 'पूर्ण चुकता (Paid)' : formatINR(searchedOrder.balanceDue)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Help & Contact */}
            <div className="flex flex-col justify-between space-y-3 bg-stone-50 rounded-xl p-4 border border-stone-200">
              <div>
                <h5 className="font-bold text-sm text-stone-800 mb-2 flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-amber-700" />
                  सहायता व संपर्क
                </h5>
                <p className="text-xs text-stone-600 mb-4 leading-relaxed">
                  इस आभूषण के संबंध में किसी भी जानकारी के लिए सीधे गंगा वर्मा जी से संपर्क करें।
                </p>
              </div>

              <div className="space-y-2">
                {isOwner && searchedOrder && (
                  <>
                    <button
                      onClick={() => setShowReceiptModal(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-stone-800 hover:bg-stone-900 text-white font-semibold text-xs transition-colors shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-300" />
                      <span>डिजिटल रसीद पर्ची देखें (Receipt)</span>
                    </button>

                    <button
                      onClick={() => {
                        const msg = generateOrderWhatsAppMessage(searchedOrder);
                        openWhatsApp(SHOP_INFO.whatsappNumber, msg);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs transition-colors shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-white" />
                      <span>व्हाट्सएप पर स्टेटस भेजें</span>
                    </button>
                  </>
                )}

                <a
                  href={`tel:${SHOP_INFO.phone1}`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs transition-colors border border-amber-300"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-800" />
                  <span>दुकान पर कॉल करें ({SHOP_INFO.phone1})</span>
                </a>
              </div>
            </div>
          </div>

          {/* Staff Mode Controls: ONLY when Owner is authenticated and Staff Mode is ON */}
          {isOwner && isStaffMode && searchedOrder && onUpdateOrderStatus && (
            <div className="bg-amber-100/90 border-t border-amber-300 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    मालिक एडमिन कंट्रोल (Verified Owner Only)
                  </span>
                  <p className="text-xs text-amber-800">
                    इस ऑर्डर की वर्तमान प्रगति को अगले चरण में ले जाएं या स्थिति बदलें।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-stone-700">चरण बदलें:</span>
                  {(['booked', 'design_cad', 'crafting', 'hallmarking', 'ready', 'delivered'] as OrderStage[]).map(
                    (stage) => (
                      <button
                        key={stage}
                        onClick={() => onUpdateOrderStatus(searchedOrder.orderId, stage)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                          searchedOrder.currentStage === stage
                            ? 'bg-red-950 text-amber-200 ring-2 ring-amber-400'
                            : 'bg-white text-stone-800 border border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        {STAGE_CONFIG[stage].hindiLabel.split(' ')[0]}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : hasSearched ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-stone-200 p-8 shadow-xs mb-8">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-stone-800">ऑर्डर नहीं मिला</h3>
          <p className="text-stone-500 text-sm mt-1 max-w-md mx-auto">
            कृपया सही ऑर्डर आईडी (उदा: VAJ-2026-101) जांचकर पुनः प्रयास करें या सीधे दुकान पर संपर्क करें।
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={onRequestNewOrder}
              className="px-4 py-2 rounded-lg bg-red-900 text-amber-200 text-xs font-semibold hover:bg-red-800"
            >
              नया ऑर्डर अनुरोध भेजें
            </button>
          </div>
        </div>
      ) : null}

      {/* Owner-Only Full Orders Table */}
      {isOwner && (
        <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-bold text-base text-stone-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                दुकान के सक्रिय कस्टम ऑर्डर्स ({orders.length}) — Owner View
              </h3>
              <p className="text-xs text-stone-500">
                विजयपुर व बसडिला शाखा में वर्तमान में तैयार हो रहे आभूषण
              </p>
            </div>

            <button
              onClick={onRequestNewOrder}
              className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <span>+ नया कस्टम ऑर्डर दर्ज करें</span>
            </button>
          </div>

          <div className="divide-y divide-stone-100">
            {orders.map((ord) => (
              <div
                key={ord.orderId}
                onClick={() => handleQuickSelect(ord)}
                className={`py-3.5 px-3 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
                  searchedOrder?.orderId === ord.orderId
                    ? 'bg-amber-50/80 border border-amber-200'
                    : 'hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${
                      ord.currentStage === 'ready'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {ord.metal.includes('Silver') ? 'Ag' : 'Au'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-red-950">{ord.orderId}</span>
                      <span className="font-semibold text-sm text-stone-900">{ord.customerName}</span>
                      <span className="text-[11px] text-stone-500">({ord.customerVillage})</span>
                    </div>
                    <p className="text-xs text-stone-600 font-medium">{ord.ornamentType}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      ord.currentStage === 'ready'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {STAGE_CONFIG[ord.currentStage].hindiLabel}
                  </span>

                  <span className="text-xs font-bold text-stone-800">{formatINR(ord.estimatedTotal)}</span>

                  <ChevronRight className="w-4 h-4 text-stone-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Digital Receipt Modal (Owner Only) */}
      {isOwner && showReceiptModal && searchedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-amber-300 relative my-8">
            <button
              onClick={() => setShowReceiptModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 text-sm font-bold w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center"
            >
              ✕
            </button>

            <div className="text-center pb-4 border-b-2 border-dashed border-stone-300">
              <img
                src="/assets/aistudio/1000458525-removebg-preview_bca9c03d.png"
                alt="VAJ Logo"
                className="w-14 h-14 mx-auto mb-1 object-contain"
              />
              <h3 className="text-xl font-bold font-serif text-red-950">वर्मा अलंकार ज्वेलर्स</h3>
              <p className="text-xs font-semibold text-stone-700">प्रो. गंगा वर्मा (ग्राम प्रधान - बसडिला)</p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                विजयपुर बाजार, RC RAO स्कूल के पास, कुशवाहा चौराहा, बसडिला
              </p>
              <p className="text-[11px] font-mono text-stone-600">
                📞 {SHOP_INFO.phone1}, {SHOP_INFO.phone2}
              </p>
              <div className="mt-2 inline-block bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded text-xs font-bold">
                कस्टम आभूषण ऑर्डर पर्ची / रसीद
              </div>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">रसीद / ऑर्डर सं.:</span>
                <span className="font-mono font-bold text-stone-900">{searchedOrder.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">तारीख (Booking Date):</span>
                <span className="font-medium text-stone-800">{searchedOrder.orderDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">ग्राहक का नाम:</span>
                <span className="font-bold text-stone-900">{searchedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">मोबाइल / पता:</span>
                <span className="text-stone-800">
                  {searchedOrder.customerPhone} ({searchedOrder.customerVillage})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">डिलीवरी की तिथि:</span>
                <span className="font-bold text-red-900">{searchedOrder.expectedDeliveryDate}</span>
              </div>

              <div className="my-2 p-3 bg-stone-50 rounded-lg border border-stone-200">
                <div className="font-bold text-stone-900 mb-1">{searchedOrder.ornamentType}</div>
                <div className="flex justify-between text-stone-600">
                  <span>धातु: {searchedOrder.metal}</span>
                  <span>शुद्धता: {searchedOrder.purity}</span>
                </div>
                <div className="flex justify-between text-stone-600 mt-1">
                  <span>लक्ष्य वजन: {searchedOrder.targetWeightGrams} ग्राम</span>
                  {searchedOrder.finalWeightGrams && (
                    <span className="font-bold text-emerald-800">तैयार: {searchedOrder.finalWeightGrams} g</span>
                  )}
                </div>
              </div>

              <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-stone-600">अनुमानित कुल मूल्य:</span>
                  <span className="font-bold text-stone-900">{formatINR(searchedOrder.estimatedTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">अग्रिम बयाना जमा (Advance):</span>
                  <span className="font-bold text-emerald-700">{formatINR(searchedOrder.advancePaid)}</span>
                </div>
                <div className="flex justify-between text-sm pt-1 border-t border-stone-200">
                  <span className="font-bold text-stone-800">बाकी देय राशि:</span>
                  <span className="font-bold text-red-900">{formatINR(searchedOrder.balanceDue)}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-200 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>प्रिंट निकालें</span>
              </button>
              <button
                onClick={() => {
                  const msg = generateOrderWhatsAppMessage(searchedOrder);
                  openWhatsApp(SHOP_INFO.whatsappNumber, msg);
                }}
                className="flex-1 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>व्हाट्सएप शेयर</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
