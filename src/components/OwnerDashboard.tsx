import React, { useState } from 'react';
import {
  JewelryItem,
  DailyGoldSilverRates,
  CustomOrder,
  CustomerRecord,
  LedgerEntry,
  ShopSettings,
  OwnerAllowlistEntry,
  ProductCategory,
  MetalType,
  OrderStage,
} from '../types';
import { OwnerVerificationResult } from '../firebase';
import { formatINR } from '../utils/formatters';
import { uploadProductImage } from '../services/firestoreService';
import {
  ShieldCheck,
  Package,
  TrendingUp,
  ClipboardList,
  Users,
  BookOpen,
  Settings,
  Plus,
  Edit2,
  Trash2,
  LogOut,
  Upload,
  CheckCircle2,
  Database,
  Printer,
  X,
  Save,
  UserPlus,
  Loader2,
  Power,
} from 'lucide-react';

interface OwnerDashboardProps {
  authStatus: OwnerVerificationResult;
  isStaffMode: boolean;
  setIsStaffMode: (val: boolean) => void;
  onLogout: () => void;
  catalog: JewelryItem[];
  rates: DailyGoldSilverRates;
  orders: CustomOrder[];
  customers: CustomerRecord[];
  ledgerEntries: LedgerEntry[];
  shopSettings: ShopSettings;
  ownersAllowlist: OwnerAllowlistEntry[];
  onSaveProduct: (item: JewelryItem, isNew: boolean) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onSaveRates: (rates: DailyGoldSilverRates) => Promise<void>;
  onSaveOrder: (order: CustomOrder) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onSaveCustomer: (customer: CustomerRecord) => Promise<void>;
  onDeleteCustomer: (id: string) => Promise<void>;
  onAddLedgerEntry: (entry: LedgerEntry, customer: CustomerRecord) => Promise<void>;
  onSaveShopSettings: (settings: ShopSettings) => Promise<void>;
  onSaveOwnerAllowlist: (entry: OwnerAllowlistEntry) => Promise<void>;
  onRemoveOwnerAllowlist: (uid: string) => Promise<void>;
  onSyncExistingData: () => Promise<{ productsSeeded: number; ordersSeeded: number; customersSeeded: number }>;
  onCreateNewOrderClick: () => void;
}

type AdminSection = 'overview' | 'products' | 'rates' | 'orders' | 'customers' | 'settings';

const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'bridal', label: 'Bridal Sets (शादी सेट)' },
  { id: 'necklaces', label: 'Necklaces & Haar (हार)' },
  { id: 'bangles', label: 'Bangles & Kadas (कड़ा)' },
  { id: 'earrings', label: 'Earrings & Jhumkas (झुमका)' },
  { id: 'rings', label: 'Rings (अंगूठी)' },
  { id: 'mangalsutra', label: 'Mangalsutra (मंगलसूत्र)' },
  { id: 'silver-payal', label: 'Silver Payal & Bichhiya' },
  { id: 'silver-pooja', label: 'Silver Pooja & Utensils' },
  { id: 'coins', label: 'Gold & Silver Coins' },
];

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  authStatus,
  isStaffMode,
  setIsStaffMode,
  onLogout,
  catalog,
  rates,
  orders,
  customers,
  ledgerEntries,
  shopSettings,
  ownersAllowlist,
  onSaveProduct,
  onDeleteProduct,
  onSaveRates,
  onSaveOrder,
  onDeleteOrder,
  onSaveCustomer,
  onDeleteCustomer,
  onAddLedgerEntry,
  onSaveShopSettings,
  onSaveOwnerAllowlist,
  onRemoveOwnerAllowlist,
  onSyncExistingData,
  onCreateNewOrderClick,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Product Editor state
  const [editingProduct, setEditingProduct] = useState<JewelryItem | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Rates Editor state
  const [ratesDraft, setRatesDraft] = useState<DailyGoldSilverRates>(rates);

  // Shop Settings state
  const [shopDraft, setShopDraft] = useState<ShopSettings>(shopSettings);

  // Customer & Ledger state
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [customerModal, setCustomerModal] = useState<CustomerRecord | null>(null);
  const [ledgerDraft, setLedgerDraft] = useState<{
    type: 'debit' | 'credit';
    amount: number;
    weightGrams: string;
    metal: string;
    description: string;
    date: string;
    orderId: string;
  }>({
    type: 'credit',
    amount: 0,
    weightGrams: '',
    metal: 'Gold 22K (916)',
    description: '',
    date: new Date().toISOString().split('T')[0],
    orderId: '',
  });

  // Order inline editor
  const [editingOrder, setEditingOrder] = useState<CustomOrder | null>(null);

  // New Allowlist Owner UID form
  const [newOwnerUid, setNewOwnerUid] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [newOwnerName, setNewOwnerName] = useState('');

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  if (!authStatus.isOwner) {
    return null;
  }

  const totalPendingBalance = customers.reduce((sum, c) => sum + (c.balanceDue || 0), 0);
  const activeOrdersCount = orders.filter((o) => o.currentStage !== 'delivered').length;
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0] || null;
  const customerLedger = selectedCustomer
    ? ledgerEntries.filter((e) => e.customerId === selectedCustomer.id)
    : [];

  const handleOpenNewProduct = () => {
    const nextNum = catalog.length + 1;
    setIsNewProduct(true);
    setEditingProduct({
      id: `VAJ-CAT-${String(nextNum).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
      name: '',
      hindiName: '',
      category: 'necklaces',
      metal: 'Gold 22K (916)',
      purity: '916 BIS Hallmark',
      weightGrams: 10,
      estimatedPrice: 75000,
      makingChargePercent: 10,
      imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
      description: '',
      hindiDescription: '',
      isBestSeller: false,
      isNewArrival: true,
      inStock: true,
      tags: ['22K Gold', 'Hallmark'],
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploadingImage(true);
    try {
      const url = await uploadProductImage(file);
      setEditingProduct({ ...editingProduct, imageUrl: url });
      showToast('ok', 'प्रोडक्ट इमेज Firebase Storage पर अपलोड हो गई।');
    } catch (err: any) {
      showToast('err', err?.message || 'Storage upload failed. आप सीधे Image URL भी पेस्ट कर सकते हैं।');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setBusyMessage('प्रोडक्ट सेव हो रहा है...');
    try {
      await onSaveProduct(editingProduct, isNewProduct);
      setEditingProduct(null);
      showToast('ok', 'आभूषण कैटलॉग सफलतापूर्वक अपडेट हुआ!');
    } catch (err: any) {
      showToast('err', err?.message || 'प्रोडक्ट सेव करने में त्रुटि');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleRatesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyMessage('नया भाव सेव हो रहा है...');
    try {
      await onSaveRates(ratesDraft);
      showToast('ok', 'आज के सोने-चांदी के लाइव भाव सफलतापूर्वक अपडेट हो गए!');
    } catch (err: any) {
      showToast('err', err?.message || 'रेट अपडेट विफल रहा');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleSync = async () => {
    setBusyMessage('मौजूदा डेटा Firestore में सिंक हो रहा है...');
    try {
      const res = await onSyncExistingData();
      showToast(
        'ok',
        `डेटा सिंक पूर्ण: ${res.productsSeeded} उत्पाद, ${res.ordersSeeded} ऑर्डर, ${res.customersSeeded} ग्राहक सुरक्षित जोड़े गए।`
      );
    } catch (err: any) {
      showToast('err', err?.message || 'डेटा सिंक में त्रुटि');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerModal) return;
    setBusyMessage('ग्राहक रिकॉर्ड सेव हो रहा है...');
    try {
      await onSaveCustomer(customerModal);
      setSelectedCustomerId(customerModal.id);
      setCustomerModal(null);
      showToast('ok', 'ग्राहक विवरण सफलतापूर्वक सेव हुआ!');
    } catch (err: any) {
      showToast('err', err?.message || 'ग्राहक सेव करने में त्रुटि');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleLedgerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || ledgerDraft.amount <= 0) return;
    setBusyMessage('खाता प्रविष्टि दर्ज हो रही है...');
    try {
      const entry: LedgerEntry = {
        id: `LED-${Date.now()}`,
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        type: ledgerDraft.type,
        amount: Number(ledgerDraft.amount),
        weightGrams: ledgerDraft.weightGrams ? Number(ledgerDraft.weightGrams) : undefined,
        metal: ledgerDraft.metal || undefined,
        description: ledgerDraft.description || (ledgerDraft.type === 'credit' ? 'नगद/ऑनलाइन भुगतान प्राप्त' : 'आभूषण बिल / उधार'),
        date: ledgerDraft.date,
        orderId: ledgerDraft.orderId || undefined,
      };
      await onAddLedgerEntry(entry, selectedCustomer);
      setLedgerDraft({
        ...ledgerDraft,
        amount: 0,
        weightGrams: '',
        description: '',
        orderId: '',
      });
      showToast('ok', 'खाता-बही प्रविष्टि सफलतापूर्वक दर्ज हुई!');
    } catch (err: any) {
      showToast('err', err?.message || 'खाता प्रविष्टि विफल रही');
    } finally {
      setBusyMessage(null);
    }
  };

  return (
    <section className="py-6 sm:py-8 space-y-6">
      {/* Top Owner Control Banner */}
      <div className="bg-gradient-to-r from-red-950 via-red-900 to-amber-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-amber-400/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/assets/aistudio/IMG-20261108-WA0000_15f84323.jpg"
            alt="गंगा वर्मा"
            className="w-14 h-14 rounded-full object-cover border-2 border-amber-400 shadow-md flex-shrink-0"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[11px] font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                VERIFIED OWNER
              </span>
              <span className="text-xs text-amber-200 font-mono">{authStatus.email}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-100 mt-1">
              मालिक एडमिन डैशबोर्ड (Owner Dashboard)
            </h2>
            <p className="text-xs text-amber-200/80">
              प्रो. गंगा वर्मा • वर्मा अलंकार ज्वेलर्स — बैकएंड Firestore सुरक्षा नियमों द्वारा पूर्ण सुरक्षित
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsStaffMode(!isStaffMode)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${
              isStaffMode
                ? 'bg-amber-400 text-red-950 border-amber-300'
                : 'bg-white/10 text-amber-200 border-amber-400/40'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>स्टाफ मोड: {isStaffMode ? 'ON (सक्रिय)' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>लॉगआउट (Logout)</span>
          </button>
        </div>
      </div>

      {/* Toast & Busy Indicator */}
      {toast && (
        <div
          className={`p-3.5 rounded-xl text-xs font-bold border flex items-center justify-between ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          <span>{toast.text}</span>
          <button onClick={() => setToast(null)} className="text-xs underline">
            बंद करें
          </button>
        </div>
      )}

      {busyMessage && (
        <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs font-semibold text-amber-950 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
          <span>{busyMessage}</span>
        </div>
      )}

      {/* Section Navigation */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-amber-200 shadow-xs">
        {[
          { id: 'overview', label: 'डैशबोर्ड सारांश', icon: ShieldCheck },
          { id: 'products', label: `आभूषण कैटलॉग (${catalog.length})`, icon: Package },
          { id: 'rates', label: 'सोना-चांदी भाव', icon: TrendingUp },
          { id: 'orders', label: `ऑर्डर्स व बुकिंग (${orders.length})`, icon: ClipboardList },
          { id: 'customers', label: `ग्राहक व खाता-बही (${customers.length})`, icon: BookOpen },
          { id: 'settings', label: 'सेटिंग्स व मालिक सूची', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as AdminSection)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeSection === tab.id
                  ? 'bg-red-950 text-amber-300 shadow-xs'
                  : 'text-stone-700 hover:bg-amber-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW SECTION */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs">
              <span className="text-xs text-stone-500 font-semibold">कुल कैटलॉग आभूषण</span>
              <div className="text-2xl font-extrabold font-serif text-red-950 mt-1">{catalog.length}</div>
              <span className="text-[11px] text-emerald-700 font-medium">Firestore सुरक्षित इन्वेंटरी</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs">
              <span className="text-xs text-stone-500 font-semibold">सक्रिय कस्टम ऑर्डर्स</span>
              <div className="text-2xl font-extrabold font-serif text-red-950 mt-1">{activeOrdersCount}</div>
              <span className="text-[11px] text-amber-800 font-medium">कुल ऑर्डर: {orders.length}</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs">
              <span className="text-xs text-stone-500 font-semibold">पंजीकृत ग्राहक (Khata)</span>
              <div className="text-2xl font-extrabold font-serif text-red-950 mt-1">{customers.length}</div>
              <span className="text-[11px] text-stone-500">केवल मालिक द्वारा दृश्य</span>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs">
              <span className="text-xs text-stone-500 font-semibold">कुल बकाया राशि (Receivable)</span>
              <div className="text-2xl font-extrabold font-serif text-red-800 mt-1">
                {formatINR(totalPendingBalance)}
              </div>
              <span className="text-[11px] text-stone-500">खाता-बही के अनुसार</span>
            </div>
          </div>

          {/* Non-destructive Cloud Sync Card */}
          <div className="bg-amber-50/80 border border-amber-300 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-amber-950 flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-800" />
                मौजूदा डेटा सुरक्षित सिंक (Non-Destructive Cloud Sync)
              </h3>
              <p className="text-xs text-stone-700">
                यदि आपका कोई पुराना कैटलॉग आइटम, भाव या ऑर्डर अभी तक क्लाउड Firestore में सेव नहीं है, तो यह बटन बिना किसी मौजूदा डेटा को हटाए उन्हें सुरक्षित सिंक कर देगा।
              </p>
            </div>
            <button
              type="button"
              onClick={handleSync}
              className="px-4 py-2.5 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-xs whitespace-nowrap flex items-center gap-1.5 shadow-sm"
            >
              <Database className="w-3.5 h-3.5" />
              <span>डेटा Firestore में सिंक करें</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS INVENTORY SECTION */}
      {activeSection === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold font-serif text-stone-900">
                आभूषण कैटलॉग प्रबंधन (Add / Edit / Delete Products)
              </h3>
              <p className="text-xs text-stone-500">
                यहां किए गए बदलाव तुरंत पब्लिक कैटलॉग में दिखेंगे (केवल OWNER के लिए)।
              </p>
            </div>
            <button
              onClick={handleOpenNewProduct}
              className="px-4 py-2 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>नया आभूषण जोड़ें</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase text-[11px]">
                  <tr>
                    <th className="py-3 px-4">आभूषण</th>
                    <th className="py-3 px-3">धातु व शुद्धता</th>
                    <th className="py-3 px-3">वजन</th>
                    <th className="py-3 px-3">कीमत / मेकिंग</th>
                    <th className="py-3 px-3">स्टॉक</th>
                    <th className="py-3 px-4 text-right">कार्रवाई</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {catalog.map((item) => (
                    <tr key={item.id} className="hover:bg-amber-50/40">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.hindiName}
                            className="w-11 h-11 rounded-lg object-cover border border-stone-200 flex-shrink-0"
                          />
                          <div>
                            <div className="font-bold text-stone-900 line-clamp-1">{item.hindiName}</div>
                            <div className="text-[11px] text-stone-500">
                              {item.id} • {item.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-amber-900">{item.metal}</div>
                        <div className="text-[11px] text-stone-500">{item.purity}</div>
                      </td>
                      <td className="py-3 px-3 font-bold">{item.weightGrams}g</td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-red-950">{formatINR(item.estimatedPrice)}</div>
                        <div className="text-[11px] text-stone-500">मेकिंग: {item.makingChargePercent}%</div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {item.inStock ? 'उपलब्ध' : 'स्टॉक खत्म'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setIsNewProduct(false);
                              setEditingProduct({ ...item });
                            }}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200"
                            title="संपादित करें"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={async () => {
                              setBusyMessage('प्रोडक्ट हटाया जा रहा है...');
                              try {
                                await onDeleteProduct(item.id);
                                showToast('ok', `${item.id} कैटलॉग से हटाया गया।`);
                              } catch (err: any) {
                                showToast('err', err?.message || 'Delete failed');
                              } finally {
                                setBusyMessage(null);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                            title="हटाएं"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. RATES MANAGER SECTION */}
      {activeSection === 'rates' && (
        <form
          onSubmit={handleRatesSubmit}
          className="bg-white rounded-2xl border border-amber-200 p-6 shadow-xs max-w-2xl space-y-5"
        >
          <div>
            <h3 className="text-lg font-bold font-serif text-stone-900">
              आज का सोना-चांदी भाव अपडेट करें (Live Rates)
            </h3>
            <p className="text-xs text-stone-500">
              यहां से सेव किया गया भाव पूरे ऐप के टिकर, कैलकुलेटर और पब्लिक पेज पर तुरंत दिखेगा।
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-stone-700 mb-1">अपडेट संदेश / तारीख लेबल:</label>
              <input
                type="text"
                required
                value={ratesDraft.lastUpdated}
                onChange={(e) => setRatesDraft({ ...ratesDraft, lastUpdated: e.target.value })}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">24K शुद्ध सोना (प्रति 10 ग्राम ₹):</label>
              <input
                type="number"
                required
                value={ratesDraft.gold24kPer10g}
                onChange={(e) => setRatesDraft({ ...ratesDraft, gold24kPer10g: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">22K 916 हॉलमार्क सोना (प्रति 10 ग्राम ₹):</label>
              <input
                type="number"
                required
                value={ratesDraft.gold22kPer10g}
                onChange={(e) => setRatesDraft({ ...ratesDraft, gold22kPer10g: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">18K सोना (प्रति 10 ग्राम ₹):</label>
              <input
                type="number"
                required
                value={ratesDraft.gold18kPer10g}
                onChange={(e) => setRatesDraft({ ...ratesDraft, gold18kPer10g: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">विशुद्ध चांदी 925 (प्रति 1 किलोग्राम ₹):</label>
              <input
                type="number"
                required
                value={ratesDraft.silverPerKg}
                onChange={(e) => {
                  const kg = Number(e.target.value);
                  setRatesDraft({
                    ...ratesDraft,
                    silverPerKg: kg,
                    silverPer10g: Math.round(kg / 100),
                  });
                }}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg font-bold"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-xs flex items-center gap-2 shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>नया भाव Firestore में सेव करें</span>
          </button>
        </form>
      )}

      {/* 4. ORDERS & BOOKINGS SECTION */}
      {activeSection === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold font-serif text-stone-900">
                कस्टम ऑर्डर्स व बुकिंग प्रबंधन (Private Owner Records)
              </h3>
              <p className="text-xs text-stone-500">
                ग्राहक फोन, बयाना, बाकी राशि व कारीगर विवरण केवल मालिक को दिखाई देते हैं।
              </p>
            </div>
            <button
              onClick={onCreateNewOrderClick}
              className="px-4 py-2 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>नया ऑर्डर दर्ज करें</span>
            </button>
          </div>

          <div className="space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.orderId}
                className="bg-white rounded-xl border border-stone-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-red-950 text-amber-300 font-mono text-xs font-bold">
                      {ord.orderId}
                    </span>
                    <span className="font-bold text-sm text-stone-900">{ord.customerName}</span>
                    <span className="text-xs text-stone-500">📞 {ord.customerPhone} • {ord.customerVillage}</span>
                  </div>
                  <p className="text-xs font-semibold text-amber-900">
                    {ord.ornamentType} ({ord.metal} • {ord.targetWeightGrams}g)
                  </p>
                  <div className="flex flex-wrap gap-3 text-[11px] text-stone-600">
                    <span>कुल: <strong>{formatINR(ord.estimatedTotal)}</strong></span>
                    <span className="text-emerald-700">बयाना: <strong>{formatINR(ord.advancePaid)}</strong></span>
                    <span className="text-red-700">बाकी: <strong>{formatINR(ord.balanceDue)}</strong></span>
                    <span>डिलीवरी: <strong>{ord.expectedDeliveryDate}</strong></span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={ord.currentStage}
                    onChange={async (e) => {
                      const stage = e.target.value as OrderStage;
                      const updated: CustomOrder = {
                        ...ord,
                        currentStage: stage,
                        milestones: ord.milestones.map((m) =>
                          m.stage === stage
                            ? {
                                ...m,
                                completed: true,
                                date: m.date || new Date().toLocaleDateString('en-IN'),
                              }
                            : m
                        ),
                      };
                      await onSaveOrder(updated);
                      showToast('ok', `${ord.orderId} की स्थिति अपडेट हुई!`);
                    }}
                    className="px-2.5 py-1.5 bg-amber-50 border border-amber-300 rounded-lg text-xs font-bold text-amber-950"
                  >
                    <option value="booked">1. ऑर्डर दर्ज</option>
                    <option value="design_cad">2. डिजाइन स्वीकृत</option>
                    <option value="crafting">3. कारीगर गढ़ाई</option>
                    <option value="hallmarking">4. BIS हॉलमार्किंग</option>
                    <option value="ready">5. तैयार (Pickup)</option>
                    <option value="delivered">6. डिलीवर पूर्ण</option>
                  </select>

                  <button
                    onClick={() => setEditingOrder({ ...ord })}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>अपडेट</span>
                  </button>

                  <button
                    onClick={async () => {
                      await onDeleteOrder(ord.orderId);
                      showToast('ok', `ऑर्डर ${ord.orderId} हटाया गया।`);
                    }}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                    title="ऑर्डर हटाएं"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. CUSTOMERS & LEDGER (खाता-बही) SECTION */}
      {activeSection === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer List */}
          <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-amber-700" />
                ग्राहक सूची ({customers.length})
              </h3>
              <button
                onClick={() =>
                  setCustomerModal({
                    id: `CUST-${Date.now()}`,
                    name: '',
                    phone: '',
                    village: 'बसडिला',
                    notes: '',
                    totalBilled: 0,
                    totalPaid: 0,
                    balanceDue: 0,
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-red-900 text-amber-200 text-xs font-bold flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>नया ग्राहक</span>
              </button>
            </div>

            <div className="divide-y divide-stone-100 max-h-[460px] overflow-y-auto">
              {customers.length === 0 ? (
                <p className="text-xs text-stone-500 py-6 text-center">
                  कोई ग्राहक नहीं। ऊपर "नया ग्राहक" या Overview में Sync बटन दबाएं।
                </p>
              ) : (
                customers.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCustomerId(c.id)}
                    className={`p-3 rounded-xl cursor-pointer transition-colors ${
                      selectedCustomer?.id === c.id ? 'bg-amber-50 border border-amber-300' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-xs text-stone-900">{c.name}</div>
                        <div className="text-[11px] text-stone-500">
                          📞 {c.phone} • {c.village}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          c.balanceDue > 0 ? 'text-red-700' : 'text-emerald-700'
                        }`}
                      >
                        {formatINR(c.balanceDue)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Selected Customer Ledger & Add Entry */}
          <div className="lg:col-span-2 space-y-4">
            {selectedCustomer ? (
              <>
                <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold font-serif text-stone-900">{selectedCustomer.name}</h3>
                      <p className="text-xs text-stone-500">
                        📞 {selectedCustomer.phone} • 📍 {selectedCustomer.village}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>बिल / खाता प्रिंट</span>
                      </button>
                      <button
                        onClick={() => setCustomerModal({ ...selectedCustomer })}
                        className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-950 text-xs font-bold"
                      >
                        संपादित करें
                      </button>
                      <button
                        onClick={async () => {
                          await onDeleteCustomer(selectedCustomer.id);
                          showToast('ok', 'ग्राहक हटाया गया');
                        }}
                        className="p-1.5 rounded-lg bg-red-50 text-red-700"
                        title="ग्राहक हटाएं"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                      <span className="text-stone-500 block">कुल बिल (Total Billed)</span>
                      <span className="text-base font-bold text-stone-900">
                        {formatINR(selectedCustomer.totalBilled)}
                      </span>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                      <span className="text-emerald-700 block">कुल जमा (Paid)</span>
                      <span className="text-base font-bold text-emerald-800">
                        {formatINR(selectedCustomer.totalPaid)}
                      </span>
                    </div>
                    <div className="p-3 bg-red-50 rounded-xl border border-red-200">
                      <span className="text-red-700 block">बाकी शेष (Balance Due)</span>
                      <span className="text-base font-bold text-red-800">
                        {formatINR(selectedCustomer.balanceDue)}
                      </span>
                    </div>
                  </div>

                  {/* Add Ledger Entry Form */}
                  <form onSubmit={handleLedgerSubmit} className="pt-4 border-t border-stone-200 space-y-3 text-xs">
                    <h4 className="font-bold text-stone-800">नया खाता-बही लेनदेन जोड़ें (Add Ledger Entry)</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={ledgerDraft.type}
                        onChange={(e) => setLedgerDraft({ ...ledgerDraft, type: e.target.value as 'debit' | 'credit' })}
                        className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg font-bold"
                      >
                        <option value="credit">जमा / भुगतान (Credit - घटेगा)</option>
                        <option value="debit">नया बिल / उधार (Debit - बढ़ेगा)</option>
                      </select>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="राशि (₹)"
                        value={ledgerDraft.amount || ''}
                        onChange={(e) => setLedgerDraft({ ...ledgerDraft, amount: Number(e.target.value) })}
                        className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg font-bold"
                      />
                      <input
                        type="date"
                        required
                        value={ledgerDraft.date}
                        onChange={(e) => setLedgerDraft({ ...ledgerDraft, date: e.target.value })}
                        className="px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="विवरण (उदा: नथ बयाना, पायल बिल...)"
                        value={ledgerDraft.description}
                        onChange={(e) => setLedgerDraft({ ...ledgerDraft, description: e.target.value })}
                        className="sm:col-span-2 px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-red-900 hover:bg-red-800 text-amber-200 font-bold"
                      >
                        + खाता दर्ज करें
                      </button>
                    </div>
                  </form>
                </div>

                {/* Ledger History */}
                <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
                  <h4 className="font-bold text-xs uppercase text-stone-600 mb-3">
                    खाता-बही इतिहास ({customerLedger.length})
                  </h4>
                  {customerLedger.length === 0 ? (
                    <p className="text-xs text-stone-500 py-4 text-center">इस ग्राहक की कोई प्रविष्टि नहीं है।</p>
                  ) : (
                    <div className="divide-y divide-stone-100 text-xs">
                      {customerLedger.map((entry) => (
                        <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-stone-900">{entry.description}</div>
                            <div className="text-[11px] text-stone-500">
                              {entry.date} {entry.orderId ? `• ${entry.orderId}` : ''}
                            </div>
                          </div>
                          <span
                            className={`font-bold text-sm ${
                              entry.type === 'credit' ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {entry.type === 'credit' ? '-' : '+'} {formatINR(entry.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-stone-500">
                बाएं पैनल से किसी ग्राहक को चुनें या नया ग्राहक जोड़ें।
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. SETTINGS & OWNER ALLOWLIST SECTION */}
      {activeSection === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Shop Storefront Settings */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusyMessage('दुकान सेटिंग्स सेव हो रही हैं...');
              try {
                await onSaveShopSettings(shopDraft);
                showToast('ok', 'दुकान सेटिंग्स अपडेट हो गईं!');
              } catch (err: any) {
                showToast('err', err?.message || 'Settings save error');
              } finally {
                setBusyMessage(null);
              }
            }}
            className="bg-white rounded-2xl border border-amber-200 p-5 space-y-4 text-xs shadow-xs"
          >
            <h3 className="text-base font-bold font-serif text-stone-900">
              दुकान व स्टोरफ्रंट सेटिंग्स (Shop Settings)
            </h3>

            <label className="flex items-center gap-2 font-bold text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={shopDraft.shopOpen}
                onChange={(e) => setShopDraft({ ...shopDraft, shopOpen: e.target.checked })}
                className="w-4 h-4 accent-red-900"
              />
              <span>दुकान खुली है (Shop Open Status)</span>
            </label>

            <div>
              <label className="block font-bold text-stone-700 mb-1">स्टोरफ्रंट हिंदी सूचना (Announcement):</label>
              <textarea
                rows={2}
                value={shopDraft.announcementHindi}
                onChange={(e) => setShopDraft({ ...shopDraft, announcementHindi: e.target.value })}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">डिफ़ॉल्ट सोना मेकिंग (%):</label>
                <input
                  type="number"
                  value={shopDraft.defaultMakingChargeGold}
                  onChange={(e) => setShopDraft({ ...shopDraft, defaultMakingChargeGold: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">डिफ़ॉल्ट चांदी मेकिंग (%):</label>
                <input
                  type="number"
                  value={shopDraft.defaultMakingChargeSilver}
                  onChange={(e) => setShopDraft({ ...shopDraft, defaultMakingChargeSilver: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-red-900 hover:bg-red-800 text-amber-200 font-bold flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>सेटिंग्स सेव करें</span>
            </button>
          </form>

          {/* Owner Allowlist Management */}
          <div className="bg-white rounded-2xl border border-amber-200 p-5 space-y-4 text-xs shadow-xs">
            <h3 className="text-base font-bold font-serif text-stone-900">
              अधिकृत मालिक सूची (Server-Controlled Owner Allowlist)
            </h3>
            <p className="text-stone-600">
              प्राथमिक मालिक (Primary Owner): <strong className="font-mono text-red-900">laxmanverma.official.csf@gmail.com</strong>
            </p>

            {authStatus.isPrimaryOwner && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newOwnerUid.trim() || !newOwnerEmail.trim()) return;
                  await onSaveOwnerAllowlist({
                    uid: newOwnerUid.trim(),
                    email: newOwnerEmail.trim(),
                    displayName: newOwnerName.trim() || 'Shop Owner',
                    role: 'OWNER',
                    active: true,
                  });
                  setNewOwnerUid('');
                  setNewOwnerEmail('');
                  setNewOwnerName('');
                  showToast('ok', 'अतिरिक्त मालिक Allowlist में जोड़ा गया।');
                }}
                className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-2.5"
              >
                <div className="font-bold text-stone-800">नया अधिकृत OWNER जोड़ें (Firebase UID द्वारा):</div>
                <input
                  type="text"
                  required
                  placeholder="Firebase Auth UID"
                  value={newOwnerUid}
                  onChange={(e) => setNewOwnerUid(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg font-mono"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    required
                    placeholder="Owner Email"
                    value={newOwnerEmail}
                    onChange={(e) => setNewOwnerEmail(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-stone-300 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="नाम (उदा: गंगा वर्मा)"
                    value={newOwnerName}
                    onChange={(e) => setNewOwnerName(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-stone-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-red-900 text-amber-200 font-bold"
                >
                  + OWNER जोड़ें
                </button>
              </form>
            )}

            <div className="divide-y divide-stone-100">
              {ownersAllowlist.map((o) => (
                <div key={o.uid} className="py-2 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-stone-900">{o.displayName} ({o.role})</div>
                    <div className="text-[11px] text-stone-500 font-mono">{o.email} • {o.uid}</div>
                  </div>
                  {authStatus.isPrimaryOwner && o.uid !== authStatus.uid && (
                    <button
                      onClick={() => onRemoveOwnerAllowlist(o.uid)}
                      className="p-1.5 rounded bg-red-50 text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT ADD/EDIT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleProductSubmit}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-amber-300 relative my-8 space-y-4 text-xs"
          >
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold font-serif text-red-950">
              {isNewProduct ? 'नया आभूषण जोड़ें (Add Product)' : `आभूषण संपादित करें (${editingProduct.id})`}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">हिंदी नाम *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.hindiName}
                  onChange={(e) => setEditingProduct({ ...editingProduct, hindiName: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">English Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">वर्ग (Category)</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as ProductCategory })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">धातु (Metal)</label>
                <select
                  value={editingProduct.metal}
                  onChange={(e) => setEditingProduct({ ...editingProduct, metal: e.target.value as MetalType })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                >
                  <option value="Gold 22K (916)">Gold 22K (916)</option>
                  <option value="Gold 24K">Gold 24K</option>
                  <option value="Gold 18K">Gold 18K</option>
                  <option value="Silver (925)">Silver (925)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">शुद्धता लेबल (Purity)</label>
                <input
                  type="text"
                  required
                  value={editingProduct.purity}
                  onChange={(e) => setEditingProduct({ ...editingProduct, purity: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">वजन (Grams)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={editingProduct.weightGrams}
                  onChange={(e) => setEditingProduct({ ...editingProduct, weightGrams: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">अनुमानित कीमत (₹)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.estimatedPrice}
                  onChange={(e) => setEditingProduct({ ...editingProduct, estimatedPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">मेकिंग चार्ज (%)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={editingProduct.makingChargePercent}
                  onChange={(e) => setEditingProduct({ ...editingProduct, makingChargePercent: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-stone-700 mb-1">इमेज URL या Firebase Storage अपलोड</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={editingProduct.imageUrl}
                    onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                  />
                  <label className="px-3 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'अपलोड...' : 'फोटो चुनें'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-stone-700 mb-1">हिंदी विवरण</label>
                <textarea
                  rows={2}
                  value={editingProduct.hindiDescription}
                  onChange={(e) => setEditingProduct({ ...editingProduct, hindiDescription: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={editingProduct.inStock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                  />
                  <span>स्टॉक उपलब्ध (In Stock)</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isBestSeller)}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })}
                  />
                  <span>★ बेस्ट सेलर</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 rounded-lg bg-stone-100 text-stone-700 font-bold"
              >
                कैंसिल
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-red-900 text-amber-200 font-bold flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>आभूषण सेव करें</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CUSTOMER ADD/EDIT MODAL */}
      {customerModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCustomerSubmit}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-amber-300 space-y-3 text-xs relative"
          >
            <button
              type="button"
              onClick={() => setCustomerModal(null)}
              className="absolute top-4 right-4 text-stone-400 w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold font-serif text-red-950">ग्राहक विवरण (Customer Profile)</h3>
            <input
              type="text"
              required
              placeholder="पूरा नाम"
              value={customerModal.name}
              onChange={(e) => setCustomerModal({ ...customerModal, name: e.target.value })}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
            />
            <input
              type="tel"
              required
              placeholder="मोबाइल नंबर"
              value={customerModal.phone}
              onChange={(e) => setCustomerModal({ ...customerModal, phone: e.target.value })}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="गांव / पता"
              value={customerModal.village}
              onChange={(e) => setCustomerModal({ ...customerModal, village: e.target.value })}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
            />
            <textarea
              rows={2}
              placeholder="नोट्स (वैकल्पिक)"
              value={customerModal.notes || ''}
              onChange={(e) => setCustomerModal({ ...customerModal, notes: e.target.value })}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-red-900 text-amber-200 font-bold"
            >
              ग्राहक सेव करें
            </button>
          </form>
        </div>
      )}

      {/* ORDER INLINE EDIT MODAL */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onSaveOrder(editingOrder);
              setEditingOrder(null);
              showToast('ok', `ऑर्डर ${editingOrder.orderId} अपडेट हो गया।`);
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-amber-300 space-y-3 text-xs relative"
          >
            <button
              type="button"
              onClick={() => setEditingOrder(null)}
              className="absolute top-4 right-4 text-stone-400 w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold font-serif text-red-950">
              ऑर्डर अपडेट ({editingOrder.orderId})
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">अनुमानित कुल (₹)</label>
                <input
                  type="number"
                  value={editingOrder.estimatedTotal}
                  onChange={(e) => {
                    const est = Number(e.target.value);
                    setEditingOrder({
                      ...editingOrder,
                      estimatedTotal: est,
                      balanceDue: Math.max(0, est - editingOrder.advancePaid),
                    });
                  }}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">अग्रिम बयाना जमा (₹)</label>
                <input
                  type="number"
                  value={editingOrder.advancePaid}
                  onChange={(e) => {
                    const adv = Number(e.target.value);
                    setEditingOrder({
                      ...editingOrder,
                      advancePaid: adv,
                      balanceDue: Math.max(0, editingOrder.estimatedTotal - adv),
                    });
                  }}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">तैयार वजन (g)</label>
                <input
                  type="number"
                  step="0.1"
                  value={editingOrder.finalWeightGrams || ''}
                  onChange={(e) => setEditingOrder({ ...editingOrder, finalWeightGrams: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">BIS हॉलमार्क कोड</label>
                <input
                  type="text"
                  value={editingOrder.hallmarkCertNo || ''}
                  onChange={(e) => setEditingOrder({ ...editingOrder, hallmarkCertNo: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-bold text-stone-700 mb-1">कारीगर का नाम</label>
                <input
                  type="text"
                  value={editingOrder.karigarName || ''}
                  onChange={(e) => setEditingOrder({ ...editingOrder, karigarName: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-bold text-stone-700 mb-1">आंतरिक नोट्स</label>
                <textarea
                  rows={2}
                  value={editingOrder.notes || ''}
                  onChange={(e) => setEditingOrder({ ...editingOrder, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-red-900 text-amber-200 font-bold"
            >
              ऑर्डर अपडेट सेव करें
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
