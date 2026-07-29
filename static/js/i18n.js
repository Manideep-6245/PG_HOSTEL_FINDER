/* ─── i18n.js – Multilingual Support ─── */
const TRANSLATIONS = {
  en: {
    'nav.discover': 'Discover', 'nav.home': 'Home', 'nav.search': 'Search PGs',
    'nav.recommended': 'Recommended', 'nav.myAccount': 'My Account',
    'nav.bookings': 'My Bookings', 'nav.ownerPanel': 'Owner Panel',
    'nav.dashboard': 'Dashboard', 'nav.myListings': 'My Listings',
    'nav.requests': 'Booking Requests', 'nav.addListing': 'Add Listing',
    'hero.badge': '🏆 #1 PG Finder in India',
    'hero.title': 'Find Your Perfect PG in India',
    'hero.subtitle': 'Explore thousands of verified PG listings across 50+ cities with safety scores and real reviews.',
    'search.city': 'City (e.g. Bangalore)', 'search.landmark': 'Near College or IT Park',
    'search.gender': 'Gender', 'search.btn': '🔍 Search PGs',
    'filter.title': '⚙️ Advanced Filters', 'filter.minRent': 'Min Rent (₹)',
    'filter.maxRent': 'Max Rent (₹)', 'filter.roomType': 'Room Type',
    'filter.food': 'Food', 'filter.sort': 'Sort By', 'filter.apply': 'Apply Filters',
    'filter.clear': 'Clear All', 'card.enquire': 'View Details', 'card.whatsapp': 'WhatsApp',
    'detail.amenities': 'Amenities', 'detail.map': 'Map', 'detail.reviews': 'Reviews',
    'detail.book': 'Book Now', 'booking.title': 'Request Booking',
    'status.pending': 'Pending', 'status.confirmed': 'Confirmed',
    'status.rejected': 'Rejected', 'status.cancelled': 'Cancelled',
  },
  hi: {
    'nav.discover': 'खोजें', 'nav.home': 'होम', 'nav.search': 'PG खोजें',
    'nav.recommended': 'अनुशंसित', 'nav.myAccount': 'मेरा खाता',
    'nav.bookings': 'मेरी बुकिंग', 'nav.ownerPanel': 'मालिक पैनल',
    'nav.dashboard': 'डैशबोर्ड', 'nav.myListings': 'मेरी लिस्टिंग',
    'nav.requests': 'बुकिंग अनुरोध', 'nav.addListing': 'लिस्टिंग जोड़ें',
    'hero.badge': '🏆 भारत में #1 PG फाइंडर',
    'hero.title': 'भारत में अपना परफेक्ट PG खोजें',
    'hero.subtitle': '50+ शहरों में हजारों सत्यापित PG लिस्टिंग, सुरक्षा स्कोर और असली समीक्षाओं के साथ।',
    'search.city': 'शहर (जैसे बैंगलोर)', 'search.landmark': 'कॉलेज या IT पार्क के पास',
    'search.gender': 'लिंग', 'search.btn': '🔍 PG खोजें',
    'filter.title': '⚙️ विस्तृत फ़िल्टर', 'filter.minRent': 'न्यूनतम किराया (₹)',
    'filter.maxRent': 'अधिकतम किराया (₹)', 'filter.roomType': 'कमरे का प्रकार',
    'filter.food': 'भोजन', 'filter.sort': 'क्रमबद्ध करें', 'filter.apply': 'फ़िल्टर लगाएं',
    'filter.clear': 'सब साफ करें', 'card.enquire': 'विवरण देखें', 'card.whatsapp': 'व्हाट्सएप',
    'detail.amenities': 'सुविधाएँ', 'detail.map': 'नक्शा', 'detail.reviews': 'समीक्षाएँ',
    'detail.book': 'अभी बुक करें', 'booking.title': 'बुकिंग अनुरोध',
    'status.pending': 'लंबित', 'status.confirmed': 'पुष्टि', 'status.rejected': 'अस्वीकृत', 'status.cancelled': 'रद्द',
  },
  ta: {
    'nav.discover': 'கண்டுபிடி', 'nav.home': 'முகப்பு', 'nav.search': 'PG தேடு',
    'nav.recommended': 'பரிந்துரைக்கப்பட்டவை', 'nav.myAccount': 'என் கணக்கு',
    'nav.bookings': 'என் முன்பதிவுகள்', 'nav.ownerPanel': 'உரிமையாளர் பேனல்',
    'nav.dashboard': 'டாஷ்போர்டு', 'nav.myListings': 'என் பட்டியல்கள்',
    'nav.requests': 'முன்பதிவு கோரிக்கைகள்', 'nav.addListing': 'பட்டியல் சேர்',
    'hero.badge': '🏆 இந்தியாவில் #1 PG கண்டுபிடிப்பான்',
    'hero.title': 'இந்தியாவில் உங்கள் சரியான PG ஐ கண்டுபிடியுங்கள்',
    'hero.subtitle': '50+ நகரங்களில் ஆயிரக்கணக்கான சரிபார்க்கப்பட்ட PG பட்டியல்கள்.',
    'search.city': 'நகரம்', 'search.landmark': 'கல்லூரி அல்லது IT பூங்கா அருகில்',
    'search.gender': 'பாலினம்', 'search.btn': '🔍 PG தேடு',
    'filter.title': '⚙️ மேம்பட்ட வடிகட்டிகள்', 'filter.apply': 'வடிகட்டி பயன்படுத்து',
    'filter.clear': 'அனைத்தையும் அழி', 'card.enquire': 'விவரங்கள் காண்க', 'card.whatsapp': 'வாட்ஸ்அப்',
    'detail.amenities': 'வசதிகள்', 'detail.map': 'வரைபடம்', 'detail.reviews': 'மதிப்பீடுகள்',
    'detail.book': 'இப்போதே முன்பதிவு', 'booking.title': 'முன்பதிவு கோரிக்கை',
    'status.pending': 'நிலுவையில்', 'status.confirmed': 'உறுதிப்படுத்தப்பட்டது',
    'status.rejected': 'நிராகரிக்கப்பட்டது', 'status.cancelled': 'ரத்து',
    'filter.minRent': 'குறைந்தபட்ச வாடகை', 'filter.maxRent': 'அதிகபட்ச வாடகை',
    'filter.roomType': 'அறை வகை', 'filter.food': 'உணவு', 'filter.sort': 'வரிசைப்படுத்தவும்',
  },
  te: {
    'nav.discover': 'కనుగొనండి', 'nav.home': 'హోమ్', 'nav.search': 'PG వెతకండి',
    'nav.recommended': 'సిఫార్సు చేయబడినవి', 'nav.myAccount': 'నా ఖాతా',
    'nav.bookings': 'నా బుకింగులు', 'nav.ownerPanel': 'యజమాని ప్యానల్',
    'nav.dashboard': 'డాష్‌బోర్డ్', 'nav.myListings': 'నా జాబితాలు',
    'nav.requests': 'బుకింగ్ అభ్యర్థనలు', 'nav.addListing': 'జాబితా జోడించు',
    'hero.badge': '🏆 భారతదేశంలో #1 PG వెతుకుడు',
    'hero.title': 'భారతదేశంలో మీ పర్ఫెక్ట్ PG కనుగొనండి',
    'hero.subtitle': '50+ నగరాలలో వేలాది ధృవీకరించబడిన PG జాబితాలు.',
    'search.city': 'నగరం', 'search.landmark': 'కళాశాల లేదా IT పార్క్ దగ్గర',
    'search.gender': 'లింగం', 'search.btn': '🔍 PG వెతకండి',
    'filter.title': '⚙️ అధునాతన ఫిల్టర్లు', 'filter.apply': 'ఫిల్టర్లు వర్తింపజేయి',
    'filter.clear': 'అన్నీ క్లియర్ చేయి', 'card.enquire': 'వివరాలు చూడండి', 'card.whatsapp': 'వాట్సాప్',
    'detail.amenities': 'సౌకర్యాలు', 'detail.map': 'మ్యాప్', 'detail.reviews': 'సమీక్షలు',
    'detail.book': 'ఇప్పుడు బుక్ చేయండి', 'booking.title': 'బుకింగ్ అభ్యర్థన',
    'status.pending': 'పెండింగ్', 'status.confirmed': 'నిర్ధారించబడింది',
    'status.rejected': 'తిరస్కరించబడింది', 'status.cancelled': 'రద్దు చేయబడింది',
    'filter.minRent': 'కనిష్ట అద్దె', 'filter.maxRent': 'గరిష్ట అద్దె',
    'filter.roomType': 'గది రకం', 'filter.food': 'ఆహారం', 'filter.sort': 'క్రమబద్ధీకరించు',
  },
  bn: {
    'nav.discover': 'আবিষ্কার', 'nav.home': 'হোম', 'nav.search': 'PG খুঁজুন',
    'nav.recommended': 'প্রস্তাবিত', 'nav.myAccount': 'আমার অ্যাকাউন্ট',
    'nav.bookings': 'আমার বুকিং', 'nav.ownerPanel': 'মালিক প্যানেল',
    'nav.dashboard': 'ড্যাশবোর্ড', 'nav.myListings': 'আমার তালিকা',
    'nav.requests': 'বুকিং অনুরোধ', 'nav.addListing': 'তালিকা যোগ করুন',
    'hero.badge': '🏆 ভারতে #1 PG ফাইন্ডার',
    'hero.title': 'ভারতে আপনার নিখুঁত PG খুঁজুন',
    'hero.subtitle': '৫০+ শহরে হাজার হাজার যাচাইকৃত PG তালিকা।',
    'search.city': 'শহর', 'search.landmark': 'কলেজ বা IT পার্কের কাছে',
    'search.gender': 'লিঙ্গ', 'search.btn': '🔍 PG খুঁজুন',
    'filter.title': '⚙️ উন্নত ফিল্টার', 'filter.apply': 'ফিল্টার প্রয়োগ করুন',
    'filter.clear': 'সব মুছুন', 'card.enquire': 'বিবরণ দেখুন', 'card.whatsapp': 'হোয়াটসঅ্যাপ',
    'detail.amenities': 'সুবিধাসমূহ', 'detail.map': 'মানচিত্র', 'detail.reviews': 'পর্যালোচনা',
    'detail.book': 'এখনই বুক করুন', 'booking.title': 'বুকিং অনুরোধ',
    'status.pending': 'অপেক্ষারত', 'status.confirmed': 'নিশ্চিত',
    'status.rejected': 'প্রত্যাখ্যাত', 'status.cancelled': 'বাতিল',
    'filter.minRent': 'সর্বনিম্ন ভাড়া', 'filter.maxRent': 'সর্বোচ্চ ভাড়া',
    'filter.roomType': 'রুম প্রকার', 'filter.food': 'খাবার', 'filter.sort': 'বাছাই করুন',
  }
};

let currentLanguage = localStorage.getItem('rph_lang') || 'en';

function t(key) {
  return (TRANSLATIONS[currentLanguage] && TRANSLATIONS[currentLanguage][key])
    || (TRANSLATIONS.en[key])
    || key;
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });
}

function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('rph_lang', lang);
  const labels = { en: 'EN', hi: 'HI', ta: 'TA', te: 'TE', bn: 'BN' };
  const el = document.getElementById('current-lang-label');
  if (el) el.textContent = labels[lang] || 'EN';
  document.querySelectorAll('.lang-option').forEach(o => {
    o.classList.toggle('active', o.getAttribute('onclick') && o.getAttribute('onclick').includes(`'${lang}'`));
  });
  closeLangDropdown();
  applyTranslations();
  if (window.currentView) renderView(window.currentView);
}

function toggleLangDropdown() {
  document.getElementById('lang-dropdown').classList.toggle('open');
}

function closeLangDropdown() {
  const d = document.getElementById('lang-dropdown');
  if (d) d.classList.remove('open');
}

document.addEventListener('click', e => {
  if (!e.target.closest('.lang-switcher')) closeLangDropdown();
});
