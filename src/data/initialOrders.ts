import { CustomOrder } from '../types';

export const INITIAL_ORDERS: CustomOrder[] = [
  {
    orderId: 'VAJ-2026-101',
    customerName: 'राजेश कुमार वर्मा (Rajesh Verma)',
    customerPhone: '9838698116',
    customerVillage: 'बसडिला (Basdila)',
    orderDate: '2026-08-20',
    expectedDeliveryDate: '2026-09-08',
    ornamentType: '22K 916 ब्राइडल शादी गुलबंद सेट (Bridal Gulbandh Set)',
    metal: 'Gold 22K (916)',
    targetWeightGrams: 36.5,
    finalWeightGrams: 36.8,
    estimatedTotal: 274000,
    advancePaid: 150000,
    balanceDue: 124000,
    purity: '916 BIS Hallmark',
    customRequirements: 'रूबी स्टोन जड़ाई, मैचिंग कान के झुमके, दुल्हन के शादी के लिए भारी फिनिश।',
    referenceImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    currentStage: 'hallmarking',
    karigarName: 'कारीगर रमेश भाई (वरिष्ठ स्वर्णकार)',
    hallmarkCertNo: 'BIS-916-UP-8842',
    notes: 'कस्टमर ने बयाना नगद दिया है। 8 सितम्बर को शादी से पहले डिलीवरी चाहिए।',
    milestones: [
      {
        stage: 'booked',
        title: 'Order Booked & Advance Received',
        hindiTitle: 'ऑर्डर दर्ज एवं बयाना रसीद जारी (₹1,50,000 जमा)',
        description: 'Customer booked order with Ganga Verma ji at shop. Receipt #4029 generated.',
        date: '20 Aug 2026, 11:30 AM',
        completed: true
      },
      {
        stage: 'design_cad',
        title: 'Design & Mold Approved',
        hindiTitle: 'डिजाइन एवं सांचा ग्राहक द्वारा स्वीकृत',
        description: 'Design measurements and neck circumference approved by customer on WhatsApp.',
        date: '23 Aug 2026, 04:15 PM',
        completed: true
      },
      {
        stage: 'crafting',
        title: 'Gold Crafting & Stone Setting',
        hindiTitle: 'कारीगर द्वारा गढ़ाई एवं रूबी स्टोन जड़ाई पूर्ण',
        description: 'Pure 22K gold melting, chain linking and manual gemstone setting completed by master artisan.',
        date: '30 Aug 2026, 06:00 PM',
        completed: true
      },
      {
        stage: 'hallmarking',
        title: 'Govt. BIS Hallmarking & Laser Stamping',
        hindiTitle: 'सरकारी BIS 916 हॉलमार्किंग एवं लेजर सत्यापन प्रक्रिया में',
        description: 'Jewelry sent to certified Assay center for XRF purity testing and HUID laser stamping.',
        date: '02 Sep 2026, 10:00 AM',
        completed: true
      },
      {
        stage: 'ready',
        title: 'Final Polish & Ready for Delivery',
        hindiTitle: 'अंतिम पॉलिश एवं वजन सत्यापन - दुकान से प्राप्त करें',
        description: 'Final weight certificate verified and luxury presentation box packed.',
        date: '05 Sep 2026 (अनुमानित)',
        completed: false
      },
      {
        stage: 'delivered',
        title: 'Delivered with Guarantee Card',
        hindiTitle: 'सकुशल सुपुर्दगी (गारंटी कार्ड एवं पक्का बिल)',
        description: 'Final balance payment settlement and delivery to customer.',
        completed: false
      }
    ]
  },
  {
    orderId: 'VAJ-2026-102',
    customerName: 'अमृता सिंह (Amrita Singh)',
    customerPhone: '6392546224',
    customerVillage: 'विजयपुर बाजार (Vijaypur)',
    orderDate: '2026-08-28',
    expectedDeliveryDate: '2026-09-12',
    ornamentType: 'शुद्ध 925 चांदी की राजस्थानी दुल्हन पायल (Antique Silver Payal)',
    metal: 'Silver (925)',
    targetWeightGrams: 220.0,
    estimatedTotal: 23500,
    advancePaid: 10000,
    balanceDue: 13500,
    purity: '92.5% Sterling Silver',
    customRequirements: 'मीनाकारी वर्क और घुंघरू की मीठी आवाज, चौड़ा पट्टा डिजाइन।',
    referenceImage: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=80',
    currentStage: 'crafting',
    karigarName: 'कारीगर सोहन लाल (चांदी विशेषज्ञ)',
    notes: 'कस्टमर ने फोन पे से ₹10,000 अग्रिम दिया।',
    milestones: [
      {
        stage: 'booked',
        title: 'Order Booked & Advance Received',
        hindiTitle: 'ऑर्डर दर्ज एवं बयाना रसीद जारी (₹10,000 जमा)',
        description: 'Silver order initiated with target weight 220 gm.',
        date: '28 Aug 2026, 02:00 PM',
        completed: true
      },
      {
        stage: 'design_cad',
        title: 'Design & Pattern Finalized',
        hindiTitle: 'पायल का पारंपरिक पट्टा पैटर्न फाइनल',
        description: 'Pattern sample approved by customer.',
        date: '30 Aug 2026, 05:20 PM',
        completed: true
      },
      {
        stage: 'crafting',
        title: 'Artisan Silver Chasing & Filigree',
        hindiTitle: 'कारीगर द्वारा चांदी की ढलाई एवं जाली का काम जारी',
        description: 'Handcrafted links and fine engraving work currently in progress.',
        date: '01 Sep 2026, 11:00 AM',
        completed: true
      },
      {
        stage: 'hallmarking',
        title: 'Silver Purity Certification',
        hindiTitle: 'चांदी शुद्धता मोहर (925 स्टैम्पिंग)',
        description: 'Assay purity verification.',
        completed: false
      },
      {
        stage: 'ready',
        title: 'Ready for Store Collection',
        hindiTitle: 'पॉलिश पूर्ण - दुकान से प्राप्त करें',
        description: 'High gloss rhodium shine finish.',
        completed: false
      },
      {
        stage: 'delivered',
        title: 'Handover Completed',
        hindiTitle: 'सकुशल सुपुर्दगी',
        description: 'Order handed over to customer.',
        completed: false
      }
    ]
  },
  {
    orderId: 'VAJ-2026-103',
    customerName: 'दिनेश कुमार कुशवाहा (Dinesh Kushwaha)',
    customerPhone: '9415201188',
    customerVillage: 'कुशवाहा चौराहा, विजयपुर',
    orderDate: '2026-08-15',
    expectedDeliveryDate: '2026-09-02',
    ornamentType: '22K सोने का नवाबी कड़ा (Men\'s Royal Kada)',
    metal: 'Gold 22K (916)',
    targetWeightGrams: 28.2,
    finalWeightGrams: 28.3,
    estimatedTotal: 211000,
    advancePaid: 211000,
    balanceDue: 0,
    purity: '916 BIS Hallmark',
    customRequirements: 'अंदर नाम उत्कीर्णन (Name Engraving: "Dinesh Kushwaha"), ठोस मजबूत बनावट।',
    referenceImage: 'https://images.unsplash.com/photo-1611591475819-79b8b730ab61?auto=format&fit=crop&w=800&q=80',
    currentStage: 'ready',
    karigarName: 'कारीगर सुरेश वर्मा',
    hallmarkCertNo: 'BIS-916-UP-8120',
    notes: 'कस्टमर ने पूरा भुगतान कर दिया है। आज शाम कड़ा लेने आएंगे।',
    milestones: [
      {
        stage: 'booked',
        title: 'Order Booked',
        hindiTitle: 'ऑर्डर दर्ज (पूर्ण भुगतान ₹2,11,000 प्राप्त)',
        description: 'Order placed at shop counter.',
        date: '15 Aug 2026',
        completed: true
      },
      {
        stage: 'design_cad',
        title: 'Size & Engraving Mold',
        hindiTitle: 'हाथ की नाप एवं नाम उत्कीर्णन डिजाइन स्वीकृत',
        description: 'Size 2.6 with laser stencil approved.',
        date: '18 Aug 2026',
        completed: true
      },
      {
        stage: 'crafting',
        title: 'Solid Gold Crafting',
        hindiTitle: 'कारीगर द्वारा ढलाई एवं फिनिशिंग पूर्ण',
        description: 'Heavy solid gold casting and hand burnishing.',
        date: '25 Aug 2026',
        completed: true
      },
      {
        stage: 'hallmarking',
        title: 'BIS 916 Stamping',
        hindiTitle: 'सरकारी हॉलमार्क मुहर सत्यापित',
        description: 'Hallmark verified.',
        date: '29 Aug 2026',
        completed: true
      },
      {
        stage: 'ready',
        title: 'Ready for Pickup',
        hindiTitle: 'तैयार है! दुकान से प्राप्त करें (Ready for Pickup)',
        description: 'Your custom Kada is ready in luxury red velvet box. You can collect from shop anytime during working hours.',
        date: '02 Sep 2026',
        completed: true
      },
      {
        stage: 'delivered',
        title: 'Delivered',
        hindiTitle: 'डिलीवरी पूर्ण',
        description: 'Pending customer collection.',
        completed: false
      }
    ]
  }
];
