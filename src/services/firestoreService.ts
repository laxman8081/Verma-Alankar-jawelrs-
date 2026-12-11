import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  db,
  auth,
  storage,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import {
  JewelryItem,
  DailyGoldSilverRates,
  ShopSettings,
  CustomOrder,
  OrderTrackingPublic,
  CustomerRecord,
  LedgerEntry,
  OwnerAllowlistEntry,
} from '../types';
import { DEFAULT_RATES, INITIAL_CATALOG } from '../data/catalogData';
import { INITIAL_ORDERS } from '../data/initialOrders';

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  shopOpen: true,
  announcementHindi: 'विवाह एवं लगन विशेष: 100% 916 BIS हॉलमार्क शुद्ध सोने एवं 925 चांदी के आभूषण उपलब्ध।',
  announcementEnglish: 'Wedding Special: 100% 916 BIS Hallmark Gold & 925 Sterling Silver Jewelry.',
  defaultMakingChargeGold: 10,
  defaultMakingChargeSilver: 12,
};

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `ID-${Date.now()}`;
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

// ---------------------------------------------------------
// Public Read-Only Operations
// ---------------------------------------------------------

export async function fetchPublicCatalog(): Promise<JewelryItem[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), where('inStock', 'in', [true, false]), limit(100));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return INITIAL_CATALOG;
    }
    const items: JewelryItem[] = [];
    snapshot.forEach((docSnap) => {
      const d = docSnap.data();
      items.push({
        id: String(d.id || docSnap.id),
        name: String(d.name || ''),
        hindiName: String(d.hindiName || ''),
        category: d.category,
        metal: d.metal,
        purity: String(d.purity || ''),
        weightGrams: Number(d.weightGrams || 0),
        estimatedPrice: Number(d.estimatedPrice || 0),
        makingChargePercent: Number(d.makingChargePercent || 0),
        imageUrl: String(d.imageUrl || ''),
        description: String(d.description || ''),
        hindiDescription: String(d.hindiDescription || ''),
        isBestSeller: Boolean(d.isBestSeller),
        isNewArrival: Boolean(d.isNewArrival),
        inStock: d.inStock !== false,
        tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
      });
    });
    return items;
  } catch (error) {
    console.warn('Falling back to bundled catalog:', error);
    return INITIAL_CATALOG;
  }
}

export async function fetchPublicRates(): Promise<DailyGoldSilverRates> {
  const path = 'settings/rates';
  try {
    const snap = await getDoc(doc(db, 'settings', 'rates'));
    if (!snap.exists()) return DEFAULT_RATES;
    const d = snap.data();
    return {
      lastUpdated: String(d.lastUpdated || DEFAULT_RATES.lastUpdated),
      gold24kPer10g: Number(d.gold24kPer10g || DEFAULT_RATES.gold24kPer10g),
      gold22kPer10g: Number(d.gold22kPer10g || DEFAULT_RATES.gold22kPer10g),
      gold18kPer10g: Number(d.gold18kPer10g || DEFAULT_RATES.gold18kPer10g),
      silverPer10g: Number(d.silverPer10g || DEFAULT_RATES.silverPer10g),
      silverPerKg: Number(d.silverPerKg || DEFAULT_RATES.silverPerKg),
    };
  } catch (error) {
    console.warn('Falling back to default rates:', error);
    return DEFAULT_RATES;
  }
}

export async function fetchPublicShopSettings(): Promise<ShopSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'shop'));
    if (!snap.exists()) return DEFAULT_SHOP_SETTINGS;
    const d = snap.data();
    return {
      shopOpen: d.shopOpen !== false,
      announcementHindi: String(d.announcementHindi || DEFAULT_SHOP_SETTINGS.announcementHindi),
      announcementEnglish: String(d.announcementEnglish || DEFAULT_SHOP_SETTINGS.announcementEnglish),
      defaultMakingChargeGold: Number(d.defaultMakingChargeGold ?? 10),
      defaultMakingChargeSilver: Number(d.defaultMakingChargeSilver ?? 12),
    };
  } catch {
    return DEFAULT_SHOP_SETTINGS;
  }
}

export async function fetchPublicOrderTracking(orderId: string): Promise<OrderTrackingPublic | null> {
  const cleanId = sanitizeId(orderId.trim());
  const path = `orderTracking/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'orderTracking', cleanId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      orderId: String(d.orderId || cleanId),
      ornamentType: String(d.ornamentType || ''),
      metal: d.metal,
      purity: String(d.purity || ''),
      targetWeightGrams: Number(d.targetWeightGrams || 0),
      finalWeightGrams: d.finalWeightGrams !== undefined ? Number(d.finalWeightGrams) : undefined,
      expectedDeliveryDate: String(d.expectedDeliveryDate || ''),
      currentStage: d.currentStage,
      milestones: Array.isArray(d.milestones) ? d.milestones : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ---------------------------------------------------------
// Owner-Only Operations (Protected by Firestore Security Rules)
// ---------------------------------------------------------

function requireOwnerUid(): string {
  const user = auth.currentUser;
  if (!user || !user.uid) {
    throw new Error('Authentication required: Only the verified shop owner can perform write operations.');
  }
  return user.uid;
}

export async function saveProduct(item: JewelryItem, isNew: boolean): Promise<void> {
  const uid = requireOwnerUid();
  const id = sanitizeId(item.id);
  const path = `products/${id}`;
  const docRef = doc(db, 'products', id);

  const payload: Record<string, unknown> = {
    id,
    name: clampStr(item.name, 160),
    hindiName: clampStr(item.hindiName, 200),
    category: item.category,
    metal: item.metal,
    purity: clampStr(item.purity, 80),
    weightGrams: Math.max(0.1, Number(item.weightGrams) || 1),
    estimatedPrice: Math.max(0, Math.round(Number(item.estimatedPrice) || 0)),
    makingChargePercent: Math.max(0, Math.min(100, Number(item.makingChargePercent) || 0)),
    imageUrl: clampStr(item.imageUrl, 1000) || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    description: clampStr(item.description, 1000),
    hindiDescription: clampStr(item.hindiDescription, 1000),
    isBestSeller: Boolean(item.isBestSeller),
    isNewArrival: Boolean(item.isNewArrival),
    inStock: Boolean(item.inStock),
    tags: (item.tags || []).slice(0, 15).map((t) => clampStr(t, 50)).filter(Boolean),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    if (isNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(docRef, payload);
    } else {
      const existingSnap = await getDoc(docRef);
      if (!existingSnap.exists()) {
        payload.createdAt = serverTimestamp();
        await setDoc(docRef, payload);
      } else {
        // Keep createdAt immutable
        const { id: _id, ...updateFields } = payload;
        await updateDoc(docRef, updateFields);
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  requireOwnerUid();
  const id = sanitizeId(productId);
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveRates(rates: DailyGoldSilverRates): Promise<void> {
  const uid = requireOwnerUid();
  const path = 'settings/rates';
  const docRef = doc(db, 'settings', 'rates');
  const payload = {
    lastUpdated: clampStr(rates.lastUpdated, 120) || 'आज का भाव (Live Rates Today)',
    gold24kPer10g: Math.max(1, Number(rates.gold24kPer10g) || DEFAULT_RATES.gold24kPer10g),
    gold22kPer10g: Math.max(1, Number(rates.gold22kPer10g) || DEFAULT_RATES.gold22kPer10g),
    gold18kPer10g: Math.max(1, Number(rates.gold18kPer10g) || DEFAULT_RATES.gold18kPer10g),
    silverPer10g: Math.max(1, Number(rates.silverPer10g) || DEFAULT_RATES.silverPer10g),
    silverPerKg: Math.max(1, Number(rates.silverPerKg) || DEFAULT_RATES.silverPerKg),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  try {
    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveShopSettings(settings: ShopSettings): Promise<void> {
  const uid = requireOwnerUid();
  const path = 'settings/shop';
  const docRef = doc(db, 'settings', 'shop');
  const payload = {
    shopOpen: Boolean(settings.shopOpen),
    announcementHindi: clampStr(settings.announcementHindi, 400),
    announcementEnglish: clampStr(settings.announcementEnglish, 400),
    defaultMakingChargeGold: Math.max(0, Math.min(50, Number(settings.defaultMakingChargeGold) || 0)),
    defaultMakingChargeSilver: Math.max(0, Math.min(50, Number(settings.defaultMakingChargeSilver) || 0)),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  try {
    await setDoc(docRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchOwnerOrders(): Promise<CustomOrder[]> {
  requireOwnerUid();
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('orderDate', 'desc'), limit(100));
    const snap = await getDocs(q);
    const list: CustomOrder[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        orderId: String(d.orderId || docSnap.id),
        customerName: String(d.customerName || ''),
        customerPhone: String(d.customerPhone || ''),
        customerVillage: String(d.customerVillage || ''),
        orderDate: String(d.orderDate || ''),
        expectedDeliveryDate: String(d.expectedDeliveryDate || ''),
        ornamentType: String(d.ornamentType || ''),
        metal: d.metal,
        targetWeightGrams: Number(d.targetWeightGrams || 0),
        finalWeightGrams: d.finalWeightGrams !== undefined ? Number(d.finalWeightGrams) : undefined,
        estimatedTotal: Number(d.estimatedTotal || 0),
        advancePaid: Number(d.advancePaid || 0),
        balanceDue: Number(d.balanceDue || 0),
        purity: String(d.purity || ''),
        customRequirements: String(d.customRequirements || ''),
        referenceImage: d.referenceImage ? String(d.referenceImage) : undefined,
        currentStage: d.currentStage,
        milestones: Array.isArray(d.milestones) ? d.milestones : [],
        karigarName: d.karigarName ? String(d.karigarName) : undefined,
        hallmarkCertNo: d.hallmarkCertNo ? String(d.hallmarkCertNo) : undefined,
        notes: d.notes ? String(d.notes) : undefined,
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveOrder(order: CustomOrder): Promise<void> {
  const uid = requireOwnerUid();
  const orderId = sanitizeId(order.orderId);
  const orderRef = doc(db, 'orders', orderId);
  const trackingRef = doc(db, 'orderTracking', orderId);

  const safeMilestones = (order.milestones || []).slice(0, 10);
  const fullPayload: Record<string, unknown> = {
    orderId,
    customerName: clampStr(order.customerName, 160),
    customerPhone: clampStr(order.customerPhone, 30),
    customerVillage: clampStr(order.customerVillage, 200),
    orderDate: clampStr(order.orderDate, 40),
    expectedDeliveryDate: clampStr(order.expectedDeliveryDate, 40),
    ornamentType: clampStr(order.ornamentType, 200),
    metal: order.metal,
    targetWeightGrams: Math.max(0.1, Number(order.targetWeightGrams) || 1),
    estimatedTotal: Math.max(0, Math.round(Number(order.estimatedTotal) || 0)),
    advancePaid: Math.max(0, Math.round(Number(order.advancePaid) || 0)),
    balanceDue: Math.max(0, Math.round(Number(order.balanceDue) || 0)),
    purity: clampStr(order.purity, 80),
    customRequirements: clampStr(order.customRequirements, 1000),
    currentStage: order.currentStage,
    milestones: safeMilestones,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  if (order.finalWeightGrams !== undefined && !Number.isNaN(Number(order.finalWeightGrams))) {
    fullPayload.finalWeightGrams = Math.max(0, Number(order.finalWeightGrams));
  }
  if (order.referenceImage && !order.referenceImage.startsWith('data:')) {
    fullPayload.referenceImage = clampStr(order.referenceImage, 1000);
  }
  if (order.karigarName) fullPayload.karigarName = clampStr(order.karigarName, 120);
  if (order.hallmarkCertNo) fullPayload.hallmarkCertNo = clampStr(order.hallmarkCertNo, 80);
  if (order.notes) fullPayload.notes = clampStr(order.notes, 1000);

  const trackingPayload: Record<string, unknown> = {
    orderId,
    ornamentType: clampStr(order.ornamentType, 200),
    metal: order.metal,
    purity: clampStr(order.purity, 80),
    targetWeightGrams: Math.max(0.1, Number(order.targetWeightGrams) || 1),
    expectedDeliveryDate: clampStr(order.expectedDeliveryDate, 40),
    currentStage: order.currentStage,
    milestones: safeMilestones,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  if (order.finalWeightGrams !== undefined && !Number.isNaN(Number(order.finalWeightGrams))) {
    trackingPayload.finalWeightGrams = Math.max(0, Number(order.finalWeightGrams));
  }

  try {
    const existing = await getDoc(orderRef);
    const batch = writeBatch(db);
    if (!existing.exists()) {
      batch.set(orderRef, { ...fullPayload, createdAt: serverTimestamp() });
    } else {
      const { orderId: _oid, ...updateFields } = fullPayload;
      batch.update(orderRef, updateFields);
    }

    const existingTracking = await getDoc(trackingRef);
    if (!existingTracking.exists()) {
      batch.set(trackingRef, trackingPayload);
    } else {
      const { orderId: _tid, ...trackingUpdate } = trackingPayload;
      batch.update(trackingRef, trackingUpdate);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  requireOwnerUid();
  const id = sanitizeId(orderId);
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'orders', id));
    batch.delete(doc(db, 'orderTracking', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${id}`);
  }
}

export async function fetchCustomers(): Promise<CustomerRecord[]> {
  requireOwnerUid();
  const path = 'customers';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    const list: CustomerRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: String(d.id || docSnap.id),
        name: String(d.name || ''),
        phone: String(d.phone || ''),
        village: String(d.village || ''),
        notes: d.notes ? String(d.notes) : undefined,
        totalBilled: Number(d.totalBilled || 0),
        totalPaid: Number(d.totalPaid || 0),
        balanceDue: Number(d.balanceDue || 0),
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCustomer(customer: CustomerRecord): Promise<void> {
  const uid = requireOwnerUid();
  const id = sanitizeId(customer.id);
  const docRef = doc(db, 'customers', id);
  const payload: Record<string, unknown> = {
    id,
    name: clampStr(customer.name, 160),
    phone: clampStr(customer.phone, 30),
    village: clampStr(customer.village, 200),
    totalBilled: Math.max(0, Math.round(Number(customer.totalBilled) || 0)),
    totalPaid: Math.max(0, Math.round(Number(customer.totalPaid) || 0)),
    balanceDue: Math.round(Number(customer.balanceDue) || 0),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  if (customer.notes) payload.notes = clampStr(customer.notes, 1000);

  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
    } else {
      const { id: _id, ...updateFields } = payload;
      await updateDoc(docRef, updateFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `customers/${id}`);
  }
}

export async function deleteCustomer(customerId: string): Promise<void> {
  requireOwnerUid();
  const id = sanitizeId(customerId);
  try {
    await deleteDoc(doc(db, 'customers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `customers/${id}`);
  }
}

export async function fetchLedgerEntries(): Promise<LedgerEntry[]> {
  requireOwnerUid();
  const path = 'ledger';
  try {
    const q = query(collection(db, path), orderBy('date', 'desc'), limit(200));
    const snap = await getDocs(q);
    const list: LedgerEntry[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: String(d.id || docSnap.id),
        customerId: String(d.customerId || ''),
        customerName: String(d.customerName || ''),
        type: d.type === 'credit' ? 'credit' : 'debit',
        amount: Number(d.amount || 0),
        weightGrams: d.weightGrams !== undefined ? Number(d.weightGrams) : undefined,
        metal: d.metal ? String(d.metal) : undefined,
        description: String(d.description || ''),
        date: String(d.date || ''),
        orderId: d.orderId ? String(d.orderId) : undefined,
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addLedgerEntryAndUpdateCustomer(
  entry: LedgerEntry,
  customer: CustomerRecord
): Promise<void> {
  const uid = requireOwnerUid();
  const entryId = sanitizeId(entry.id);
  const custId = sanitizeId(customer.id);

  const entryPayload: Record<string, unknown> = {
    id: entryId,
    customerId: custId,
    customerName: clampStr(entry.customerName, 160),
    type: entry.type,
    amount: Math.max(0, Math.round(Number(entry.amount) || 0)),
    description: clampStr(entry.description, 500),
    date: clampStr(entry.date, 40),
    createdAt: serverTimestamp(),
    createdBy: uid,
  };
  if (entry.weightGrams !== undefined && !Number.isNaN(Number(entry.weightGrams))) {
    entryPayload.weightGrams = Math.max(0, Number(entry.weightGrams));
  }
  if (entry.metal) entryPayload.metal = clampStr(entry.metal, 40);
  if (entry.orderId) entryPayload.orderId = clampStr(entry.orderId, 64);

  const newBilled = customer.totalBilled + (entry.type === 'debit' ? entry.amount : 0);
  const newPaid = customer.totalPaid + (entry.type === 'credit' ? entry.amount : 0);
  const newBalance = newBilled - newPaid;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'ledger', entryId), entryPayload);
    batch.update(doc(db, 'customers', custId), {
      totalBilled: newBilled,
      totalPaid: newPaid,
      balanceDue: newBalance,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `ledger/${entryId}`);
  }
}

export async function deleteLedgerEntry(entryId: string): Promise<void> {
  requireOwnerUid();
  const id = sanitizeId(entryId);
  try {
    await deleteDoc(doc(db, 'ledger', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `ledger/${id}`);
  }
}

export async function fetchOwnersAllowlist(): Promise<OwnerAllowlistEntry[]> {
  requireOwnerUid();
  const path = 'owners';
  try {
    const q = query(collection(db, path), limit(20));
    const snap = await getDocs(q);
    const list: OwnerAllowlistEntry[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        uid: String(d.uid || docSnap.id),
        email: String(d.email || ''),
        displayName: String(d.displayName || ''),
        role: 'OWNER',
        active: Boolean(d.active),
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveOwnerAllowlistEntry(entry: OwnerAllowlistEntry): Promise<void> {
  const uid = requireOwnerUid();
  const targetUid = sanitizeId(entry.uid);
  const docRef = doc(db, 'owners', targetUid);
  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        uid: targetUid,
        email: clampStr(entry.email, 200),
        displayName: clampStr(entry.displayName, 120),
        role: 'OWNER',
        active: Boolean(entry.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    } else {
      await updateDoc(docRef, {
        email: clampStr(entry.email, 200),
        displayName: clampStr(entry.displayName, 120),
        role: 'OWNER',
        active: Boolean(entry.active),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `owners/${targetUid}`);
  }
}

export async function removeOwnerAllowlistEntry(targetUid: string): Promise<void> {
  requireOwnerUid();
  const id = sanitizeId(targetUid);
  try {
    await deleteDoc(doc(db, 'owners', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `owners/${id}`);
  }
}

// Non-destructive seed/migration of existing catalog, rates, and orders into Firestore
// Only inserts missing documents; never overwrites or resets existing Firestore data.
export async function syncExistingDataNonDestructive(
  localOrders: CustomOrder[],
  localRates: DailyGoldSilverRates
): Promise<{ productsSeeded: number; ordersSeeded: number; customersSeeded: number }> {
  const uid = requireOwnerUid();
  let productsSeeded = 0;
  let ordersSeeded = 0;
  let customersSeeded = 0;

  // 1. Seed rates if missing
  const ratesSnap = await getDoc(doc(db, 'settings', 'rates'));
  if (!ratesSnap.exists()) {
    await saveRates(localRates);
  }

  // 2. Seed shop settings if missing
  const shopSnap = await getDoc(doc(db, 'settings', 'shop'));
  if (!shopSnap.exists()) {
    await saveShopSettings(DEFAULT_SHOP_SETTINGS);
  }

  // 3. Seed catalog products if collection is empty
  const existingProductsSnap = await getDocs(query(collection(db, 'products'), limit(1)));
  if (existingProductsSnap.empty) {
    const batch = writeBatch(db);
    for (const item of INITIAL_CATALOG) {
      const id = sanitizeId(item.id);
      batch.set(doc(db, 'products', id), {
        ...item,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      productsSeeded++;
    }
    await batch.commit();
  }

  // 4. Seed orders & customers if missing (merging INITIAL_ORDERS + any localOrders without overwriting)
  const mergedOrdersMap = new Map<string, CustomOrder>();
  for (const o of INITIAL_ORDERS) mergedOrdersMap.set(o.orderId, o);
  for (const o of localOrders) mergedOrdersMap.set(o.orderId, o);

  for (const order of mergedOrdersMap.values()) {
    const id = sanitizeId(order.orderId);
    const existingOrder = await getDoc(doc(db, 'orders', id));
    if (!existingOrder.exists()) {
      await saveOrder(order);
      ordersSeeded++;
    }
    // Also ensure a customer record exists for each existing order
    const custId = sanitizeId(`CUST-${order.customerPhone}`);
    const existingCust = await getDoc(doc(db, 'customers', custId));
    if (!existingCust.exists()) {
      await saveCustomer({
        id: custId,
        name: order.customerName,
        phone: order.customerPhone,
        village: order.customerVillage,
        notes: `Auto-preserved from order ${order.orderId}`,
        totalBilled: order.estimatedTotal,
        totalPaid: order.advancePaid,
        balanceDue: order.balanceDue,
      });
      customersSeeded++;
    }
  }

  return { productsSeeded, ordersSeeded, customersSeeded };
}

export async function uploadProductImage(file: File): Promise<string> {
  requireOwnerUid();
  if (!file.type.startsWith('image/')) {
    throw new Error('केवल इमेज फाइल (PNG, JPG, WEBP) अपलोड करें।');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('इमेज साइज 5MB से कम होना चाहिए।');
  }
  const ext = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
  const fileName = `prod-${Date.now()}.${ext}`;
  const storageRef = ref(storage, `products/${fileName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function deleteProductImageByUrl(imageUrl: string): Promise<void> {
  requireOwnerUid();
  if (!imageUrl.includes('firebasestorage.googleapis.com')) return;
  const storageRef = ref(storage, imageUrl);
  await deleteObject(storageRef);
}
