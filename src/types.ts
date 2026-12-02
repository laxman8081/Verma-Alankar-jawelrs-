export type MetalType = 'Gold 24K' | 'Gold 22K (916)' | 'Gold 18K' | 'Silver (925)';

export type ProductCategory = 
  | 'all'
  | 'necklaces'
  | 'bridal'
  | 'bangles'
  | 'earrings'
  | 'rings'
  | 'mangalsutra'
  | 'silver-payal'
  | 'silver-pooja'
  | 'coins';

export interface JewelryItem {
  id: string;
  name: string;
  hindiName: string;
  category: ProductCategory;
  metal: MetalType;
  purity: string; // e.g. '916 BIS Hallmark', '92.5% Sterling'
  weightGrams: number;
  estimatedPrice: number;
  makingChargePercent: number;
  imageUrl: string;
  description: string;
  hindiDescription: string;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  inStock: boolean;
  tags: string[];
}

export type OrderStage = 
  | 'booked'       // बयाना दर्ज (Order Booked)
  | 'design_cad'   // डिजाइन / सांचा तैयार (Design & CAD)
  | 'crafting'     // कारीगर गढ़ाई (Karigar Crafting)
  | 'hallmarking'  // हॉलमार्किंग जांच (Hallmarking & QC)
  | 'ready'        // तैयार - दुकान से प्राप्त करें (Ready for Pickup)
  | 'delivered';   // डिलीवर हो चुका (Delivered)

export interface OrderMilestone {
  stage: OrderStage;
  title: string;
  hindiTitle: string;
  description: string;
  date?: string;
  completed: boolean;
}

export interface CustomOrder {
  orderId: string; // e.g. VAJ-2026-101
  customerName: string;
  customerPhone: string;
  customerVillage: string; // e.g. Basdila, Vijaypur, Pipra, etc.
  orderDate: string;
  expectedDeliveryDate: string;
  ornamentType: string;
  metal: MetalType;
  targetWeightGrams: number;
  finalWeightGrams?: number;
  estimatedTotal: number;
  advancePaid: number;
  balanceDue: number;
  purity: string;
  customRequirements: string;
  referenceImage?: string;
  currentStage: OrderStage;
  milestones: OrderMilestone[];
  karigarName?: string;
  hallmarkCertNo?: string;
  notes?: string;
}

export interface DailyGoldSilverRates {
  lastUpdated: string;
  gold24kPer10g: number;
  gold22kPer10g: number;
  gold18kPer10g: number;
  silverPer10g: number;
  silverPerKg: number;
}
