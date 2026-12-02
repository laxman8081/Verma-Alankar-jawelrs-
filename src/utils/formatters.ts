export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function openWhatsApp(phone: string, message: string): void {
  const cleanedPhone = phone.replace(/[^0-9]/g, '');
  const internationalPhone = cleanedPhone.startsWith('91') ? cleanedPhone : `91${cleanedPhone}`;
  const encodedMsg = encodeURIComponent(message);
  const url = `https://wa.me/${internationalPhone}?text=${encodedMsg}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function generateOrderWhatsAppMessage(order: {
  orderId: string;
  customerName: string;
  customerPhone: string;
  ornamentType: string;
  metal: string;
  targetWeightGrams: number;
  expectedDeliveryDate: string;
  advancePaid?: number;
  customRequirements?: string;
}): string {
  return `🙏 *वर्मा अलंकार ज्वेलर्स (Verma Alankar Jewelers)*
*कस्टम आभूषण ऑर्डर पूछताछ / रसीद विवरण*
----------------------------------------
📌 *ऑर्डर आईडी:* ${order.orderId}
👤 *ग्राहक का नाम:* ${order.customerName}
📞 *मोबाइल नंबर:* ${order.customerPhone}
💍 *आभूषण:* ${order.ornamentType}
✨ *धातु एवं शुद्धता:* ${order.metal}
⚖️ *अनुमानित वजन:* ${order.targetWeightGrams} ग्राम
📅 *डिलीवरी तिथि:* ${order.expectedDeliveryDate}
${order.advancePaid ? `💰 *बयाना जमा:* ₹${order.advancePaid.toLocaleString('en-IN')}` : ''}
${order.customRequirements ? `📝 *विशेष विवरण:* ${order.customRequirements}` : ''}
----------------------------------------
📍 *दुकान:* विजयपुर बाजार, RC RAO स्कूल के पास, बसडिला
📞 *संपर्क:* 9838698116, 6392546224 (प्रो. गंगा वर्मा - ग्राम प्रधान)`;
}

export function generateItemInquiryMessage(item: {
  id: string;
  name: string;
  hindiName: string;
  metal: string;
  weightGrams: number;
  estimatedPrice: number;
  purity: string;
}): string {
  return `🙏 नमस्ते गंगा वर्मा जी (वर्मा अलंकार ज्वेलर्स),
मुझे आपके डिजिटल कैटलॉग से यह आभूषण पसंद आया है:

💎 *आइटम:* ${item.hindiName} (${item.name})
🔖 *कोड:* ${item.id}
✨ *धातु/शुद्धता:* ${item.metal} (${item.purity})
⚖️ *वजन:* ${item.weightGrams} ग्राम
💰 *अनुमानित कीमत:* ₹${item.estimatedPrice.toLocaleString('en-IN')}

कृपया मुझे इसकी उपलब्धता, आज के भाव अनुसार फाइनल कीमत और मेकिंग चार्ज की जानकारी दें।`;
}
