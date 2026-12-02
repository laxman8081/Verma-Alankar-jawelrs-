/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { JewelryItem, CustomOrder, DailyGoldSilverRates, OrderStage, MetalType } from './types';
import { INITIAL_CATALOG, DEFAULT_RATES, SHOP_INFO } from './data/catalogData';
import { INITIAL_ORDERS } from './data/initialOrders';

import { Navbar } from './components/Navbar';
import { RateTicker } from './components/RateTicker';
import { CatalogSection } from './components/CatalogSection';
import { OrderTrackingSection } from './components/OrderTrackingSection';
import { CustomOrderForm } from './components/CustomOrderForm';
import { ProductDetailModal } from './components/ProductDetailModal';
import { RateCalculatorModal } from './components/RateCalculatorModal';
import { ShopInfoModal } from './components/ShopInfoModal';
import { DailyRatesSection } from './components/DailyRatesSection';
import { Footer } from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState<'catalog' | 'track' | 'custom' | 'rates' | 'about'>('catalog');
  
  // Orders persistent state
  const [orders, setOrders] = useState<CustomOrder[]>(() => {
    try {
      const saved = localStorage.getItem('vaj_custom_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading orders from storage', e);
    }
    return INITIAL_ORDERS;
  });

  // Rates state
  const [rates, setRates] = useState<DailyGoldSilverRates>(() => {
    try {
      const savedRates = localStorage.getItem('vaj_daily_rates');
      if (savedRates) return JSON.parse(savedRates);
    } catch (e) {
      console.error('Error loading rates from storage', e);
    }
    return DEFAULT_RATES;
  });

  // Save state on change
  useEffect(() => {
    try {
      localStorage.setItem('vaj_custom_orders', JSON.stringify(orders));
    } catch (e) {
      console.error('Failed to save orders', e);
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('vaj_daily_rates', JSON.stringify(rates));
    } catch (e) {
      console.error('Failed to save rates', e);
    }
  }, [rates]);

  // Modal States
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<JewelryItem | null>(null);
  const [customOrderItem, setCustomOrderItem] = useState<JewelryItem | null>(null);
  const [showCalculatorModal, setShowCalculatorModal] = useState<boolean>(false);
  const [showShopInfoModal, setShowShopInfoModal] = useState<boolean>(false);
  const [isStaffMode, setIsStaffMode] = useState<boolean>(false);

  // Handlers
  const handleOrderCreated = (newOrder: CustomOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setActiveTab('track');
  };

  const handleUpdateOrderStatus = (orderId: string, newStage: OrderStage) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.orderId !== orderId) return ord;

        const updatedMilestones = ord.milestones.map((m) => {
          if (m.stage === newStage) {
            return {
              ...m,
              completed: true,
              date: m.date || new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            };
          }
          return m;
        });

        return {
          ...ord,
          currentStage: newStage,
          milestones: updatedMilestones,
        };
      })
    );
  };

  const handleUpdateRates = (updatedRates: DailyGoldSilverRates) => {
    setRates(updatedRates);
  };

  const handleRequestCustomOrder = (item?: JewelryItem) => {
    setCustomOrderItem(item || null);
    setActiveTab('custom');
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col selection:bg-amber-200 selection:text-amber-900 font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'about') {
            setShowShopInfoModal(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onOpenCalculator={() => setShowCalculatorModal(true)}
        onOpenCustomModal={() => {
          setCustomOrderItem(null);
          setActiveTab('custom');
        }}
        onOpenShopInfo={() => setShowShopInfoModal(true)}
        isStaffMode={isStaffMode}
        setIsStaffMode={setIsStaffMode}
        orderCount={orders.length}
      />

      {/* Gold & Silver Daily Rate Ticker */}
      <RateTicker
        rates={rates}
        onOpenCalculator={() => setShowCalculatorModal(true)}
        isStaffMode={isStaffMode}
        onEditRates={() => setShowCalculatorModal(true)}
      />

      {/* Staff Mode Notification Bar */}
      {isStaffMode && (
        <div className="bg-amber-400 text-red-950 px-4 py-1.5 text-xs font-bold text-center border-b border-amber-500 flex items-center justify-center gap-2">
          <span>🛠️ प्रो. गंगा वर्मा / स्टाफ एडमिन मोड सक्रिय है: आप ऑर्डर्स के चरण व आज के भाव अपडेट कर सकते हैं।</span>
          <button
            onClick={() => setIsStaffMode(false)}
            className="underline hover:text-black font-semibold text-[11px]"
          >
            बंद करें
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6">
        {activeTab === 'catalog' && (
          <CatalogSection
            catalog={INITIAL_CATALOG}
            onSelectItem={(item) => setSelectedItemForDetail(item)}
            onRequestCustomOrder={handleRequestCustomOrder}
            onOpenCalculator={() => setShowCalculatorModal(true)}
          />
        )}

        {activeTab === 'track' && (
          <OrderTrackingSection
            orders={orders}
            onRequestNewOrder={() => {
              setCustomOrderItem(null);
              setActiveTab('custom');
            }}
            isStaffMode={isStaffMode}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {activeTab === 'custom' && (
          <CustomOrderForm
            onOrderCreated={handleOrderCreated}
            initialItem={customOrderItem}
            onClose={() => setActiveTab('catalog')}
          />
        )}

        {activeTab === 'rates' && (
          <DailyRatesSection
            rates={rates}
            onOpenCalculator={() => setShowCalculatorModal(true)}
            onRequestCustomOrder={() => setActiveTab('custom')}
          />
        )}
      </main>

      {/* Product Detail Modal */}
      {selectedItemForDetail && (
        <ProductDetailModal
          item={selectedItemForDetail}
          onClose={() => setSelectedItemForDetail(null)}
          onRequestCustomOrder={(item) => {
            setSelectedItemForDetail(null);
            handleRequestCustomOrder(item);
          }}
          rates={rates}
        />
      )}

      {/* Rate Calculator Modal */}
      {showCalculatorModal && (
        <RateCalculatorModal
          rates={rates}
          onClose={() => setShowCalculatorModal(false)}
          onRequestCustomOrder={(weightGrams, metal) => {
            setShowCalculatorModal(false);
            setCustomOrderItem(null);
            setActiveTab('custom');
          }}
          isStaffMode={isStaffMode}
          onUpdateRates={handleUpdateRates}
        />
      )}

      {/* Shop Info / Dignitary Modal */}
      {showShopInfoModal && (
        <ShopInfoModal
          onClose={() => setShowShopInfoModal(false)}
          onOpenCustomOrder={() => {
            setShowShopInfoModal(false);
            setActiveTab('custom');
          }}
        />
      )}

      {/* Footer */}
      <Footer
        setActiveTab={(tab) => {
          if (tab === 'about') {
            setShowShopInfoModal(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onOpenCalculator={() => setShowCalculatorModal(true)}
        onOpenShopInfo={() => setShowShopInfoModal(true)}
      />
    </div>
  );
}
