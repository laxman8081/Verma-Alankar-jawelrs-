import React, { useState, useRef } from 'react';
import { CustomOrder, MetalType, JewelryItem } from '../types';
import { SHOP_INFO } from '../data/catalogData';
import { openWhatsApp, generateOrderWhatsAppMessage, formatINR } from '../utils/formatters';
import { 
  Sparkles, Upload, Image as ImageIcon, Calendar, Phone, 
  MapPin, CheckCircle, Scale, ShieldCheck, X, ArrowRight, MessageCircle 
} from 'lucide-react';

interface CustomOrderFormProps {
  onOrderCreated: (newOrder: CustomOrder) => Promise<void> | void;
  initialItem?: JewelryItem | null;
  onClose?: () => void;
  isOwner: boolean;
  isStaffMode: boolean;
}

export const CustomOrderForm: React.FC<CustomOrderFormProps> = ({
  onOrderCreated,
  initialItem,
  onClose,
  isOwner,
  isStaffMode,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerVillage, setCustomerVillage] = useState('बसडिला (Basdila)');
  const [ornamentType, setOrnamentType] = useState(
    initialItem ? initialItem.hindiName : 'शादी का 22K 916 गुलबंद सेट (Bridal Choker)'
  );
  const [metal, setMetal] = useState<MetalType>(
    initialItem ? initialItem.metal : 'Gold 22K (916)'
  );
  const [targetWeightGrams, setTargetWeightGrams] = useState<number>(
    initialItem ? initialItem.weightGrams : 25
  );
  const [estimatedBudget, setEstimatedBudget] = useState<number>(
    initialItem ? initialItem.estimatedPrice : 185000
  );
  const [advancePaid, setAdvancePaid] = useState<number>(25000);
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [customRequirements, setCustomRequirements] = useState(
    initialItem ? `कैटलॉग आइटम: ${initialItem.id} के अनुसार डिजाइन तैयार करें।` : ''
  );

  // Image Upload state (drag & drop + click)
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialItem ? initialItem.imageUrl : null
  );
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission result modal
  const [createdOrder, setCreatedOrder] = useState<CustomOrder | null>(null);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const orderNumber = Math.floor(100 + Math.random() * 900);
    const newOrderId = `VAJ-2026-${orderNumber}`;
    const today = new Date().toISOString().split('T')[0];

    const newOrder: CustomOrder = {
      orderId: newOrderId,
      customerName: customerName || 'ग्राहक (Customer)',
      customerPhone: customerPhone || '9838698116',
      customerVillage: customerVillage || 'बसडिला (Basdila)',
      orderDate: today,
      expectedDeliveryDate,
      ornamentType,
      metal,
      targetWeightGrams: Number(targetWeightGrams) || 20,
      estimatedTotal: Number(estimatedBudget) || 150000,
      advancePaid: isOwner && isStaffMode ? Number(advancePaid) || 0 : 0,
      balanceDue: Math.max(
        0,
        (Number(estimatedBudget) || 150000) - (isOwner && isStaffMode ? Number(advancePaid) || 0 : 0)
      ),
      purity: metal.includes('916') ? '916 BIS Hallmark' : metal.includes('Silver') ? '92.5% Sterling' : 'Certified 24K',
      customRequirements,
      referenceImage: imagePreview || undefined,
      currentStage: 'booked',
      karigarName: 'कारीगर रमेश भाई (वरिष्ठ कारीगर)',
      milestones: [
        {
          stage: 'booked',
          title: 'Order Booked & Advance Logged',
          hindiTitle: 'ऑर्डर दर्ज एवं बयाना रसीद जारी',
          description: `Order registered with Ganga Verma ji at Verma Alankar Jewelers.`,
          date: `${today}, 11:00 AM`,
          completed: true,
        },
        {
          stage: 'design_cad',
          title: 'Design & CAD Mold',
          hindiTitle: 'डिजाइन एवं सांचा स्वीकृति',
          description: 'Carat casting mold to be prepared and verified.',
          completed: false,
        },
        {
          stage: 'crafting',
          title: 'Goldsmith Crafting',
          hindiTitle: 'कारीगर द्वारा गढ़ाई कार्य',
          description: 'Melting pure gold/silver and master hand setting.',
          completed: false,
        },
        {
          stage: 'hallmarking',
          title: 'Govt. 916 Hallmarking',
          hindiTitle: 'सरकारी BIS 916 हॉलमार्किंग',
          description: 'Assay certification with laser hallmark stamping.',
          completed: false,
        },
        {
          stage: 'ready',
          title: 'Ready for Store Collection',
          hindiTitle: 'तैयार है - दुकान से प्राप्त करें',
          description: 'Final weight inspection and presentation box packing.',
          completed: false,
        },
        {
          stage: 'delivered',
          title: 'Delivered to Customer',
          hindiTitle: 'सकुशल सुपुर्दगी (पक्का बिल एवं गारंटी कार्ड)',
          description: 'Customer pickup after final settlement.',
          completed: false,
        },
      ],
    };

    if (isOwner && isStaffMode) {
      await onOrderCreated(newOrder);
    }
    setCreatedOrder(newOrder);
  };

  return (
    <div className="py-6 max-w-4xl mx-auto">
      {/* Form Container */}
      <div className="bg-white rounded-2xl border border-amber-300 shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-950 via-red-900 to-amber-950 text-white p-5 sm:p-6 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              ऑर्डर पर तैयार • स्पेशल कारीगरी
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-100">
              कस्टम आभूषण ऑर्डर बुकिंग (Custom Order)
            </h2>
            <p className="text-xs sm:text-sm text-amber-200/90 mt-1">
              अपनी पसंद, वजन या फोटो के अनुसार सोने-चांदी के आभूषण बनवाएं — प्रो. गंगा वर्मा (बसडिला)
            </p>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm"
            >
              ✕
            </button>
          )}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-6">
          {/* Customer Personal Details */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-3 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-amber-700" />
              1. ग्राहक का विवरण (Customer Details)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  पूरा नाम (Full Name) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="उदा. रमेश कुमार वर्मा"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  मोबाइल नंबर (Mobile / WhatsApp) <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="उदा. 9838698116"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  गांव / कस्बा (Village / Area)
                </label>
                <input
                  type="text"
                  value={customerVillage}
                  onChange={(e) => setCustomerVillage(e.target.value)}
                  placeholder="उदा. बसडिला, विजयपुर, पिपरा..."
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Ornament Specifications */}
          <div className="pt-4 border-t border-stone-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-3 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
              2. आभूषण का प्रकार एवं धातु (Jewelry Specifications)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  आभूषण का नाम (Ornament Type) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={ornamentType}
                  onChange={(e) => setOrnamentType(e.target.value)}
                  placeholder="उदा. शादी का गुलबंद सेट, झुमका, नवाबी कड़ा..."
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  धातु व शुद्धता (Metal Purity) <span className="text-red-500">*</span>
                </label>
                <select
                  value={metal}
                  onChange={(e) => setMetal(e.target.value as MetalType)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 font-medium"
                >
                  <option value="Gold 22K (916)">22K 916 हॉलमार्क सोना (सर्वाधिक लोकप्रिय)</option>
                  <option value="Gold 18K">18K सोना (हल्के वजन / स्टोन डिजाइन)</option>
                  <option value="Gold 24K">24K शुद्ध सोना (सिक्का / बार)</option>
                  <option value="Silver (925)">विशुद्ध चांदी 925 (पायल, बर्तन, बिछिया)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  अनुमानित लक्ष्य वजन (Target Weight in Grams)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    value={targetWeightGrams}
                    onChange={(e) => setTargetWeightGrams(parseFloat(e.target.value) || 0)}
                    className="w-full pl-3.5 pr-12 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-500">
                    ग्राम
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Budget, Advance and Delivery Date */}
          <div className="pt-4 border-t border-stone-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-3 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-amber-700" />
              3. बजट, बयाना एवं डिलीवरी तिथि (Timeline & Payment)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  अनुमानित कुल बजट (Estimated Budget ₹)
                </label>
                <input
                  type="number"
                  step="500"
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>

              {isOwner && isStaffMode && (
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    अग्रिम बयाना राशि (Advance Deposit ₹)
                  </label>
                  <input
                    type="number"
                    step="500"
                    value={advancePaid}
                    onChange={(e) => setAdvancePaid(parseFloat(e.target.value) || 0)}
                    placeholder="बयाना राशि"
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  डिलीवरी की तिथि (Delivery Date / Occasion) <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={expectedDeliveryDate}
                  onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Reference Photo Upload (Drag & Drop + Click to browse) */}
          <div className="pt-4 border-t border-stone-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-2 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-amber-700" />
              4. मनपसंद डिजाइन फोटो अपलोड (Reference Photo / Design)
            </h3>
            <p className="text-xs text-stone-500 mb-3">
              यदि आपके पास कोई फोटो या नमूना है, तो यहां अपलोड करें। ड्रैग-एंड-ड्रॉप या क्लिक करके चुनें।
            </p>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-amber-500 bg-amber-50'
                  : 'border-stone-300 hover:border-amber-400 bg-stone-50/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleImageFile(e.target.files[0]);
                  }
                }}
              />

              {imagePreview ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-36 h-36 rounded-lg overflow-hidden border border-amber-300 shadow-sm">
                    <img
                      src={imagePreview}
                      alt="Reference jewelry preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImagePreview(null);
                      }}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 text-xs hover:bg-red-700 shadow-xs"
                      title="फोटो हटाएं"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-xs text-emerald-700 font-semibold">
                    ✓ डिजाइन फोटो सफलतापूर्वक लोड हुई (बदलने हेतु दोबारा क्लिक करें)
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-stone-800">
                    फोटो खींचकर यहां छोड़ें (Drag & Drop) अथवा <span className="text-red-900 underline">ब्राउज करें</span>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    PNG, JPG, WEBP समर्थित (शादी के कार्ड का नमूना, व्हाट्सएप फोटो आदि)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Special Instructions */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              विशेष निर्देश या नक्काशी (Special Instructions / Engraving)
            </label>
            <textarea
              rows={2}
              value={customRequirements}
              onChange={(e) => setCustomRequirements(e.target.value)}
              placeholder="उदा. कड़े पर नाम लिखवाना है, रूबी या पन्ना स्टोन जड़वाना है, गले की नाप 16 इंच चाहिए..."
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs sm:text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-stone-600">
              <span className="font-semibold text-amber-900">भरोसे का नाम:</span> गंगा वर्मा (ग्राम प्रधान - बसडिला)
              <span className="block text-[11px] text-stone-500">
                100% 916 हॉलमार्क मुहर एवं कम्प्यूटरीकृत वजन की लिखित रसीद।
              </span>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-red-900 to-amber-800 hover:from-red-950 hover:to-amber-900 text-amber-200 font-bold text-sm sm:text-base rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>
                {isOwner && isStaffMode
                  ? 'कस्टम ऑर्डर बुक करें & रसीद बनाएं'
                  : 'कस्टम ऑर्डर अनुरोध तैयार करें (WhatsApp)'}
              </span>
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </button>
          </div>
        </form>
      </div>

      {/* Order Confirmation Modal */}
      {createdOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-amber-300 text-center animate-in fade-in zoom-in-95">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold font-serif text-stone-900">
              {isOwner && isStaffMode
                ? 'कस्टम ऑर्डर सफलतापूर्वक दर्ज हुआ!'
                : 'कस्टम ऑर्डर पूछताछ पर्ची तैयार है!'}
            </h3>
            <p className="text-xs text-stone-600 mt-1">
              {isOwner && isStaffMode
                ? 'वर्मा अलंकार ज्वेलर्स डेटाबेस में सुरक्षित दर्ज हो गया।'
                : 'पुष्टि एवं बुकिंग के लिए कृपया नीचे दिए बटन से गंगा वर्मा जी को व्हाट्सएप भेजें।'}
            </p>

            <div className="my-4 p-4 bg-amber-50 rounded-xl border border-amber-200 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-600">अनुरोध संख्या (Ref ID):</span>
                <span className="font-mono font-bold text-red-950 text-sm">{createdOrder.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">ग्राहक का नाम:</span>
                <span className="font-bold text-stone-800">{createdOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">आभूषण:</span>
                <span className="font-semibold text-stone-800">{createdOrder.ornamentType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">अनुमानित बजट:</span>
                <span className="font-bold text-stone-900">{formatINR(createdOrder.estimatedTotal)}</span>
              </div>
              {isOwner && isStaffMode && (
                <div className="flex justify-between">
                  <span className="text-stone-600">बयाना जमा:</span>
                  <span className="font-bold text-emerald-700">{formatINR(createdOrder.advancePaid)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-stone-600">डिलीवरी की तिथि:</span>
                <span className="font-bold text-red-900">{createdOrder.expectedDeliveryDate}</span>
              </div>
            </div>

            <p className="text-xs text-stone-500 mb-4">
              {isOwner && isStaffMode
                ? `आप इस ऑर्डर आईडी ${createdOrder.orderId} से लाइव ट्रैकिंग कर सकते हैं।`
                : 'दुकान मालिक द्वारा ऑर्डर स्वीकार होने पर आपको लाइव ट्रैकिंग आईडी प्राप्त होगी।'}
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  const msg = generateOrderWhatsAppMessage(createdOrder);
                  openWhatsApp(SHOP_INFO.whatsappNumber, msg);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>गंगा वर्मा जी को व्हाट्सएप पर पर्ची भेजें</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCreatedOrder(null);
                  if (onClose) onClose();
                }}
                className="w-full py-2 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs"
              >
                ऑर्डर ट्रैकिंग पेज पर जाएं
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
