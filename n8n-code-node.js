// n8n Code node: set Mode to "Run Once for All Items".
// This is a rule-based demo. Replace the BUSINESS fields before connecting a real business.

const BUSINESS = {
  name: 'اسم النشاط التجاري',
  location: '', // Example: "Downtown, Cairo"
  hours: '', // Example: "Daily, 9 AM–10 PM"
  services: '', // Example: "Consultations, repairs, and maintenance"
  pricing: '', // Example: "Packages start at ..." (only add confirmed prices)
  booking: '', // Example: "Tell us which service and a preferred time"
  contact: '', // Example: "A team member will reply during business hours"
};

function findMessages(value, found = []) {
  if (!value || typeof value !== 'object') return found;
  if (Array.isArray(value)) {
    for (const child of value) findMessages(child, found);
    return found;
  }
  if (Array.isArray(value.messages)) {
    for (const message of value.messages) {
      if (message && typeof message === 'object') found.push(message);
    }
  }
  for (const child of Object.values(value)) {
    if (child && typeof child === 'object') findMessages(child, found);
  }
  return found;
}

function getText(message) {
  return String(message?.text?.body ?? message?.text ?? '').trim();
}

function answer(text) {
  const normalized = text.toLowerCase().replace(/[؟?!.,،]/g, ' ').replace(/\s+/g, ' ').trim();
  const has = (...terms) => terms.some((term) => normalized.includes(term));

  if (has('human', 'person', 'agent', 'staff', 'موظف', 'شخص', 'حد يكلمني', 'خدمة العملاء')) {
    return { intent: 'human', needsHuman: true, reply: `أكيد، هحوّل رسالتك لفريق ${BUSINESS.name}. ${BUSINESS.contact || 'سيقوم أحد أعضاء الفريق بالرد عليك.'}` };
  }
  if (has('hello', 'hi', 'hey', 'مرحبا', 'مرحباً', 'اهلا', 'أهلا', 'السلام عليكم', 'صباح الخير', 'مساء الخير')) {
    return { intent: 'greeting', needsHuman: false, reply: `أهلًا بك في ${BUSINESS.name}! أقدر أساعدك بمعلومات عن الموقع، المواعيد، الخدمات، الأسعار، أو الحجز. اكتب سؤالك أو اكتب "موظف" للتواصل مع شخص.` };
  }
  if (has('where', 'location', 'address', 'موقع', 'عنوان', 'فين', 'مكانكم')) {
    return BUSINESS.location
      ? { intent: 'location', needsHuman: false, reply: `موقع ${BUSINESS.name}: ${BUSINESS.location}` }
      : { intent: 'location', needsHuman: true, reply: `محتاجين نؤكد لك العنوان. ${BUSINESS.contact || 'سيقوم أحد أعضاء الفريق بمساعدتك.'}` };
  }
  if (has('open', 'hours', 'وقت', 'مواعيد', 'ميعاد', 'بتفتح', 'بتقفل', 'ساعات العمل')) {
    return BUSINESS.hours
      ? { intent: 'hours', needsHuman: false, reply: `مواعيد العمل: ${BUSINESS.hours}` }
      : { intent: 'hours', needsHuman: true, reply: `مواعيد العمل تحتاج تأكيد من الفريق. ${BUSINESS.contact || 'سيقوم أحد أعضاء الفريق بمساعدتك.'}` };
  }
  if (has('price', 'pricing', 'cost', 'كم', 'بكام', 'السعر', 'الأسعار', 'اشتراك')) {
    return BUSINESS.pricing
      ? { intent: 'pricing', needsHuman: false, reply: `معلومات الأسعار: ${BUSINESS.pricing}` }
      : { intent: 'pricing', needsHuman: true, reply: `للحصول على سعر دقيق ومحدّث، ${BUSINESS.contact || 'سيقوم أحد أعضاء الفريق بمساعدتك.'}` };
  }
  if (has('service', 'services', 'offer', 'خدمة', 'خدمات', 'بتقدموا', 'بتعملوا')) {
    return BUSINESS.services
      ? { intent: 'services', needsHuman: false, reply: `الخدمات المتاحة: ${BUSINESS.services}` }
      : { intent: 'services', needsHuman: true, reply: `الفريق يقدر يوضح لك الخدمات المتاحة. ${BUSINESS.contact || 'سيقوم أحد أعضاء الفريق بمساعدتك.'}` };
  }
  if (has('book', 'booking', 'appointment', 'reserve', 'حجز', 'احجز', 'ميعاد')) {
    return BUSINESS.booking
      ? { intent: 'booking', needsHuman: true, reply: `للحجز: ${BUSINESS.booking}` }
      : { intent: 'booking', needsHuman: true, reply: `اكتب الخدمة أو الموعد المناسب لك، وسيكمل معك أحد أعضاء الفريق.` };
  }

  return {
    intent: 'unknown',
    needsHuman: true,
    reply: `مش متأكد من الإجابة على سؤالك، ومش هخمن. ${BUSINESS.contact || 'سيقوم أحد أعضاء الفريق بالرد عليك.'} أو اكتب "موظف" لطلب مساعدة مباشرة.`,
  };
}

return $input.all().flatMap((item) => {
  const root = item.json ?? {};
  const wrapped = root.body ?? root;
  const messages = findMessages(wrapped);
  const message = messages.find((candidate) => getText(candidate));

  // Also accept a simple manual test item: { text: "hello", from: "test-number" }.
  const text = getText(message) || String(root.text ?? '').trim();
  const senderPhone = String(message?.from ?? root.from ?? '');

  if (!text) {
    return [{ json: { senderPhone, messageText: '', intent: 'invalid', needsHuman: true, reply: 'لم أستطع قراءة الرسالة. أعد إرسالها كنص أو اكتب "موظف" للمساعدة.' } }];
  }

  return [{ json: { senderPhone, messageText: text, ...answer(text) } }];
});
