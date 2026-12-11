import React, { useState, useMemo } from 'react';
import { JewelryItem, ProductCategory, MetalType } from '../types';
import { formatINR, openWhatsApp, generateItemInquiryMessage } from '../utils/formatters';
import { SHOP_INFO } from '../data/catalogData';
import { Search, Filter, Sparkles, MessageCircle, ArrowRight, ShieldCheck, Scale, Eye, SlidersHorizontal } from 'lucide-react';

interface CatalogSectionProps {
  catalog: JewelryItem[];
  onSelectItem: (item: JewelryItem) => void;
  onRequestCustomOrder: (item?: JewelryItem) => void;
  onOpenCalculator: () => void;
}

const CATEGORIES: { id: ProductCategory; label: string; hindiLabel: string }[] = [
  { id: 'all', label: 'All Items', hindiLabel: 'सभी आभूषण' },
  { id: 'bridal', label: 'Bridal Sets', hindiLabel: 'शादी-विवाह ब्राइडल' },
  { id: 'necklaces', label: 'Necklaces & Haar', hindiLabel: 'हार एवं रानी हार' },
  { id: 'bangles', label: 'Bangles & Kadas', hindiLabel: 'कंगन व कड़ा' },
  { id: 'earrings', label: 'Earrings & Jhumkas', hindiLabel: 'झुमके व बालियां' },
  { id: 'rings', label: 'Rings', hindiLabel: 'अंगूठी (Rings)' },
  { id: 'mangalsutra', label: 'Mangalsutra', hindiLabel: 'मंगलसूत्र' },
  { id: 'silver-payal', label: 'Silver Payal', hindiLabel: 'चांदी की पायल व बिछिया' },
  { id: 'silver-pooja', label: 'Silver Utensils & Pooja', hindiLabel: 'चांदी पूजा बर्तन' },
  { id: 'coins', label: 'Coins & Bars', hindiLabel: 'सिक्के (Coins)' },
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  catalog,
  onSelectItem,
  onRequestCustomOrder,
  onOpenCalculator,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [selectedMetal, setSelectedMetal] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'weight_asc' | 'weight_desc' | 'price_asc' | 'price_desc'>('featured');
  const [maxWeight, setMaxWeight] = useState<number>(300);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    return catalog.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      // Metal filter
      if (selectedMetal !== 'all') {
        if (selectedMetal === 'gold' && !item.metal.includes('Gold')) return false;
        if (selectedMetal === 'silver' && !item.metal.includes('Silver')) return false;
      }

      // Weight filter
      if (item.weightGrams > maxWeight) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesHindi = item.hindiName.toLowerCase().includes(query);
        const matchesTag = item.tags.some(t => t.toLowerCase().includes(query));
        const matchesPurity = item.purity.toLowerCase().includes(query);
        const matchesMetal = item.metal.toLowerCase().includes(query);
        if (!matchesName && !matchesHindi && !matchesTag && !matchesPurity && !matchesMetal) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.estimatedPrice - b.estimatedPrice;
      if (sortBy === 'price_desc') return b.estimatedPrice - a.estimatedPrice;
      if (sortBy === 'weight_asc') return a.weightGrams - b.weightGrams;
      if (sortBy === 'weight_desc') return b.weightGrams - a.weightGrams;
      return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
    });
  }, [catalog, selectedCategory, selectedMetal, maxWeight, searchQuery, sortBy]);

  return (
    <section className="py-6 sm:py-8">
      {/* Banner / Poster Feature Callout */}
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-red-950 via-red-900 to-amber-950 text-white p-5 sm:p-8 shadow-md border border-amber-300/30 relative overflow-hidden">
        {/* Decorative corner borders */}
        <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-amber-500/10 blur-2xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              वर्मा अलंकार ज्वेलर्स • डिजिटल कैटलॉग
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-amber-100 tracking-tight leading-snug">
              हर खुशी के लिए खास आभूषण — शुद्धता और विश्वास का संगम
            </h2>
            <p className="text-amber-200/90 text-sm sm:text-base mt-2 leading-relaxed">
              प्रोप्राइटर: <strong className="text-white">गंगा वर्मा</strong> (ग्राम प्रधान - बसडिला) की प्रतिष्ठित दुकान। 
              शादी-विवाह, लगन एवं दैनिक उपयोग हेतु 916 हॉलमार्क सोने और विशुद्ध 925 चांदी के आभूषण उपलब्ध हैं।
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="bg-black/30 border border-amber-400/30 px-2.5 py-1 rounded text-amber-200 font-medium">
                ✓ 100% 916 BIS हॉलमार्क
              </span>
              <span className="bg-black/30 border border-amber-400/30 px-2.5 py-1 rounded text-amber-200 font-medium">
                ✓ पक्का वजन व कंप्यूटर रसीद
              </span>
              <span className="bg-black/30 border border-amber-400/30 px-2.5 py-1 rounded text-amber-200 font-medium">
                ✓ कस्टम कारीगरी (ऑर्डर पर तैयार)
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            {/* Owner Portrait Card */}
            <div className="flex items-center gap-3 bg-black/35 backdrop-blur-xs border border-amber-400/40 rounded-2xl p-3 pr-4 shadow-lg">
              <img
                src="/assets/aistudio/IMG-20261108-WA0000_15f84323.jpg"
                alt="गंगा वर्मा - प्रोप्राइटर, वर्मा अलंकार ज्वेलर्स"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border-2 border-amber-400 shadow-md flex-shrink-0"
              />
              <div className="text-left">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-red-950 px-2 py-0.5 rounded mb-1">
                  प्रोप्राइटर (Owner)
                </span>
                <div className="font-bold text-sm sm:text-base text-amber-100 font-serif leading-tight">
                  गंगा वर्मा
                </div>
                <div className="text-[11px] text-amber-300 font-medium mt-0.5">
                  ग्राम प्रधान - बसडिला
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full sm:w-auto">
              <button
                onClick={() => onRequestCustomOrder()}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-red-950 font-bold text-sm shadow-md transition-all transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-4 h-4 text-red-900" />
                <span>कस्टम आभूषण आर्डर करें</span>
              </button>
              <button
                onClick={onOpenCalculator}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-300/40 text-amber-100 font-semibold text-sm transition-all"
              >
                <Scale className="w-4 h-4 text-amber-300" />
                <span>सोने-चांदी का भाव निकालें</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters Header */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-amber-200/80 shadow-sm mb-6 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="आभूषण खोजें (उदा: हार, झुमका, कड़ा, पायल, Bridal Set, 22K Gold)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all placeholder:text-stone-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600 font-semibold"
              >
                हटाएं
              </button>
            )}
          </div>

          {/* Metal Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-stone-500 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> धातु:
            </span>
            <button
              onClick={() => setSelectedMetal('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                selectedMetal === 'all'
                  ? 'bg-red-900 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              सभी (All)
            </button>
            <button
              onClick={() => setSelectedMetal('gold')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1 ${
                selectedMetal === 'gold'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              ✨ सोना (Gold)
            </button>
            <button
              onClick={() => setSelectedMetal('silver')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1 ${
                selectedMetal === 'silver'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200'
              }`}
            >
              🪙 चांदी (Silver)
            </button>
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-2 font-medium text-stone-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="featured">खास पसंदीदा (Popular)</option>
              <option value="weight_asc">वजन: कम से ज्यादा (Weight ↑)</option>
              <option value="weight_desc">वजन: ज्यादा से कम (Weight ↓)</option>
              <option value="price_asc">कीमत: कम से ज्यादा (Price ↑)</option>
              <option value="price_desc">कीमत: ज्यादा से कम (Price ↓)</option>
            </select>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-red-950 text-amber-300 font-semibold shadow-xs ring-1 ring-amber-400/40'
                  : 'bg-stone-100/90 text-stone-700 hover:bg-amber-50 hover:text-red-950 border border-transparent hover:border-amber-200'
              }`}
            >
              {cat.hindiLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Weight Info */}
      <div className="flex items-center justify-between px-1 mb-4 text-xs text-stone-600">
        <p>
          कुल <strong>{filteredItems.length}</strong> आभूषण प्रदर्शित हो रहे हैं
          {selectedCategory !== 'all' && ` • वर्ग: ${CATEGORIES.find(c => c.id === selectedCategory)?.hindiLabel}`}
        </p>
        <span className="text-amber-800 font-medium">
          सभी उत्पाद 100% हॉलमार्क गारंटी के साथ
        </span>
      </div>

      {/* Product Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-stone-200/80 p-8 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-3">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-stone-800">कोई आभूषण नहीं मिला</h3>
          <p className="text-stone-500 text-sm mt-1 max-w-md mx-auto">
            कृपया अपनी खोज बदलकर देखें अथवा गंगा वर्मा जी से अपनी पसंद का मनचाहा आभूषण ऑर्डर पर तैयार करवाएं।
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedMetal('all');
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800"
            >
              सभी फिल्टर हटाएं
            </button>
            <button
              onClick={() => onRequestCustomOrder()}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-900 text-amber-200 hover:bg-red-800"
            >
              कस्टम डिजाइन ऑर्डर करें
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredItems.map((item) => {
            const isGold = item.metal.includes('Gold');
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-amber-200/60 hover:border-amber-400 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group"
              >
                {/* Image & Badges */}
                <div 
                  onClick={() => onSelectItem(item)}
                  className="relative h-56 sm:h-52 overflow-hidden bg-stone-100 cursor-pointer"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.hindiName}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Gradient bottom shade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>

                  {/* Purity Hallmark Badge */}
                  <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shadow-xs ${
                      isGold
                        ? 'bg-amber-500 text-red-950 border border-amber-300'
                        : 'bg-slate-700 text-white border border-slate-500'
                    }`}>
                      {item.purity}
                    </span>

                    {item.isBestSeller && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-800 text-amber-200 shadow-xs">
                        ★ बेस्ट सेलर
                      </span>
                    )}
                  </div>

                  {/* Quick Preview icon */}
                  <div className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-stone-800 flex items-center justify-center shadow-xs backdrop-blur-xs transition-colors">
                    <Eye className="w-4 h-4 text-stone-700" />
                  </div>

                  {/* Weight badge overlaid at bottom right */}
                  <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-xs text-amber-200 px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 border border-amber-400/30">
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    <span>{item.weightGrams.toFixed(2)} ग्राम (gm)</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Metal and Code tag */}
                    <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                      <span className="font-semibold text-amber-900">{item.metal}</span>
                      <span className="text-[11px] font-mono text-stone-400">{item.id}</span>
                    </div>

                    {/* Hindi Title */}
                    <h3 
                      onClick={() => onSelectItem(item)}
                      className="font-bold text-stone-900 text-base leading-snug hover:text-red-900 cursor-pointer line-clamp-1"
                    >
                      {item.hindiName}
                    </h3>

                    {/* English subtitle */}
                    <p className="text-xs text-stone-500 line-clamp-1 mt-0.5 font-medium">
                      {item.name}
                    </p>

                    {/* Short Description */}
                    <p className="text-xs text-stone-600 line-clamp-2 mt-2 leading-relaxed">
                      {item.hindiDescription}
                    </p>
                  </div>

                  {/* Pricing & Actions */}
                  <div className="mt-4 pt-3 border-t border-stone-100">
                    <div className="flex items-baseline justify-between mb-3">
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-stone-500 block">
                          अनुमानित कीमत (Est. Price)
                        </span>
                        <span className="text-lg font-bold text-red-950 font-serif">
                          {formatINR(item.estimatedPrice)}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200/80">
                        मेकिंग: {item.makingChargePercent}%
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          const msg = generateItemInquiryMessage(item);
                          openWhatsApp(SHOP_INFO.whatsappNumber, msg);
                        }}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition-colors"
                        title="Inquire on WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>पूछताछ करें</span>
                      </button>

                      <button
                        onClick={() => onRequestCustomOrder(item)}
                        className="w-full flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-red-900 hover:bg-red-800 text-amber-200 text-xs font-bold transition-colors shadow-xs"
                        title="Order this custom design"
                      >
                        <span>ऐसा बनवाएं</span>
                        <ArrowRight className="w-3 h-3 text-amber-300" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
