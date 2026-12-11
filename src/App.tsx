/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  JewelryItem,
  CustomOrder,
  DailyGoldSilverRates,
  OrderStage,
  CustomerRecord,
  LedgerEntry,
  ShopSettings,
  OwnerAllowlistEntry,
} from './types';
import { INITIAL_CATALOG, DEFAULT_RATES } from './data/catalogData';
import { INITIAL_ORDERS } from './data/initialOrders';
import {
  auth,
  verifyOwnerAuthorization,
  signOutOwner,
  OwnerVerificationResult,
} from './firebase';
import {
  DEFAULT_SHOP_SETTINGS,
  fetchPublicCatalog,
  fetchPublicRates,
  fetchPublicShopSettings,
  fetchOwnerOrders,
  fetchCustomers,
  fetchLedgerEntries,
  fetchOwnersAllowlist,
  saveProduct,
  deleteProduct,
  saveRates,
  saveOrder,
  deleteOrder,
  saveCustomer,
  deleteCustomer,
  addLedgerEntryAndUpdateCustomer,
  saveShopSettings,
  saveOwnerAllowlistEntry,
  removeOwnerAllowlistEntry,
  syncExistingDataNonDestructive,
} from './services/firestoreService';

import { Navbar, AppTab } from './components/Navbar';
import { RateTicker } from './components/RateTicker';
import { CatalogSection } from './components/CatalogSection';
import { OrderTrackingSection } from './components/OrderTrackingSection';
import { CustomOrderForm } from './components/CustomOrderForm';
import { ProductDetailModal } from './components/ProductDetailModal';
import { RateCalculatorModal } from './components/RateCalculatorModal';
import { ShopInfoModal } from './components/ShopInfoModal';
import { DailyRatesSection } from './components/DailyRatesSection';
import { Footer } from './components/Footer';
import { OwnerLoginModal, AccessDeniedModal } from './components/OwnerAuthModals';
import { OwnerDashboard } from './components/OwnerDashboard';

const INITIAL_AUTH: OwnerVerificationResult = {
  isAuthenticated: false,
  isOwner: false,
  isPrimaryOwner: false,
  role: 'PUBLIC',
  email: null,
  uid: null,
  displayName: null,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('catalog');

  // Public read-only storefront state
  const [catalog, setCatalog] = useState<JewelryItem[]>(INITIAL_CATALOG);
  const [rates, setRates] = useState<DailyGoldSilverRates>(DEFAULT_RATES);
  const [shopSettings, setShopSettings] = useState<ShopSettings>(DEFAULT_SHOP_SETTINGS);

  // Firebase Auth & Backend-Verified Owner State
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authStatus, setAuthStatus] = useState<OwnerVerificationResult>(INITIAL_AUTH);
  const [isStaffMode, setIsStaffMode] = useState<boolean>(false);
  const [showOwnerLoginModal, setShowOwnerLoginModal] = useState<boolean>(false);
  const [showAccessDeniedModal, setShowAccessDeniedModal] = useState<boolean>(false);

  // Owner-only private data (cleared immediately on logout / non-owner)
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [ownersAllowlist, setOwnersAllowlist] = useState<OwnerAllowlistEntry[]>([]);

  // Modal States
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<JewelryItem | null>(null);
  const [customOrderItem, setCustomOrderItem] = useState<JewelryItem | null>(null);
  const [showCalculatorModal, setShowCalculatorModal] = useState<boolean>(false);
  const [showShopInfoModal, setShowShopInfoModal] = useState<boolean>(false);

  // Read any legacy pre-migration localStorage orders (never used for auth!)
  const getLegacyLocalOrders = (): CustomOrder[] => {
    try {
      const saved = localStorage.getItem('vaj_custom_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage read errors
    }
    return INITIAL_ORDERS;
  };

  // Load public catalog, rates, and shop settings on mount
  const refreshPublicData = useCallback(async () => {
    const [cat, r, s] = await Promise.all([
      fetchPublicCatalog(),
      fetchPublicRates(),
      fetchPublicShopSettings(),
    ]);
    setCatalog(cat);
    setRates(r);
    setShopSettings(s);
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  // Load owner private data only when authenticated as verified OWNER
  const loadOwnerPrivateData = useCallback(async () => {
    try {
      const [ordList, custList, ledList, ownerList] = await Promise.all([
        fetchOwnerOrders(),
        fetchCustomers(),
        fetchLedgerEntries(),
        fetchOwnersAllowlist(),
      ]);
      // Preserve legacy local orders in view until owner clicks Sync if Firestore orders empty
      setOrders(ordList.length > 0 ? ordList : getLegacyLocalOrders());
      setCustomers(custList);
      setLedgerEntries(ledList);
      setOwnersAllowlist(ownerList);
    } catch (err) {
      console.error('Error loading owner private collections:', err);
    }
  }, []);

  // Subscribe to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const verification = await verifyOwnerAuthorization(user);
      setAuthStatus(verification);
      setAuthReady(true);

      if (verification.isOwner) {
        setShowOwnerLoginModal(false);
        setShowAccessDeniedModal(false);
        setIsStaffMode(true);
        await loadOwnerPrivateData();
      } else {
        setIsStaffMode(false);
        setOrders([]);
        setCustomers([]);
        setLedgerEntries([]);
        setOwnersAllowlist([]);
        if (activeTab === 'admin') {
          setActiveTab('catalog');
        }
        if (verification.isAuthenticated) {
          setShowOwnerLoginModal(false);
          setShowAccessDeniedModal(true);
        }
      }
    });
    return unsubscribe;
  }, [loadOwnerPrivateData, activeTab]);

  // Strict Logout Handler
  const handleLogout = async () => {
    await signOutOwner();
    setAuthStatus(INITIAL_AUTH);
    setIsStaffMode(false);
    setOrders([]);
    setCustomers([]);
    setLedgerEntries([]);
    setOwnersAllowlist([]);
    if (activeTab === 'admin') {
      setActiveTab('catalog');
    }
  };

  // Owner-only mutations (enforced by Firestore Security Rules)
  const handleSaveProduct = async (item: JewelryItem, isNew: boolean) => {
    await saveProduct(item, isNew);
    await refreshPublicData();
  };

  const handleDeleteProduct = async (id: string) => {
    await deleteProduct(id);
    await refreshPublicData();
  };

  const handleUpdateRates = async (updatedRates: DailyGoldSilverRates) => {
    await saveRates(updatedRates);
    await refreshPublicData();
  };

  const handleOrderCreated = async (newOrder: CustomOrder) => {
    if (!authStatus.isOwner || !isStaffMode) return;
    await saveOrder(newOrder);
    await loadOwnerPrivateData();
    setActiveTab('track');
  };

  const handleUpdateOrderStatus = async (orderId: string, newStage: OrderStage) => {
    if (!authStatus.isOwner || !isStaffMode) return;
    const target = orders.find((o) => o.orderId === orderId);
    if (!target) return;

    const updatedOrder: CustomOrder = {
      ...target,
      currentStage: newStage,
      milestones: target.milestones.map((m) =>
        m.stage === newStage
          ? {
              ...m,
              completed: true,
              date: m.date || new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            }
          : m
      ),
    };

    await saveOrder(updatedOrder);
    await loadOwnerPrivateData();
  };

  const handleSaveOrder = async (order: CustomOrder) => {
    await saveOrder(order);
    await loadOwnerPrivateData();
  };

  const handleDeleteOrder = async (orderId: string) => {
    await deleteOrder(orderId);
    await loadOwnerPrivateData();
  };

  const handleSaveCustomer = async (customer: CustomerRecord) => {
    await saveCustomer(customer);
    await loadOwnerPrivateData();
  };

  const handleDeleteCustomer = async (id: string) => {
    await deleteCustomer(id);
    await loadOwnerPrivateData();
  };

  const handleAddLedgerEntry = async (entry: LedgerEntry, customer: CustomerRecord) => {
    await addLedgerEntryAndUpdateCustomer(entry, customer);
    await loadOwnerPrivateData();
  };

  const handleSaveShopSettings = async (settings: ShopSettings) => {
    await saveShopSettings(settings);
    await refreshPublicData();
  };

  const handleSaveOwnerAllowlist = async (entry: OwnerAllowlistEntry) => {
    await saveOwnerAllowlistEntry(entry);
    await loadOwnerPrivateData();
  };

  const handleRemoveOwnerAllowlist = async (uid: string) => {
    await removeOwnerAllowlistEntry(uid);
    await loadOwnerPrivateData();
  };

  const handleSyncExistingData = async () => {
    const res = await syncExistingDataNonDestructive(getLegacyLocalOrders(), rates);
    await Promise.all([refreshPublicData(), loadOwnerPrivateData()]);
    return res;
  };

  const handleRequestCustomOrder = (item?: JewelryItem) => {
    setCustomOrderItem(item || null);
    setActiveTab('custom');
  };

  const ownerStaffActive = Boolean(authReady && authStatus.isOwner && isStaffMode);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col selection:bg-amber-200 selection:text-amber-900 font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'about') {
            setShowShopInfoModal(true);
          } else if (tab === 'admin' && !ownerStaffActive) {
            setShowOwnerLoginModal(true);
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
        authStatus={authStatus}
        isStaffMode={isStaffMode}
        setIsStaffMode={(val) => {
          if (!authStatus.isOwner) return;
          setIsStaffMode(val);
          if (!val && activeTab === 'admin') {
            setActiveTab('catalog');
          }
        }}
        onOpenOwnerLogin={() => setShowOwnerLoginModal(true)}
        onLogout={handleLogout}
        orderCount={authStatus.isOwner ? orders.length : 0}
      />

      {/* Gold & Silver Daily Rate Ticker */}
      <RateTicker
        rates={rates}
        onOpenCalculator={() => setShowCalculatorModal(true)}
        isStaffMode={ownerStaffActive}
        onEditRates={() => {
          if (ownerStaffActive) setShowCalculatorModal(true);
        }}
      />

      {/* Storefront Announcement Bar if configured */}
      {shopSettings.announcementHindi && (
        <div className="bg-amber-50 text-amber-950 px-4 py-1 text-[11px] font-semibold text-center border-b border-amber-200">
          {shopSettings.shopOpen ? '🟢 दुकान खुली है • ' : '🔴 दुकान बंद है • '}
          {shopSettings.announcementHindi}
        </div>
      )}

      {/* Verified Owner Staff Mode Notification Bar */}
      {ownerStaffActive && (
        <div className="bg-amber-400 text-red-950 px-4 py-1.5 text-xs font-bold text-center border-b border-amber-500 flex flex-wrap items-center justify-center gap-3">
          <span>
            🛡️ सत्यापित मालिक मोड (OWNER: {authStatus.email}) सक्रिय है — स्टाफ मोड ON
          </span>
          <button
            onClick={() => setActiveTab('admin')}
            className="px-2.5 py-0.5 rounded bg-red-950 text-amber-200 text-[11px] hover:bg-red-900"
          >
            Owner Dashboard खोलें
          </button>
          <button
            onClick={() => {
              setIsStaffMode(false);
              if (activeTab === 'admin') setActiveTab('catalog');
            }}
            className="underline hover:text-black font-semibold text-[11px]"
          >
            स्टाफ मोड OFF करें
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6">
        {activeTab === 'catalog' && (
          <CatalogSection
            catalog={catalog}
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
            isOwner={authStatus.isOwner}
            isStaffMode={ownerStaffActive}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {activeTab === 'custom' && (
          <CustomOrderForm
            onOrderCreated={handleOrderCreated}
            initialItem={customOrderItem}
            onClose={() => setActiveTab('catalog')}
            isOwner={authStatus.isOwner}
            isStaffMode={ownerStaffActive}
          />
        )}

        {activeTab === 'rates' && (
          <DailyRatesSection
            rates={rates}
            onOpenCalculator={() => setShowCalculatorModal(true)}
            onRequestCustomOrder={() => setActiveTab('custom')}
          />
        )}

        {activeTab === 'admin' && ownerStaffActive && (
          <OwnerDashboard
            authStatus={authStatus}
            isStaffMode={isStaffMode}
            setIsStaffMode={(val) => {
              setIsStaffMode(val);
              if (!val) setActiveTab('catalog');
            }}
            onLogout={handleLogout}
            catalog={catalog}
            rates={rates}
            orders={orders}
            customers={customers}
            ledgerEntries={ledgerEntries}
            shopSettings={shopSettings}
            ownersAllowlist={ownersAllowlist}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onSaveRates={handleUpdateRates}
            onSaveOrder={handleSaveOrder}
            onDeleteOrder={handleDeleteOrder}
            onSaveCustomer={handleSaveCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onAddLedgerEntry={handleAddLedgerEntry}
            onSaveShopSettings={handleSaveShopSettings}
            onSaveOwnerAllowlist={handleSaveOwnerAllowlist}
            onRemoveOwnerAllowlist={handleRemoveOwnerAllowlist}
            onSyncExistingData={handleSyncExistingData}
            onCreateNewOrderClick={() => {
              setCustomOrderItem(null);
              setActiveTab('custom');
            }}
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
          onRequestCustomOrder={() => {
            setShowCalculatorModal(false);
            setCustomOrderItem(null);
            setActiveTab('custom');
          }}
          isStaffMode={ownerStaffActive}
          onUpdateRates={ownerStaffActive ? handleUpdateRates : undefined}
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

      {/* Owner Login Modal */}
      {showOwnerLoginModal && (
        <OwnerLoginModal
          onClose={() => setShowOwnerLoginModal(false)}
          onSuccess={() => setShowOwnerLoginModal(false)}
        />
      )}

      {/* Access Denied Modal for Non-Owner Accounts */}
      {showAccessDeniedModal && !authStatus.isOwner && (
        <AccessDeniedModal
          authStatus={authStatus}
          onDismiss={() => setShowAccessDeniedModal(false)}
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
        isOwner={authStatus.isOwner}
        onOpenOwnerLogin={() => setShowOwnerLoginModal(true)}
      />
    </div>
  );
}
