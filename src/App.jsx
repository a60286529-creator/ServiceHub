import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown, ArrowRight, AudioLines, BadgeCheck, Check, ChevronDown, Clock3,
  Heart, Languages, Menu, Moon, Pause, Play, Search, ShieldCheck, Sparkles, Sun,
  Volume2, X, MapPin, Phone, Mail, Plus, Pencil, Trash2, Store, Users, Wrench,
  MessageCircle, EyeOff
} from 'lucide-react'
import {
  categoryFromRow, initialPasswordRecoveryRedirect, isSupabaseConfigured, supabase, vendorFromRow, vendorToRow,
} from './lib/supabase'
import { distanceBetween, sortByDistance } from './lib/distance'

const categories = [
  ['shoe-restoration', 'Shoe restoration', '👞', 'Sole repair, polishing & care'],
  ['bag-repair', 'Bag repair', '👜', 'Everyday bag repairs'],
  ['luggage-repair', 'Luggage repair', '🧳', 'Suitcase wheels, locks & handles'],
  ['sewing-machine', 'Sewing machine repair', '🪡', 'Home machine servicing'],
  ['furniture-restoration', 'Furniture restoration', '🪑', 'Repair & polishing'],
  ['stitching', 'Stitching & fitting', '🧵', 'Alterations made to fit'],
  ['water-tank', 'Water tank cleaning', '🚿', 'Scheduled tank cleaning'],
  ['ro-service', 'RO servicing', '💧', 'Water purifier servicing'],
  ['chimney', 'Chimney cleaning', '♨️', 'Kitchen chimney care'],
  ['mosquito-net', 'Mosquito net fitting', '🪟', 'Window & door mesh'],
  ['door-lock', 'Door lock specialist', '🔐', 'Locks, fitting & repair'],
  ['window-repair', 'Window repair', '🪟', 'Sliding windows & frames'],
  ['geyser', 'Geyser servicing', '🚿', 'Geyser maintenance'],
  ['inverter', 'Inverter servicing', '🔋', 'Inverter maintenance'],
  ['drain-cleaning', 'Drain cleaning', '🧹', 'Drain clearing service'],
  ['water-motor', 'Water motor repair', '⚙️', 'Motor inspection & repair'],
  ['bathroom-leakage', 'Bathroom leakage', '🛠️', 'Leak detection & repair'],
  ['ac-maintenance', 'AC maintenance', '❄️', 'Seasonal AC servicing'],
  ['key-duplication', 'Key duplication', '🗝️', 'Duplicate keys'],
  ['tailoring', 'Tailoring alterations', '✂️', 'Hems, fitting & adjustments'],
  ['bicycle-repair', 'Bicycle repair', '🚲', 'Puncture & mechanical repair'],
  ['leather-repair', 'Leather repair', '🧰', 'Leather care & repair'],
  ['zipper-replacement', 'Zipper replacement', '🔗', 'Zip & chain replacement'],
  ['ironing', 'Ironing services', '👔', 'Laundry pressing & ironing'],
  ['electrician', 'Electrician', '💡', 'Wiring, switches & fittings'],
  ['plumber', 'Plumber', '🔧', 'Taps, pipes & fittings'],
  ['carpenter', 'Carpenter', '🪚', 'Doors, shelves & woodwork'],
  ['mechanic', 'Mechanic', '🛠️', 'Bike and vehicle repairs'],
]
const appLanguages = [
  ['en', 'English'], ['hi', 'हिन्दी'], ['pa', 'ਪੰਜਾਬੀ'], ['ur', 'اردو'],
  ['gu', 'ગુજરાતી'], ['bn', 'বাংলা'], ['mr', 'मराठी'], ['ta', 'தமிழ்'], ['te', 'తెలుగు'],
]
const speechLocales = {en:'en-IN',hi:'hi-IN',pa:'pa-IN',ur:'ur-IN',gu:'gu-IN',bn:'bn-IN',mr:'mr-IN',ta:'ta-IN',te:'te-IN'}
const demoContactDetails = { phone:'+91 00000 00000', email:'demo@example.test' }
const demoAdminComplaints = [
  {
    id:'demo-complaint-1',
    vendorName:'Demo electrician profile',
    name:'Demo visitor',
    message:'Sample only: a visitor says the example profile hours may be out of date.',
    status:'pending',
    demo:true,
  },
  {
    id:'demo-complaint-2',
    vendorName:'General complaint (no provider selected)',
    name:'Demo visitor',
    message:'Sample only: a visitor could not reach an example service provider.',
    status:'pending',
    demo:true,
  },
]
const demoAdminReports = [
  {
    id:'demo-report-1',
    vendorName:'Demo electrician profile',
    reason:'Sample only: service category may be incorrect.',
    status:'pending',
    demo:true,
  },
  {
    id:'demo-report-2',
    vendorName:'Demo tailor profile',
    reason:'Sample only: example address may need review.',
    status:'pending',
    demo:true,
  },
]
const categoryHi = {
  'shoe-restoration':'जूते की मरम्मत','bag-repair':'बैग की मरम्मत','luggage-repair':'सामान की मरम्मत',
  'sewing-machine':'सिलाई मशीन की मरम्मत','furniture-restoration':'फर्नीचर की मरम्मत',
  stitching:'सिलाई और फिटिंग','water-tank':'पानी की टंकी की सफाई','ro-service':'आरओ सर्विसिंग',
  chimney:'चिमनी की सफाई','mosquito-net':'मच्छरदानी लगवाएं','door-lock':'दरवाज़े के ताले',
  'window-repair':'खिड़की की मरम्मत',geyser:'गीजर सर्विसिंग',inverter:'इन्वर्टर सर्विसिंग',
  'drain-cleaning':'नाली की सफाई','water-motor':'पानी की मोटर की मरम्मत',
  'bathroom-leakage':'बाथरूम लीकेज', 'ac-maintenance':'एसी रखरखाव',
  'key-duplication':'चाबी की डुप्लीकेट','tailoring':'कपड़ों की अल्टरेशन',
  'bicycle-repair':'साइकिल की मरम्मत','leather-repair':'चमड़े की मरम्मत',
  'zipper-replacement':'ज़िप बदलवाएं',ironing:'कपड़ों की प्रेस',
  electrician:'इलेक्ट्रीशियन',plumber:'प्लंबर',carpenter:'बढ़ई',mechanic:'मैकेनिक',
}
const categoryDescriptionsHi = [
  'जूते की सोल मरम्मत, पॉलिश और देखभाल','बैग की सामान्य मरम्मत','सूटकेस के पहिए, ताले और हैंडल',
  'घरेलू सिलाई मशीन की सर्विसिंग','फर्नीचर की मरम्मत और पॉलिश','कपड़ों की सिलाई और फिटिंग',
  'समय-समय पर टंकी की सफाई','पानी के प्यूरिफायर की सर्विसिंग','रसोई की चिमनी की सफाई',
  'खिड़की और दरवाज़े की जाली लगवाएं','ताला लगवाना और मरम्मत','स्लाइडिंग खिड़की और फ्रेम की मरम्मत',
  'गीजर का रखरखाव','इन्वर्टर का रखरखाव','नाली की सफाई','मोटर की जांच और मरम्मत',
  'लीकेज की पहचान और मरम्मत','मौसमी एसी सर्विसिंग','डुप्लीकेट चाबियां','कपड़ों की हेमिंग और फिटिंग',
  'पंक्चर और मैकेनिकल मरम्मत','चमड़े की देखभाल और मरम्मत','ज़िप बदलना','कपड़ों की प्रेस',
  'वायरिंग, स्विच और फिटिंग','नल, पाइप और फिटिंग','दरवाज़े, शेल्फ और लकड़ी का काम','बाइक और वाहन की मरम्मत',
]

const words = {
  en: {
    tagline:'Connecting People with Local Services.', location:'Gurgaon, Haryana',
    find:'Browse services', register:'Register as a vendor', how:'How it works',
    story:'Our story', why:'Why ServiceHub', reviews:'Customer reviews',
    faq:'Q&A', founders:'Meet the people behind ServiceHub',
    heroText:'Connecting People with Local Services. Find trusted cobblers, tailors, electricians, plumbers and many more local service providers around you in Gurgaon. See their address, timings and contact in one place.',
    searchPlaceholder:'What do you need help with?', search:'Search', categories:'Explore services',
    categoriesText:'Small fixes, home care and everyday essentials—all in one place.',
    vendors:'Local services around Gurgaon', vendorsText:'Browse local services or register to add your service.',
    allCategories:'All services', allResults:'results',
    demo:'Example profile', approx:'Approx. from central Gurgaon', demoDisclaimer:'Example profiles are illustrative, not real providers. Distances are approximate. Demo contact details and sample feedback are clearly labeled and are not real.',
    address:'Address',
    hours:'Working hours', available:'Available today', unavailable:'Not available today',
    contact:'Contact vendor', hidden:'Contact details hidden until the vendor gives permission.',
    favourite:'Save', saved:'Saved', details:'View details', noResults:'No matches yet',
    noResultsText:'Try another service or clear your search.',
    whyTitle:'Local discovery, made more human.', whyText:'Independent service providers are part of what makes a neighbourhood work. We make them easier to find, with clear details and no hidden fees.',
    howTitle:'A simpler way to get things done', step1:'Tell us what you need', step1Text:'Search by service or browse the categories.', step2:'Choose a local provider', step2Text:'Compare service details, area and availability.', step3:'Connect with confidence', step3Text:'Contact is shown only when the vendor has opted in.',
    storyTitle:'A neighbourhood-first idea', storyText:'ServiceHub is being built to help people discover the skilled, independent service providers around them—especially the ones who may not have an online presence. We are starting in Gurgaon, Haryana, and growing carefully with consent, clear information and community feedback.',
    mission:'Our mission', missionText:'To make discovering local service providers easier and more accessible.',
    vision:'Our vision', visionText:'A trusted place to discover and connect with service providers in your local area.',
    reviewsTitle:'Customer feedback on local services', reviewsText:'Read feedback here or write a review below. Demo examples are labeled; real submissions appear after approval.',
    reviewPlaceholder:'Share your experience after a service…', submitReview:'Submit review',
    noReviews:'No customer reviews yet. Be the first to share genuine feedback.',
    foundersTitle:'MEET THE FOUNDERS', foundersSub:'Two minds, one vision, one mission.',
    faqTitle:'Questions, answered', faq1:'Are the vendors shown here real?', faq1a:'Some initial profiles are illustrative examples, not real provider registrations. New providers can register, and a listing is only marked reviewed after a team check.',
    faq2:'Can I see a vendor’s phone number?', faq2a:'Only when a provider opts in. Demo profiles show clearly marked, non-routable placeholders instead of real contact details.',
    faq3:'How can I find a service near me?', faq3a:'Allow GPS to put providers with a service location nearest to you first. Other listings remain visible.',
    faq4:'Is vendor registration free?', faq4a:'Yes. Basic registration is free. Any future optional featured visibility will be clearly labelled.',
    faq5:'How are reviews and verification handled?', faq5a:'Customer feedback is reviewed before appearing. Demo examples are clearly labeled and are not real reviews. A listing is never marked verified unless a team member has checked its information.',
    faq6:'Which languages can I use?', faq6a:'Choose from English, Hindi, Punjabi, Urdu, Gujarati, Bengali, Marathi, Tamil or Telugu.',
    faq7:'What happens after I submit a vendor registration?', faq7a:'Your details stay pending while the team reviews your submission. A listing is published only after approval and your publishing consent.',
    faq8:'Can I book or pay through ServiceHub?', faq8a:'ServiceHub helps you discover and contact providers. Arrange bookings and payments directly with the provider.',
    faq9:'How do I report incorrect listing information?', faq9a:'Open the provider profile and select “Report listing”. The team will review the report and update the listing if needed.',
    faq10:'Is a provider’s availability guaranteed?', faq10a:'Availability can change. Confirm timing and service details directly with the provider before arranging a visit.',
    free:'Free basic registration', freeText:'Get your local service listed at no charge. Future local advertising and business collaborations may support the platform.',
    footer:'Connecting People with Local Services.', about:'About us', services:'Our services', contactUs:'Contact us',
    privacy:'Privacy Policy', terms:'Terms and Conditions', copyright:'© 2026 ServiceHub. All Rights Reserved.',
    light:'Light mode', dark:'Dark mode', listen:'Listen', pause:'Pause', resume:'Resume', stop:'Stop reading',
    language:'Language', english:'English', hindi:'हिन्दी', vendorForm:'Vendor registration',
    vendorName:'Your name / business name', category:'Service category', locality:'Locality in Gurgaon',
    fullAddress:'Address / service area', description:'Describe your services', workingHours:'Working hours',
    phoneNumber:'Phone number', phoneRequired:'Enter a phone number to register.',
    showContact:'I give permission to show my phone number on my profile.',
    profilePhoto:'Profile photo (optional, max 400 KB)', availableToggle:'Available to take requests',
    consent:'I confirm this information is accurate and consent to publishing this vendor profile.',
    submitVendor:'Submit registration', registered:'Registration submitted for admin review.',
    registerIntro:'Add a local service listing. Registration is free. New submissions remain private until an admin approves them.',
    admin:'Admin', adminTitle:'Listing management', adminText:'Manage shared listings, applications, service categories and customer reports.',
    backendSetup:'Shared services are not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the deployment settings, then redeploy.',
    adminLogin:'Admin sign in', email:'Email', password:'Password', signIn:'Sign in', signOut:'Sign out',
    passwordResetTitle:'Set a new password', passwordResetInstructions:'Choose a new password for your ServiceHub admin account.',
    newPassword:'New password', confirmNewPassword:'Confirm new password', passwordMismatch:'The passwords do not match.',
    passwordResetSubmit:'Save new password', passwordResetFailed:'Could not update the password. Please try again.',
    passwordResetSessionMissing:'This recovery link is not active in this browser. Request a fresh link and open it in the same browser.',
    passwordResetSuccess:'Password updated. You can now use it to sign in.',
    forgotPassword:'Forgot password? Send recovery email',
    recoveryEmailSent:'Recovery email sent. Open the newest message in this same browser.',
    recoveryEmailFailed:'Could not send the recovery email. Please try again later.',
    recoveryEmailRequired:'Enter your admin email address first.',
    authLoading:'Checking your admin session…', adminOnly:'Admin access is required for this dashboard.',
    pendingApplications:'Pending review', pendingLabel:'Pending review', refresh:'Refresh listings',
    setupRequired:'Connect the shared database before submitting a vendor application.',
    addVendor:'Add vendor', edit:'Edit', delete:'Delete', verify:'Mark reviewed', reviewed:'Reviewed', featured:'Featured', markFeatured:'Feature listing',
    vendorCount:'Listings', noneAdded:'No genuine registrations on this device yet.',
    profile:'Vendor profile', close:'Close', report:'Report listing', reportSent:'Report noted for review.',
    reviewName:'Your name', starLabel:'Select a rating', call:'Call', demoContactNotice:'Demo-only placeholders — not real. Do not call or email.',
    selectVendor:'Select a vendor', feedbackPrompt:'Choose a listing to review',
    noRegisteredForReview:'Customer feedback can be submitted after a genuine vendor has registered.',
    contactSoon:'Contact details coming soon', socialSoon:'Social profiles coming soon',
    privacyText:'Vendor listings, feedback and complaints are stored in ServiceHub’s shared database. Complaints are visible only to authorized admins; approved feedback is public, including an optional name. Favourites, theme and language stay in this browser.',
    termsText:'Example profiles and their labeled feedback are illustrative, not real provider experiences. Confirm a provider’s details before arranging a service.',
    reports:'Customer reports', feedbackManagement:'Customer review management', noReports:'No customer reports have been filed.',
    removeReview:'Remove review',
  },
  hi: {
    tagline:'स्थानीय सेवाओं से लोगों को जोड़ना।', location:'गुरुग्राम, हरियाणा',
    find:'सेवाएं देखें', register:'सेवा प्रदाता के रूप में जुड़ें', how:'कैसे काम करता है',
    story:'हमारी कहानी', why:'ServiceHub क्यों', reviews:'ग्राहक समीक्षाएं',
    faq:'सवाल-जवाब', founders:'ServiceHub के पीछे के लोग',
    heroText:'स्थानीय सेवाओं से लोगों को जोड़ना। गुरुग्राम में भरोसेमंद मोची, दर्ज़ी, इलेक्ट्रीशियन, प्लंबर और कई अन्य स्थानीय सेवा प्रदाताओं को खोजें। उनका पता, समय और संपर्क जानकारी एक ही जगह देखें।',
    searchPlaceholder:'आपको किस सेवा की ज़रूरत है?', search:'खोजें', categories:'सेवाएं देखें',
    categoriesText:'छोटी मरम्मत से लेकर घर की देखभाल तक—सब एक जगह।',
    vendors:'गुरुग्राम के स्थानीय सेवा प्रदाता', vendorsText:'स्थानीय सेवाएं देखें या अपनी सेवा जोड़ने के लिए पंजीकरण करें।',
    allCategories:'सभी सेवाएं', allResults:'परिणाम',
    demo:'उदाहरण प्रोफ़ाइल', approx:'मध्य गुरुग्राम से अनुमानित', address:'पता',
    hours:'काम का समय', available:'आज उपलब्ध', unavailable:'आज उपलब्ध नहीं',
    contact:'सेवा प्रदाता से संपर्क', hidden:'संपर्क विवरण तभी दिखेगा जब सेवा प्रदाता अनुमति देगा।',
    favourite:'पसंदीदा', saved:'सहेजा गया', details:'विवरण देखें', noResults:'कोई परिणाम नहीं मिला',
    noResultsText:'दूसरी सेवा खोजें या फ़िल्टर हटाएं।',
    whyTitle:'स्थानीय सेवाएं, अब और करीब।', whyText:'स्वतंत्र सेवा प्रदाता हमारे पड़ोस को बेहतर बनाते हैं। हम उन्हें स्पष्ट जानकारी और बिना छिपे शुल्क के आसानी से खोजने में मदद करते हैं।',
    howTitle:'काम पूरा करने का आसान तरीका', step1:'अपनी ज़रूरत बताएं', step1Text:'सेवा खोजें या श्रेणियां देखें।', step2:'स्थानीय सेवा चुनें', step2Text:'सेवा, इलाका और उपलब्धता देखें।', step3:'विश्वास से संपर्क करें', step3Text:'संपर्क केवल सेवा प्रदाता की अनुमति से दिखेगा।',
    storyTitle:'पड़ोस से शुरू हुई सोच', storyText:'ServiceHub लोगों को आसपास के कुशल स्वतंत्र सेवा प्रदाताओं को खोजने में मदद करने के लिए बनाया जा रहा है—खासकर उन लोगों को जिनकी ऑनलाइन मौजूदगी नहीं है। शुरुआत गुरुग्राम, हरियाणा से है। हम सहमति, स्पष्ट जानकारी और समुदाय की प्रतिक्रिया के साथ आगे बढ़ेंगे।',
    mission:'हमारा मिशन', missionText:'स्थानीय सेवा प्रदाताओं को खोजना आसान और सुलभ बनाना।',
    vision:'हमारी सोच', visionText:'स्थानीय सेवा प्रदाताओं को खोजने और उनसे जुड़ने का एक भरोसेमंद मंच।',
    reviewsTitle:'स्थानीय सेवाओं पर ग्राहक प्रतिक्रिया', reviewsText:'यहां प्रतिक्रिया पढ़ें या नीचे अपनी समीक्षा लिखें। डेमो उदाहरण चिह्नित हैं; असली प्रतिक्रिया मंज़ूरी के बाद दिखेगी।',
    reviewPlaceholder:'सेवा लेने के बाद अपना अनुभव साझा करें…', submitReview:'समीक्षा भेजें',
    noReviews:'अभी कोई ग्राहक समीक्षा नहीं है। पहली सच्ची प्रतिक्रिया आप दें।',
    foundersTitle:'हमारे संस्थापक', foundersSub:'दो विचार, एक सपना, एक मिशन।',
    faqTitle:'आपके सवाल, हमारे जवाब', faq1:'क्या यहां दिखने वाले सेवा प्रदाता असली हैं?', faq1a:'शुरुआत में कुछ प्रोफ़ाइल केवल उदाहरण के लिए हैं, वास्तविक पंजीकरण नहीं। नए सेवा प्रदाता पंजीकरण कर सकते हैं; टीम की जांच के बाद ही किसी लिस्टिंग को समीक्षित कहा जाएगा।',
    faq2:'क्या मुझे सेवा प्रदाता का फोन नंबर दिखेगा?', faq2a:'केवल सेवा प्रदाता की स्पष्ट अनुमति से। डेमो प्रोफ़ाइल में असली जानकारी की जगह साफ़ तौर पर चिह्नित, गैर-कार्यशील प्लेसहोल्डर दिखते हैं।',
    faq3:'अपने पास की सेवा कैसे खोजें?', faq3a:'GPS की अनुमति दें; जिन सेवा प्रदाताओं ने अपना सेवा-स्थान साझा किया है, वे दूरी के अनुसार पहले दिखेंगे। बाकी लिस्टिंग भी रहेंगी।',
    faq4:'क्या पंजीकरण मुफ़्त है?', faq4a:'हां। सामान्य पंजीकरण मुफ़्त है। भविष्य में वैकल्पिक फीचर लिस्टिंग को स्पष्ट रूप से बताया जाएगा।',
    faq5:'समीक्षा और सत्यापन कैसे होते हैं?', faq5a:'ग्राहक प्रतिक्रिया दिखने से पहले उसकी समीक्षा होती है। डेमो उदाहरण साफ़ तौर पर चिह्नित हैं और असली समीक्षा नहीं हैं। टीम की जांच के बिना लिस्टिंग सत्यापित नहीं कही जाती।',
    faq6:'कौन सी भाषाएं उपलब्ध हैं?', faq6a:'अंग्रेज़ी, हिंदी, पंजाबी, उर्दू, गुजराती, बंगाली, मराठी, तमिल या तेलुगु चुनें।',
    faq7:'सेवा प्रदाता का पंजीकरण भेजने के बाद क्या होता है?', faq7a:'टीम आपकी जानकारी की समीक्षा करती है। स्वीकृति और आपकी सहमति के बाद ही प्रोफ़ाइल प्रकाशित होती है।',
    faq8:'क्या ServiceHub पर बुकिंग या भुगतान कर सकते हैं?', faq8a:'ServiceHub सेवा प्रदाताओं को खोजने और उनसे संपर्क करने में मदद करता है। बुकिंग और भुगतान सीधे प्रदाता से करें।',
    faq9:'गलत जानकारी वाली लिस्टिंग की रिपोर्ट कैसे करें?', faq9a:'प्रदाता की प्रोफ़ाइल खोलकर “लिस्टिंग रिपोर्ट करें” चुनें। टीम रिपोर्ट की समीक्षा करेगी और ज़रूरत पड़ने पर जानकारी सुधारेगी।',
    faq10:'क्या प्रदाता की उपलब्धता की गारंटी है?', faq10a:'उपलब्धता बदल सकती है। मिलने की योजना बनाने से पहले समय और सेवा की जानकारी प्रदाता से सीधे पक्की करें।',
    free:'मुफ़्त सामान्य पंजीकरण', freeText:'अपनी स्थानीय सेवा मुफ़्त में सूचीबद्ध करें। भविष्य में स्थानीय विज्ञापन और व्यावसायिक सहयोग से प्लेटफ़ॉर्म को समर्थन मिल सकता है।',
    footer:'स्थानीय सेवाओं से लोगों को जोड़ना।', about:'हमारे बारे में', services:'हमारी सेवाएं', contactUs:'संपर्क करें',
    demoDisclaimer:'केवल उदाहरण—वास्तविक सेवा प्रदाता नहीं। दूरी अनुमानित है। डेमो संपर्क और प्रतिक्रिया स्पष्ट रूप से चिह्नित हैं और असली नहीं हैं।',
    privacy:'गोपनीयता नीति', terms:'नियम और शर्तें', copyright:'© 2026 ServiceHub. सर्वाधिकार सुरक्षित।',
    light:'लाइट मोड', dark:'डार्क मोड', listen:'सुनें', pause:'रोकें', resume:'जारी रखें', stop:'पढ़ना रोकें',
    language:'भाषा', english:'English', hindi:'हिन्दी', vendorForm:'सेवा प्रदाता पंजीकरण',
    vendorName:'आपका नाम / व्यवसाय का नाम', category:'सेवा श्रेणी', locality:'गुरुग्राम का इलाका',
    fullAddress:'पता / सेवा क्षेत्र', description:'अपनी सेवाओं का विवरण दें', workingHours:'काम का समय',
    phoneNumber:'फोन नंबर', phoneRequired:'पंजीकरण के लिए फोन नंबर दर्ज करें।',
    showContact:'मैं अपनी प्रोफ़ाइल पर फोन नंबर दिखाने की अनुमति देता/देती हूं।',
    profilePhoto:'प्रोफ़ाइल फोटो (वैकल्पिक, अधिकतम 400 KB)', availableToggle:'नए अनुरोध लेने के लिए उपलब्ध',
    consent:'मैं पुष्टि करता/करती हूं कि जानकारी सही है और प्रोफ़ाइल प्रकाशित करने की सहमति देता/देती हूं।',
    submitVendor:'पंजीकरण भेजें', registered:'इस डिवाइस पर पंजीकरण सहेजा गया।',
    registerIntro:'स्थानीय सेवा की लिस्टिंग जोड़ें। पंजीकरण मुफ़्त है। एडमिन की मंज़ूरी तक नई जानकारी निजी रहती है।',
    admin:'एडमिन', adminTitle:'लिस्टिंग प्रबंधन', adminText:'साझा लिस्टिंग, आवेदन, सेवा श्रेणियां और ग्राहक रिपोर्ट प्रबंधित करें।',
    passwordResetTitle:'नया पासवर्ड बनाएं', passwordResetInstructions:'अपने ServiceHub एडमिन खाते के लिए नया पासवर्ड चुनें।',
    newPassword:'नया पासवर्ड', confirmNewPassword:'नया पासवर्ड फिर से लिखें', passwordMismatch:'दोनों पासवर्ड मेल नहीं खाते।',
    passwordResetSubmit:'नया पासवर्ड सेव करें', passwordResetFailed:'पासवर्ड अपडेट नहीं हुआ। फिर कोशिश करें।',
    passwordResetSuccess:'पासवर्ड अपडेट हो गया। अब इससे साइन इन कर सकते हैं।',
    forgotPassword:'पासवर्ड भूल गए? रिकवरी ईमेल भेजें',
    recoveryEmailSent:'रिकवरी ईमेल भेज दी गई। नया संदेश इसी ब्राउज़र में खोलें।',
    recoveryEmailFailed:'रिकवरी ईमेल नहीं भेजी जा सकी। बाद में फिर कोशिश करें।',
    recoveryEmailRequired:'पहले अपना एडमिन ईमेल दर्ज करें।',
    addVendor:'सेवा जोड़ें', edit:'बदलें', delete:'हटाएं', verify:'समीक्षित करें', reviewed:'समीक्षित',     featured:'विशेष',
    vendorCount:'लिस्टिंग', noneAdded:'इस डिवाइस पर अभी कोई वास्तविक पंजीकरण नहीं है।',
    profile:'सेवा प्रदाता प्रोफ़ाइल', close:'बंद करें', report:'गलत जानकारी रिपोर्ट करें', reportSent:'रिपोर्ट समीक्षा के लिए दर्ज हुई।',
    reviewName:'आपका नाम', starLabel:'रेटिंग चुनें', call:'कॉल करें', demoContactNotice:'केवल डेमो प्लेसहोल्डर—असली नहीं। कॉल या ईमेल न करें।',
    selectVendor:'सेवा प्रदाता चुनें', feedbackPrompt:'समीक्षा के लिए लिस्टिंग चुनें',
    noRegisteredForReview:'वास्तविक सेवा प्रदाता के पंजीकरण के बाद ग्राहक प्रतिक्रिया भेजी जा सकेगी।',
    contactSoon:'संपर्क विवरण जल्द उपलब्ध होंगे', socialSoon:'सोशल प्रोफ़ाइल जल्द उपलब्ध होंगी',
    privacyText:'सेवा प्रदाता की लिस्टिंग, प्रतिक्रिया और शिकायतें ServiceHub के साझा डेटाबेस में रखी जाती हैं। शिकायतें केवल अधिकृत एडमिन देख सकते हैं; मंज़ूर प्रतिक्रिया और वैकल्पिक नाम सार्वजनिक होते हैं। पसंदीदा, थीम और भाषा इसी ब्राउज़र में रहती हैं।',
    termsText:'उदाहरण प्रोफ़ाइल और उन पर दी गई चिह्नित प्रतिक्रिया केवल नमूने हैं, असली अनुभव नहीं। सेवा तय करने से पहले प्रदाता की जानकारी पक्की करें।',
    reports:'ग्राहक रिपोर्ट', feedbackManagement:'ग्राहक समीक्षाओं का प्रबंधन', noReports:'अभी कोई ग्राहक रिपोर्ट नहीं है।',
    removeReview:'समीक्षा हटाएं', markFeatured:'विशेष लिस्टिंग',
  },
}

const additionalWords = {
  pa: {
    tagline:'ਲੋਕਾਂ ਨੂੰ ਸਥਾਨਕ ਸੇਵਾਵਾਂ ਨਾਲ ਜੋੜਨਾ।', location:'ਗੁਰੂਗ੍ਰਾਮ, ਹਰਿਆਣਾ',
    find:'ਸੇਵਾਵਾਂ ਵੇਖੋ', register:'ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਵਜੋਂ ਰਜਿਸਟਰ ਕਰੋ', how:'ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ',
    story:'ਸਾਡੀ ਕਹਾਣੀ', why:'ServiceHub ਕਿਉਂ', reviews:'ਗਾਹਕਾਂ ਦੀਆਂ ਸਮੀਖਿਆਵਾਂ', faq:'ਸਵਾਲ-ਜਵਾਬ',
    heroText:'ਲੋਕਾਂ ਨੂੰ ਸਥਾਨਕ ਸੇਵਾਵਾਂ ਨਾਲ ਜੋੜਨਾ। ਗੁਰੂਗ੍ਰਾਮ ਵਿੱਚ ਭਰੋਸੇਯੋਗ ਮੋਚੀ, ਦਰਜ਼ੀ, ਇਲੈਕਟ੍ਰੀਸ਼ੀਅਨ, ਪਲੰਬਰ ਅਤੇ ਹੋਰ ਸਥਾਨਕ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਲੱਭੋ। ਉਨ੍ਹਾਂ ਦਾ ਪਤਾ, ਸਮਾਂ ਅਤੇ ਸੰਪਰਕ ਜਾਣਕਾਰੀ ਇੱਕ ਥਾਂ ਵੇਖੋ।',
    searchPlaceholder:'ਤੁਹਾਨੂੰ ਕਿਹੜੀ ਸੇਵਾ ਚਾਹੀਦੀ ਹੈ?', categories:'ਸੇਵਾਵਾਂ ਵੇਖੋ',
    categoriesText:'ਛੋਟੀ ਮੁਰੰਮਤ ਤੋਂ ਘਰ ਦੀ ਦੇਖਭਾਲ ਤੱਕ—ਸਭ ਕੁਝ ਇੱਕ ਥਾਂ।',
    vendors:'ਗੁਰੂਗ੍ਰਾਮ ਦੀਆਂ ਸਥਾਨਕ ਸੇਵਾਵਾਂ', vendorsText:'ਸਥਾਨਕ ਸੇਵਾਵਾਂ ਵੇਖੋ ਜਾਂ ਆਪਣੀ ਸੇਵਾ ਜੋੜੋ।',
    allCategories:'ਸਾਰੀਆਂ ਸੇਵਾਵਾਂ', hours:'ਕੰਮ ਦੇ ਘੰਟੇ',
    available:'ਅੱਜ ਉਪਲਬਧ', unavailable:'ਅੱਜ ਉਪਲਬਧ ਨਹੀਂ', details:'ਵੇਰਵੇ ਵੇਖੋ',
    whyTitle:'ਸਥਾਨਕ ਸੇਵਾਵਾਂ, ਹੁਣ ਹੋਰ ਨੇੜੇ।', howTitle:'ਕੰਮ ਪੂਰਾ ਕਰਨ ਦਾ ਸੌਖਾ ਤਰੀਕਾ',
    storyTitle:'ਮੁਹੱਲੇ ਤੋਂ ਸ਼ੁਰੂ ਹੋਈ ਸੋਚ', mission:'ਸਾਡਾ ਮਿਸ਼ਨ', vision:'ਸਾਡਾ ਵਿਜ਼ਨ',
    reviewsTitle:'ਸਥਾਨਕ ਸੇਵਾਵਾਂ ਬਾਰੇ ਗਾਹਕਾਂ ਦੀ ਰਾਇ', reviewPlaceholder:'ਸੇਵਾ ਤੋਂ ਬਾਅਦ ਆਪਣਾ ਤਜਰਬਾ ਸਾਂਝਾ ਕਰੋ…',
    submitReview:'ਸਮੀਖਿਆ ਭੇਜੋ', noReviews:'ਹਾਲੇ ਕੋਈ ਗਾਹਕ ਸਮੀਖਿਆ ਨਹੀਂ।',
    foundersTitle:'ਸੰਸਥਾਪਕਾਂ ਨੂੰ ਮਿਲੋ', foundersSub:'ਦੋ ਸੋਚਾਂ, ਇੱਕ ਨਜ਼ਰੀਆ, ਇੱਕ ਮਿਸ਼ਨ।',
    free:'ਮੁਫ਼ਤ ਮੁੱਢਲੀ ਰਜਿਸਟ੍ਰੇਸ਼ਨ', about:'ਸਾਡੇ ਬਾਰੇ', services:'ਸਾਡੀਆਂ ਸੇਵਾਵਾਂ',
    light:'ਲਾਈਟ ਮੋਡ', dark:'ਡਾਰਕ ਮੋਡ', listen:'ਸੁਣੋ', pause:'ਰੋਕੋ', resume:'ਜਾਰੀ ਰੱਖੋ', stop:'ਪੜ੍ਹਨਾ ਰੋਕੋ',
    language:'ਭਾਸ਼ਾ', vendorForm:'ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਰਜਿਸਟ੍ਰੇਸ਼ਨ', vendorName:'ਤੁਹਾਡਾ ਨਾਮ / ਕਾਰੋਬਾਰ ਦਾ ਨਾਮ',
    category:'ਸੇਵਾ ਸ਼੍ਰੇਣੀ', locality:'ਗੁਰੂਗ੍ਰਾਮ ਦਾ ਇਲਾਕਾ', fullAddress:'ਪਤਾ / ਸੇਵਾ ਖੇਤਰ',
    description:'ਆਪਣੀਆਂ ਸੇਵਾਵਾਂ ਬਾਰੇ ਦੱਸੋ', workingHours:'ਕੰਮ ਦੇ ਘੰਟੇ', phoneNumber:'ਫ਼ੋਨ ਨੰਬਰ',
    phoneRequired:'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਲਈ ਫ਼ੋਨ ਨੰਬਰ ਦਰਜ ਕਰੋ।',
    consent:'ਮੈਂ ਜਾਣਕਾਰੀ ਦੀ ਪੁਸ਼ਟੀ ਕਰਦਾ/ਕਰਦੀ ਹਾਂ ਅਤੇ ਪ੍ਰੋਫ਼ਾਈਲ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰਨ ਦੀ ਸਹਿਮਤੀ ਦਿੰਦਾ/ਦਿੰਦੀ ਹਾਂ।',
    submitVendor:'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਭੇਜੋ', close:'ਬੰਦ ਕਰੋ', report:'ਗਲਤ ਲਿਸਟਿੰਗ ਦੀ ਰਿਪੋਰਟ ਕਰੋ', call:'ਕਾਲ ਕਰੋ',
  },
  ur: {
    tagline:'لوگوں کو مقامی خدمات سے جوڑنا۔', location:'گڑگاؤں، ہریانہ',
    find:'خدمات دیکھیں', register:'سروس فراہم کنندہ کے طور پر رجسٹر کریں', how:'یہ کیسے کام کرتا ہے',
    story:'ہماری کہانی', why:'ServiceHub کیوں', reviews:'گاہکوں کے جائزے', faq:'سوال و جواب',
    heroText:'لوگوں کو مقامی خدمات سے جوڑنا۔ گڑگاؤں میں قابلِ اعتماد موچی، درزی، الیکٹریشن، پلمبر اور بہت سے دوسرے مقامی خدمت فراہم کنندگان تلاش کریں۔ ان کا پتہ، اوقات اور رابطے کی معلومات ایک جگہ دیکھیں۔',
    searchPlaceholder:'آپ کو کس سروس کی ضرورت ہے؟', categories:'سروسز دیکھیں',
    categoriesText:'چھوٹی مرمت سے گھر کی دیکھ بھال تک—سب ایک جگہ۔',
    vendors:'گڑگاؤں کی مقامی خدمات', vendorsText:'مقامی خدمات دیکھیں یا اپنی سروس شامل کریں۔',
    allCategories:'تمام خدمات', hours:'کام کے اوقات',
    available:'آج دستیاب', unavailable:'آج دستیاب نہیں', details:'تفصیلات دیکھیں',
    whyTitle:'مقامی خدمات، اب اور قریب۔', howTitle:'کام مکمل کرنے کا آسان طریقہ',
    storyTitle:'محلے سے شروع ہونے والا خیال', mission:'ہمارا مشن', vision:'ہمارا وژن',
    reviewsTitle:'مقامی خدمات پر گاہکوں کی رائے', reviewPlaceholder:'سروس کے بعد اپنا تجربہ شیئر کریں…',
    submitReview:'جائزہ جمع کریں', noReviews:'ابھی تک کوئی گاہک کا جائزہ نہیں۔',
    foundersTitle:'بانیوں سے ملیں', foundersSub:'دو سوچیں، ایک وژن، ایک مشن۔',
    free:'بنیادی رجسٹریشن مفت', about:'ہمارے بارے میں', services:'ہماری خدمات',
    light:'لائٹ موڈ', dark:'ڈارک موڈ', listen:'سنیں', pause:'روکیں', resume:'جاری رکھیں', stop:'پڑھنا روکیں',
    language:'زبان', vendorForm:'سروس فراہم کنندہ کی رجسٹریشن', vendorName:'آپ کا نام / کاروبار کا نام',
    category:'سروس کی قسم', locality:'گڑگاؤں کا علاقہ', fullAddress:'پتہ / سروس کا علاقہ',
    description:'اپنی خدمات کی تفصیل', workingHours:'کام کے اوقات', phoneNumber:'فون نمبر',
    phoneRequired:'رجسٹریشن کے لیے فون نمبر درج کریں۔',
    consent:'میں معلومات کی درستگی کی تصدیق کرتا/کرتی ہوں اور پروفائل شائع کرنے کی اجازت دیتا/دیتی ہوں۔',
    submitVendor:'رجسٹریشن جمع کریں', close:'بند کریں', report:'غلط فہرست کی اطلاع دیں', call:'کال کریں',
  },
  gu: {
    tagline:'લોકોને સ્થાનિક સેવાઓ સાથે જોડીએ.', location:'ગુરુગ્રામ, હરિયાણા',
    find:'સેવાઓ જુઓ', register:'સેવા પ્રદાતા તરીકે નોંધણી કરો', how:'આ કેવી રીતે કામ કરે છે',
    story:'અમારી કહાની', why:'અપના વેન્ડર શા માટે', reviews:'ગ્રાહક સમીક્ષાઓ', faq:'વારંવાર પૂછાતા પ્રશ્નો',
    heroText:'લોકોને સ્થાનિક સેવાઓ સાથે જોડીએ. ગુરુગ્રામમાં વિશ્વસનીય મોચી, દરજી, ઇલેક્ટ્રિશિયન, પ્લમ્બર અને અન્ય સ્થાનિક સેવા પ્રદાતાઓ શોધો. તેમનું સરનામું, સમય અને સંપર્કની માહિતી એક જ જગ્યાએ જુઓ.',
    searchPlaceholder:'તમને કઈ સેવાની જરૂર છે?', categories:'સેવાઓ જુઓ',
    categoriesText:'નાના સમારકામથી ઘરની સંભાળ સુધી—બધું એક જ જગ્યાએ.',
    vendors:'ગુરુગ્રામની સ્થાનિક સેવાઓ', vendorsText:'સ્થાનિક સેવાઓ જુઓ અથવા તમારી સેવા ઉમેરો.',
    allCategories:'બધી સેવાઓ', hours:'કામના કલાકો',
    available:'આજે ઉપલબ્ધ', unavailable:'આજે ઉપલબ્ધ નથી', details:'વિગતો જુઓ',
    whyTitle:'સ્થાનિક સેવાઓ હવે વધુ નજીક.', howTitle:'કામ પૂરું કરવાની સરળ રીત',
    storyTitle:'પડોશથી શરૂ થયેલો વિચાર', mission:'અમારું ધ્યેય', vision:'અમારું વિઝન',
    reviewsTitle:'સ્થાનિક સેવાઓ પર ગ્રાહક પ્રતિસાદ', reviewPlaceholder:'સેવા પછી તમારો અનુભવ શેર કરો…',
    submitReview:'સમીક્ષા મોકલો', noReviews:'હજી સુધી કોઈ ગ્રાહક સમીક્ષા નથી.',
    foundersTitle:'સ્થાપકોને મળો', foundersSub:'બે વિચાર, એક વિઝન, એક ધ્યેય.',
    free:'મૂળભૂત નોંધણી મફત', about:'અમારા વિશે', services:'અમારી સેવાઓ',
    light:'લાઇટ મોડ', dark:'ડાર્ક મોડ', listen:'સાંભળો', pause:'થોભો', resume:'ચાલુ રાખો', stop:'વાંચવાનું બંધ કરો',
    language:'ભાષા', vendorForm:'સેવા પ્રદાતાની નોંધણી', vendorName:'તમારું નામ / વ્યવસાયનું નામ',
    category:'સેવાની શ્રેણી', locality:'ગુરુગ્રામનો વિસ્તાર', fullAddress:'સરનામું / સેવા વિસ્તાર',
    description:'તમારી સેવાઓનું વર્ણન કરો', workingHours:'કામના કલાકો', phoneNumber:'ફોન નંબર',
    phoneRequired:'નોંધણી માટે ફોન નંબર દાખલ કરો.',
    consent:'હું માહિતી સાચી હોવાની પુષ્ટિ કરું છું અને પ્રોફાઇલ પ્રકાશિત કરવાની સંમતિ આપું છું.',
    submitVendor:'નોંધણી મોકલો', close:'બંધ કરો', report:'ખોટી યાદીની જાણ કરો', call:'કૉલ કરો',
  },
  bn: {
    tagline:'মানুষকে স্থানীয় পরিষেবার সঙ্গে যুক্ত করা।', location:'গুরগাঁও, হরিয়ানা',
    find:'পরিষেবাগুলি দেখুন', register:'পরিষেবা প্রদানকারী হিসেবে নিবন্ধন করুন', how:'এটি কীভাবে কাজ করে',
    story:'আমাদের গল্প', why:'কেন আপনা ভেন্ডর', reviews:'গ্রাহক পর্যালোচনা', faq:'সাধারণ প্রশ্ন',
    heroText:'মানুষকে স্থানীয় পরিষেবার সঙ্গে যুক্ত করা। গুরগাঁওয়ে বিশ্বস্ত মুচি, দর্জি, ইলেকট্রিশিয়ান, প্লাম্বার এবং আরও অনেক স্থানীয় পরিষেবা প্রদানকারী খুঁজুন। তাঁদের ঠিকানা, সময়সূচি ও যোগাযোগের তথ্য এক জায়গায় দেখুন।',
    searchPlaceholder:'আপনার কোন পরিষেবা দরকার?', categories:'পরিষেবাগুলি দেখুন',
    categoriesText:'ছোটখাটো মেরামত থেকে বাড়ির যত্ন—সব এক জায়গায়।',
    vendors:'গুরগাঁওয়ের স্থানীয় পরিষেবা', vendorsText:'স্থানীয় পরিষেবা দেখুন অথবা নিজের পরিষেবা যোগ করুন।',
    allCategories:'সব পরিষেবা', hours:'কাজের সময়',
    available:'আজ উপলব্ধ', unavailable:'আজ উপলব্ধ নয়', details:'বিস্তারিত দেখুন',
    whyTitle:'স্থানীয় পরিষেবা এখন আরও কাছে।', howTitle:'কাজ সম্পন্ন করার সহজ উপায়',
    storyTitle:'পাড়া থেকেই শুরু হওয়া ভাবনা', mission:'আমাদের লক্ষ্য', vision:'আমাদের দৃষ্টিভঙ্গি',
    reviewsTitle:'স্থানীয় পরিষেবা সম্পর্কে গ্রাহকের মতামত', reviewPlaceholder:'পরিষেবা নেওয়ার পর অভিজ্ঞতা জানান…',
    submitReview:'পর্যালোচনা জমা দিন', noReviews:'এখনও কোনো গ্রাহক পর্যালোচনা নেই।',
    foundersTitle:'প্রতিষ্ঠাতাদের সঙ্গে পরিচিত হন', foundersSub:'দুটি ভাবনা, একটি লক্ষ্য, একটি মিশন।',
    free:'মৌলিক নিবন্ধন বিনামূল্যে', about:'আমাদের সম্পর্কে', services:'আমাদের পরিষেবা',
    light:'লাইট মোড', dark:'ডার্ক মোড', listen:'শুনুন', pause:'থামান', resume:'চালান', stop:'পড়া বন্ধ করুন',
    language:'ভাষা', vendorForm:'পরিষেবা প্রদানকারীর নিবন্ধন', vendorName:'আপনার নাম / ব্যবসার নাম',
    category:'পরিষেবার ধরন', locality:'গুরগাঁওয়ের এলাকা', fullAddress:'ঠিকানা / পরিষেবা এলাকা',
    description:'আপনার পরিষেবার বিবরণ দিন', workingHours:'কাজের সময়', phoneNumber:'ফোন নম্বর',
    phoneRequired:'নিবন্ধনের জন্য ফোন নম্বর লিখুন।',
    consent:'আমি তথ্যের সত্যতা নিশ্চিত করছি এবং প্রোফাইল প্রকাশে সম্মতি দিচ্ছি।',
    submitVendor:'নিবন্ধন জমা দিন', close:'বন্ধ করুন', report:'ভুল তালিকার প্রতিবেদন করুন', call:'ফোন করুন',
  },
  mr: {
    tagline:'लोकांना स्थानिक सेवांशी जोडणे.', location:'गुरुग्राम, हरियाणा',
    find:'सेवा पाहा', register:'सेवा प्रदाता म्हणून नोंदणी करा', how:'हे कसे काम करते',
    story:'आमची गोष्ट', why:'अपना व्हेंडर का', reviews:'ग्राहकांचे अभिप्राय', faq:'सामान्य प्रश्न',
    heroText:'लोकांना स्थानिक सेवांशी जोडणे. गुरुग्राममध्ये विश्वासार्ह चांभार, शिंपी, इलेक्ट्रिशियन, प्लंबर आणि इतर अनेक स्थानिक सेवा प्रदाते शोधा. त्यांचा पत्ता, वेळा आणि संपर्क माहिती एकाच ठिकाणी पाहा.',
    searchPlaceholder:'तुम्हाला कोणती सेवा हवी आहे?', categories:'सेवा पाहा',
    categoriesText:'छोट्या दुरुस्तीपासून घराच्या देखभालीपर्यंत—सर्व काही एकाच ठिकाणी.',
    vendors:'गुरुग्राममधील स्थानिक सेवा', vendorsText:'स्थानिक सेवा पाहा किंवा तुमची सेवा जोडा.',
    allCategories:'सर्व सेवा', hours:'कामाचे तास',
    available:'आज उपलब्ध', unavailable:'आज उपलब्ध नाही', details:'तपशील पाहा',
    whyTitle:'स्थानिक सेवा आता अधिक जवळ.', howTitle:'काम पूर्ण करण्याचा सोपा मार्ग',
    storyTitle:'परिसरातून सुरू झालेली कल्पना', mission:'आमचे ध्येय', vision:'आमची दृष्टी',
    reviewsTitle:'स्थानिक सेवांवरील ग्राहकांचा अभिप्राय', reviewPlaceholder:'सेवा घेतल्यानंतरचा अनुभव सांगा…',
    submitReview:'अभिप्राय पाठवा', noReviews:'अजून ग्राहकांचा अभिप्राय नाही.',
    foundersTitle:'संस्थापकांना भेटा', foundersSub:'दोन विचार, एक दृष्टी, एक ध्येय.',
    free:'मूलभूत नोंदणी विनामूल्य', about:'आमच्याबद्दल', services:'आमच्या सेवा',
    light:'लाइट मोड', dark:'डार्क मोड', listen:'ऐका', pause:'थांबवा', resume:'पुन्हा सुरू करा', stop:'वाचन थांबवा',
    language:'भाषा', vendorForm:'सेवा प्रदाता नोंदणी', vendorName:'तुमचे नाव / व्यवसायाचे नाव',
    category:'सेवेचा प्रकार', locality:'गुरुग्राममधील परिसर', fullAddress:'पत्ता / सेवा क्षेत्र',
    description:'तुमच्या सेवांचे वर्णन करा', workingHours:'कामाचे तास', phoneNumber:'फोन नंबर',
    phoneRequired:'नोंदणीसाठी फोन नंबर टाका.',
    consent:'मी माहिती अचूक असल्याची पुष्टी करतो/करते आणि प्रोफाइल प्रकाशित करण्यास संमती देतो/देते.',
    submitVendor:'नोंदणी पाठवा', close:'बंद करा', report:'चुकीची नोंद कळवा', call:'कॉल करा',
  },
  ta: {
    tagline:'மக்களை உள்ளூர் சேவைகளுடன் இணைக்கிறோம்.', location:'குருகிராம், ஹரியானா',
    find:'சேவைகளைப் பாருங்கள்', register:'சேவை வழங்குநராகப் பதிவு செய்யுங்கள்', how:'இது எப்படிச் செயல்படுகிறது',
    story:'எங்கள் கதை', why:'ஏன் அப்னா வெண்டர்', reviews:'வாடிக்கையாளர் மதிப்புரைகள்', faq:'அடிக்கடி கேட்கப்படும் கேள்விகள்',
    heroText:'மக்களை உள்ளூர் சேவைகளுடன் இணைக்கிறோம். குருகிராமில் நம்பகமான செருப்புத் தைப்பவர்கள், தையல்காரர்கள், மின்சாரப் பணியாளர்கள், குழாய் பணியாளர்கள் மற்றும் பல உள்ளூர் சேவை வழங்குநர்களைக் கண்டறியுங்கள். அவர்களின் முகவரி, நேரம் மற்றும் தொடர்பு விவரங்களை ஒரே இடத்தில் பாருங்கள்.',
    searchPlaceholder:'உங்களுக்கு என்ன சேவை தேவை?', categories:'சேவைகளைப் பாருங்கள்',
    categoriesText:'சிறு பழுதுபார்ப்பிலிருந்து வீட்டு பராமரிப்பு வரை—அனைத்தும் ஒரே இடத்தில்.',
    vendors:'குருகிராமின் உள்ளூர் சேவைகள்', vendorsText:'உள்ளூர் சேவைகளைப் பாருங்கள் அல்லது உங்கள் சேவையைச் சேருங்கள்.',
    allCategories:'அனைத்து சேவைகள்', hours:'வேலை நேரம்',
    available:'இன்று கிடைக்கும்', unavailable:'இன்று கிடைக்காது', details:'விவரங்களைப் பாருங்கள்',
    whyTitle:'உள்ளூர் சேவைகள், இப்போது இன்னும் அருகில்.', howTitle:'வேலையை முடிக்க எளிய வழி',
    storyTitle:'அக்கம்பக்கத்தில் தொடங்கிய எண்ணம்', mission:'எங்கள் நோக்கம்', vision:'எங்கள் பார்வை',
    reviewsTitle:'உள்ளூர் சேவைகள் குறித்த வாடிக்கையாளர் கருத்துகள்', reviewPlaceholder:'சேவைக்குப் பிறகு உங்கள் அனுபவத்தைப் பகிருங்கள்…',
    submitReview:'மதிப்புரையைச் சமர்ப்பிக்கவும்', noReviews:'வாடிக்கையாளர் மதிப்புரைகள் இன்னும் இல்லை.',
    foundersTitle:'நிறுவனர்களைச் சந்திக்கவும்', foundersSub:'இரண்டு எண்ணங்கள், ஒரு பார்வை, ஒரு நோக்கம்.',
    free:'அடிப்படைப் பதிவு இலவசம்', about:'எங்களைப் பற்றி', services:'எங்கள் சேவைகள்',
    light:'ஒளி பயன்முறை', dark:'இருள் பயன்முறை', listen:'கேளுங்கள்', pause:'இடைநிறுத்து', resume:'தொடரவும்', stop:'வாசிப்பை நிறுத்து',
    language:'மொழி', vendorForm:'சேவை வழங்குநர் பதிவு', vendorName:'உங்கள் பெயர் / வணிகப் பெயர்',
    category:'சேவை வகை', locality:'குருகிராம் பகுதி', fullAddress:'முகவரி / சேவை பகுதி',
    description:'உங்கள் சேவைகளை விவரிக்கவும்', workingHours:'வேலை நேரம்', phoneNumber:'தொலைபேசி எண்',
    phoneRequired:'பதிவுக்கு தொலைபேசி எண்ணை உள்ளிடவும்.',
    consent:'இந்தத் தகவல் சரியானது என்றும் சுயவிவரத்தை வெளியிட ஒப்புக்கொள்கிறேன் என்றும் உறுதிப்படுத்துகிறேன்.',
    submitVendor:'பதிவைச் சமர்ப்பிக்கவும்', close:'மூடு', report:'தவறான பட்டியலைப் புகாரளிக்கவும்', call:'அழைக்கவும்',
  },
  te: {
    tagline:'ప్రజలను స్థానిక సేవలతో కలుపుతున్నాం.', location:'గురుగ్రామ్, హర్యానా',
    find:'సేవలను చూడండి', register:'సేవా ప్రదాతగా నమోదు చేయండి', how:'ఇది ఎలా పనిచేస్తుంది',
    story:'మా కథ', why:'అప్నా వెండర్ ఎందుకు', reviews:'వినియోగదారుల సమీక్షలు', faq:'తరచుగా అడిగే ప్రశ్నలు',
    heroText:'ప్రజలను స్థానిక సేవలతో కలుపుతున్నాం. గురుగ్రామ్‌లో నమ్మకమైన చెప్పులు కుట్టేవారు, దర్జీలు, ఎలక్ట్రీషియన్లు, ప్లంబర్లు మరియు మరెన్నో స్థానిక సేవా ప్రదాతలను కనుగొనండి. వారి చిరునామా, సమయాలు, సంప్రదింపు వివరాలను ఒకేచోట చూడండి.',
    searchPlaceholder:'మీకు ఏ సేవ కావాలి?', categories:'సేవలను చూడండి',
    categoriesText:'చిన్న మరమ్మతుల నుంచి ఇంటి సంరక్షణ వరకు—అన్నీ ఒకే చోట.',
    vendors:'గురుగ్రామ్ స్థానిక సేవలు', vendorsText:'స్థానిక సేవలను చూడండి లేదా మీ సేవను జోడించండి.',
    allCategories:'అన్ని సేవలు', hours:'పని వేళలు',
    available:'ఈరోజు అందుబాటులో ఉంది', unavailable:'ఈరోజు అందుబాటులో లేదు', details:'వివరాలు చూడండి',
    whyTitle:'స్థానిక సేవలు ఇప్పుడు మరింత దగ్గరగా.', howTitle:'పని పూర్తి చేయడానికి సులభమైన మార్గం',
    storyTitle:'మన పరిసరాల్లో మొదలైన ఆలోచన', mission:'మా లక్ష్యం', vision:'మా దృష్టి',
    reviewsTitle:'స్థానిక సేవలపై వినియోగదారుల అభిప్రాయాలు', reviewPlaceholder:'సేవ తర్వాత మీ అనుభవాన్ని పంచుకోండి…',
    submitReview:'సమీక్షను సమర్పించండి', noReviews:'ఇంకా వినియోగదారుల సమీక్షలు లేవు.',
    foundersTitle:'వ్యవస్థాపకులను కలవండి', foundersSub:'రెండు ఆలోచనలు, ఒక దృష్టి, ఒక లక్ష్యం.',
    free:'ప్రాథమిక నమోదు ఉచితం', about:'మా గురించి', services:'మా సేవలు',
    light:'లైట్ మోడ్', dark:'డార్క్ మోడ్', listen:'వినండి', pause:'పాజ్ చేయండి', resume:'కొనసాగించండి', stop:'చదవడం ఆపండి',
    language:'భాష', vendorForm:'సేవా ప్రదాత నమోదు', vendorName:'మీ పేరు / వ్యాపార పేరు',
    category:'సేవా విభాగం', locality:'గురుగ్రామ్ ప్రాంతం', fullAddress:'చిరునామా / సేవా పరిధి',
    description:'మీ సేవలను వివరించండి', workingHours:'పని వేళలు', phoneNumber:'ఫోన్ నంబర్',
    phoneRequired:'నమోదు కోసం ఫోన్ నంబర్ నమోదు చేయండి.',
    consent:'ఈ సమాచారం సరైనదని, ప్రొఫైల్ ప్రచురణకు అంగీకరిస్తున్నానని నిర్ధారిస్తున్నాను.',
    submitVendor:'నమోదును సమర్పించండి', close:'మూసివేయండి', report:'తప్పుడు జాబితాను నివేదించండి', call:'కాల్ చేయండి',
  },
}
const gpsCopy = {
  en: {
    use:'Use my GPS', enabled:'Location enabled', distance:'Distance from you', hint:'Your location is used only to calculate distances; it is not saved in your profile.',
    error:'Could not get location. Allow access and try again.',
    providerConsent:'I agree to share my service location. Customers see distance, not my exact coordinates.',
    providerAction:'Set service location using GPS',
  },
  hi: {
    use:'मेरी GPS लोकेशन इस्तेमाल करें', enabled:'लोकेशन चालू', distance:'आपसे दूरी', hint:'आपकी लोकेशन सिर्फ दूरी निकालने के लिए इस्तेमाल होगी; प्रोफ़ाइल में सेव नहीं होगी।',
    error:'लोकेशन नहीं मिली। अनुमति दें और फिर कोशिश करें।',
    providerConsent:'मैं अपना सेवा-स्थान साझा करने की सहमति देता/देती हूँ। ग्राहकों को दूरी दिखेगी, सटीक निर्देशांक नहीं।',
    providerAction:'GPS से सेवा-स्थान सेट करें',
  },
  pa: {
    use:'ਮੇਰੀ GPS ਲੋਕੇਸ਼ਨ ਵਰਤੋ', enabled:'ਲੋਕੇਸ਼ਨ ਚਾਲੂ', distance:'ਤੁਹਾਡੇ ਤੋਂ ਦੂਰੀ', hint:'ਤੁਹਾਡੀ ਲੋਕੇਸ਼ਨ ਸਿਰਫ਼ ਦੂਰੀ ਕੱਢਣ ਲਈ ਵਰਤੀ ਜਾਵੇਗੀ; ਪ੍ਰੋਫ਼ਾਈਲ ਵਿੱਚ ਸੇਵ ਨਹੀਂ ਹੋਵੇਗੀ।',
    error:'ਲੋਕੇਸ਼ਨ ਨਹੀਂ ਮਿਲੀ। ਇਜਾਜ਼ਤ ਦਿਓ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    providerConsent:'ਮੈਂ ਆਪਣੀ ਸੇਵਾ-ਲੋਕੇਸ਼ਨ ਸਾਂਝੀ ਕਰਨ ਲਈ ਸਹਿਮਤ ਹਾਂ। ਗਾਹਕਾਂ ਨੂੰ ਦੂਰੀ ਦਿਖੇਗੀ, ਸਹੀ ਕੋਆਰਡੀਨੇਟ ਨਹੀਂ।',
    providerAction:'GPS ਨਾਲ ਸੇਵਾ-ਲੋਕੇਸ਼ਨ ਸੈੱਟ ਕਰੋ',
  },
  ur: {
    use:'میری GPS لوکیشن استعمال کریں', enabled:'لوکیشن آن ہے', distance:'آپ سے فاصلہ', hint:'آپ کی لوکیشن صرف فاصلہ معلوم کرنے کے لیے استعمال ہوگی؛ پروفائل میں محفوظ نہیں ہوگی۔',
    error:'لوکیشن نہیں مل سکی۔ اجازت دیں اور دوبارہ کوشش کریں۔',
    providerConsent:'میں اپنی سروس کی لوکیشن شیئر کرنے پر رضامند ہوں۔ صارفین کو فاصلہ دکھے گا، درست کوآرڈینیٹس نہیں۔',
    providerAction:'GPS سے سروس کی لوکیشن سیٹ کریں',
  },
  gu: {
    use:'મારું GPS સ્થાન વાપરો', enabled:'સ્થાન ચાલુ છે', distance:'તમારાથી અંતર', hint:'તમારું સ્થાન ફક્ત અંતર ગણવા માટે વપરાશે; પ્રોફાઇલમાં સાચવાશે નહીં.',
    error:'સ્થાન મળ્યું નથી. પરવાનગી આપીને ફરી પ્રયાસ કરો.',
    providerConsent:'હું મારું સેવા-સ્થાન શેર કરવા સંમત છું. ગ્રાહકોને અંતર દેખાશે, ચોક્કસ સ્થાનાંક નહીં.',
    providerAction:'GPSથી સેવા-સ્થાન સેટ કરો',
  },
  bn: {
    use:'আমার GPS অবস্থান ব্যবহার করুন', enabled:'অবস্থান চালু', distance:'আপনার থেকে দূরত্ব', hint:'আপনার অবস্থান শুধু দূরত্ব হিসাব করতে ব্যবহৃত হবে; প্রোফাইলে সংরক্ষিত হবে না।',
    error:'অবস্থান পাওয়া যায়নি। অনুমতি দিয়ে আবার চেষ্টা করুন।',
    providerConsent:'আমি আমার পরিষেবার অবস্থান শেয়ার করতে সম্মত। গ্রাহকেরা দূরত্ব দেখবেন, সঠিক স্থানাঙ্ক নয়।',
    providerAction:'GPS দিয়ে পরিষেবার অবস্থান সেট করুন',
  },
  mr: {
    use:'माझे GPS स्थान वापरा', enabled:'स्थान सुरू आहे', distance:'तुमच्यापासून अंतर', hint:'तुमचे स्थान फक्त अंतर मोजण्यासाठी वापरले जाईल; प्रोफाइलमध्ये साठवले जाणार नाही.',
    error:'स्थान मिळाले नाही. परवानगी देऊन पुन्हा प्रयत्न करा.',
    providerConsent:'माझे सेवा-स्थान शेअर करण्यास मी सहमत आहे. ग्राहकांना अंतर दिसेल, अचूक निर्देशांक नाहीत.',
    providerAction:'GPS ने सेवा-स्थान सेट करा',
  },
  ta: {
    use:'எனது GPS இருப்பிடத்தைப் பயன்படுத்து', enabled:'இருப்பிடம் இயக்கப்பட்டது', distance:'உங்களிடமிருந்து தூரம்', hint:'உங்கள் இருப்பிடம் தூரத்தைக் கணக்கிட மட்டுமே பயன்படும்; சுயவிவரத்தில் சேமிக்கப்படாது.',
    error:'இருப்பிடத்தைப் பெற முடியவில்லை. அனுமதி அளித்து மீண்டும் முயற்சிக்கவும்.',
    providerConsent:'எனது சேவை இருப்பிடத்தைப் பகிர ஒப்புக்கொள்கிறேன். வாடிக்கையாளர்கள் தூரத்தை மட்டுமே காண்பார்கள்.',
    providerAction:'GPS மூலம் சேவை இருப்பிடத்தை அமைக்கவும்',
  },
  te: {
    use:'నా GPS స్థానాన్ని ఉపయోగించండి', enabled:'స్థానం ఆన్‌లో ఉంది', distance:'మీ నుండి దూరం', hint:'మీ స్థానం దూరం లెక్కించడానికి మాత్రమే ఉపయోగించబడుతుంది; ప్రొఫైల్‌లో సేవ్ కాదు.',
    error:'స్థానం పొందలేకపోయాం. అనుమతి ఇచ్చి మళ్లీ ప్రయత్నించండి.',
    providerConsent:'నా సేవా స్థానాన్ని పంచుకోవడానికి అంగీకరిస్తున్నాను. వినియోగదారులకు దూరం మాత్రమే కనిపిస్తుంది.',
    providerAction:'GPSతో సేవా స్థానాన్ని సెట్ చేయండి',
  },
}
const feedbackCopy = {
  en: {
    customer:'Customer',
    sample:'Sample feedback — illustrative only, not a real customer review.',
    demo:'This is a demo profile; real feedback is only accepted for registered providers.',
    demoCta:'Choose a real provider to leave feedback',
    pending:'Thanks. Your feedback was submitted for review and will appear after approval.',
    loading:'Loading feedback…',
    loadError:'Feedback could not be loaded.',
    saveError:'Feedback could not be submitted. Please try again.',
    empty:'No customer feedback for this provider yet.',
    profileHint:'Open a provider profile to read or leave feedback. Demo examples are clearly marked.',
    publicNote:'If approved, your feedback and optional name will be visible to everyone.',
  },
  hi: {
    customer:'ग्राहक',
    sample:'डेमो प्रतिक्रिया — केवल उदाहरण, किसी असली ग्राहक की समीक्षा नहीं।',
    demo:'यह डेमो प्रोफ़ाइल है; असली प्रतिक्रिया केवल पंजीकृत सेवा प्रदाताओं के लिए स्वीकार की जाती है।',
    demoCta:'प्रतिक्रिया देने के लिए असली सेवा प्रदाता चुनें',
    pending:'धन्यवाद। प्रतिक्रिया समीक्षा के लिए भेजी गई है और मंज़ूरी के बाद दिखेगी।',
    loading:'प्रतिक्रिया लोड हो रही है…',
    loadError:'प्रतिक्रिया लोड नहीं हो सकी।',
    saveError:'प्रतिक्रिया भेजी नहीं जा सकी। फिर कोशिश करें।',
    empty:'इस सेवा प्रदाता के लिए अभी कोई ग्राहक प्रतिक्रिया नहीं है।',
    profileHint:'प्रतिक्रिया देखने या देने के लिए सेवा प्रदाता की प्रोफ़ाइल खोलें। डेमो उदाहरण स्पष्ट रूप से चिह्नित हैं।',
    publicNote:'मंज़ूरी मिलने पर आपकी प्रतिक्रिया और वैकल्पिक नाम सभी को दिखाई देंगे।',
  },
  pa: {
    customer:'ਗਾਹਕ',
    sample:'ਡੈਮੋ ਫੀਡਬੈਕ — ਸਿਰਫ਼ ਉਦਾਹਰਨ, ਕਿਸੇ ਅਸਲੀ ਗਾਹਕ ਦੀ ਸਮੀਖਿਆ ਨਹੀਂ।',
    demo:'ਇਹ ਡੈਮੋ ਪ੍ਰੋਫ਼ਾਈਲ ਹੈ; ਅਸਲੀ ਫੀਡਬੈਕ ਸਿਰਫ਼ ਰਜਿਸਟਰਡ ਪ੍ਰਦਾਤਾਵਾਂ ਲਈ ਹੈ।',
    pending:'ਧੰਨਵਾਦ। ਫੀਡਬੈਕ ਸਮੀਖਿਆ ਲਈ ਭੇਜਿਆ ਗਿਆ ਹੈ ਅਤੇ ਮਨਜ਼ੂਰੀ ਤੋਂ ਬਾਅਦ ਦਿਖੇਗਾ।',
    loading:'ਫੀਡਬੈਕ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…', loadError:'ਫੀਡਬੈਕ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ।',
    saveError:'ਫੀਡਬੈਕ ਭੇਜਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    empty:'ਇਸ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਲਈ ਹਾਲੇ ਕੋਈ ਗਾਹਕ ਫੀਡਬੈਕ ਨਹੀਂ।',
    profileHint:'ਫੀਡਬੈਕ ਦੇਖਣ ਜਾਂ ਦੇਣ ਲਈ ਪ੍ਰਦਾਤਾ ਦੀ ਪ੍ਰੋਫ਼ਾਈਲ ਖੋਲ੍ਹੋ। ਡੈਮੋ ਉਦਾਹਰਨਾਂ ਸਪਸ਼ਟ ਤੌਰ ਤੇ ਚਿੰਨ੍ਹਿਤ ਹਨ।',
    publicNote:'ਮਨਜ਼ੂਰੀ ਤੋਂ ਬਾਅਦ ਤੁਹਾਡਾ ਫੀਡਬੈਕ ਅਤੇ ਵਿਕਲਪਿਕ ਨਾਮ ਹਰ ਕਿਸੇ ਨੂੰ ਦਿਖਾਈ ਦੇਵੇਗਾ।',
  },
  ur: {
    customer:'گاہک',
    sample:'ڈیمو رائے — صرف مثال، کسی حقیقی گاہک کا جائزہ نہیں۔',
    demo:'یہ ڈیمو پروفائل ہے؛ حقیقی رائے صرف رجسٹرڈ فراہم کنندگان کے لیے قبول کی جاتی ہے۔',
    pending:'شکریہ۔ آپ کی رائے جائزے کے لیے بھیج دی گئی ہے اور منظوری کے بعد دکھائی جائے گی۔',
    loading:'رائے لوڈ ہو رہی ہے…', loadError:'رائے لوڈ نہیں ہو سکی۔',
    saveError:'رائے جمع نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
    empty:'اس فراہم کنندہ کے لیے ابھی کوئی گاہک کی رائے نہیں۔',
    profileHint:'رائے پڑھنے یا دینے کے لیے فراہم کنندہ کا پروفائل کھولیں۔ ڈیمو مثالیں واضح طور پر نشان زد ہیں۔',
    publicNote:'منظوری کے بعد آپ کی رائے اور اختیاری نام سب کو نظر آئے گا۔',
  },
  gu: {
    customer:'ગ્રਾਹક',
    sample:'ડેમો પ્રતિસાદ — માત્ર ઉદાહરણ, વાસ્તવિક ગ્રાહકની સમીક્ષા નથી.',
    demo:'આ ડેમો પ્રોફાઇલ છે; વાસ્તવિક પ્રતિસાદ ફક્ત નોંધાયેલા પ્રદાતાઓ માટે સ્વીકારાય છે.',
    pending:'આભાર. પ્રતિસાદ સમીક્ષા માટે મોકલાયો છે અને મંજૂરી પછી દેખાશે.',
    loading:'પ્રતિસાદ લોડ થઈ રહ્યો છે…', loadError:'પ્રતિસાદ લોડ થઈ શક્યો નથી.',
    saveError:'પ્રતિસાદ મોકલી શકાયો નથી. ફરી પ્રયાસ કરો.',
    empty:'આ સેવા પ્રદાતા માટે હજી ગ્રાહક પ્રતિસાદ નથી.',
    profileHint:'પ્રતિસાદ વાંચવા અથવા આપવા માટે પ્રદાતાની પ્રોફાઇલ ખોલો. ડેમો ઉદાહરણો સ્પષ્ટ રીતે દર્શાવ્યાં છે.',
    publicNote:'મંજૂરી પછી તમારો પ્રતિસાદ અને વૈકલ્પિક નામ દરેકને દેખાશે.',
  },
  bn: {
    customer:'গ্রাহক',
    sample:'ডেমো মতামত — শুধু উদাহরণ, কোনো বাস্তব গ্রাহকের পর্যালোচনা নয়।',
    demo:'এটি একটি ডেমো প্রোফাইল; বাস্তব মতামত শুধু নিবন্ধিত পরিষেবা প্রদানকারীদের জন্য গ্রহণ করা হয়।',
    pending:'ধন্যবাদ। মতামত পর্যালোচনার জন্য পাঠানো হয়েছে; অনুমোদনের পর দেখা যাবে।',
    loading:'মতামত লোড হচ্ছে…', loadError:'মতামত লোড করা যায়নি।',
    saveError:'মতামত জমা দেওয়া যায়নি। আবার চেষ্টা করুন।',
    empty:'এই পরিষেবা প্রদানকারীর জন্য এখনও কোনো গ্রাহক মতামত নেই।',
    profileHint:'মতামত পড়তে বা দিতে প্রদানকারীর প্রোফাইল খুলুন। ডেমো উদাহরণ স্পষ্টভাবে চিহ্নিত।',
    publicNote:'অনুমোদনের পর আপনার মতামত ও ঐচ্ছিক নাম সবাই দেখতে পাবেন।',
  },
  mr: {
    customer:'ग्राहक',
    sample:'डेमो अभिप्राय — केवळ उदाहरण, खऱ्या ग्राहकाचा अभिप्राय नाही.',
    demo:'ही डेमो प्रोफाइल आहे; खरा अभिप्राय फक्त नोंदणीकृत सेवा प्रदात्यांसाठी स्वीकारला जातो.',
    pending:'धन्यवाद. अभिप्राय तपासणीसाठी पाठवला आहे आणि मंजुरीनंतर दिसेल.',
    loading:'अभिप्राय लोड होत आहे…', loadError:'अभिप्राय लोड झाला नाही.',
    saveError:'अभिप्राय पाठवता आला नाही. पुन्हा प्रयत्न करा.',
    empty:'या सेवा प्रदात्यासाठी अजून ग्राहक अभिप्राय नाही.',
    profileHint:'अभिप्राय वाचण्यासाठी किंवा देण्यासाठी प्रदात्याची प्रोफाइल उघडा. डेमो उदाहरणे स्पष्टपणे नमूद आहेत.',
    publicNote:'मंजुरीनंतर तुमचा अभिप्राय आणि ऐच्छिक नाव सर्वांना दिसेल.',
  },
  ta: {
    customer:'வாடிக்கையாளர்',
    sample:'மாதிரி கருத்து — எடுத்துக்காட்டு மட்டுமே; உண்மையான வாடிக்கையாளர் மதிப்புரை அல்ல.',
    demo:'இது ஒரு மாதிரி சுயவிவரம்; உண்மையான கருத்துகள் பதிவுசெய்த சேவை வழங்குநர்களுக்கே.',
    pending:'நன்றி. உங்கள் கருத்து மதிப்பாய்வுக்கு அனுப்பப்பட்டது; ஒப்புதலுக்குப் பிறகு காட்டப்படும்.',
    loading:'கருத்துகள் ஏற்றப்படுகின்றன…', loadError:'கருத்துகளை ஏற்ற முடியவில்லை.',
    saveError:'கருத்தைச் சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    empty:'இந்த சேவை வழங்குநருக்கு இன்னும் வாடிக்கையாளர் கருத்துகள் இல்லை.',
    profileHint:'கருத்துகளைப் படிக்க அல்லது வழங்குநரின் சுயவிவரத்தைத் திறக்கவும். மாதிரி எடுத்துக்காட்டுகள் தெளிவாகக் குறிக்கப்பட்டுள்ளன.',
    publicNote:'ஒப்புதல் கிடைத்ததும் உங்கள் கருத்தும் விருப்பப் பெயரும் அனைவருக்கும் தெரியும்.',
  },
  te: {
    customer:'వినియోగదారు',
    sample:'డెమో అభిప్రాయం — ఉదాహరణ మాత్రమే; నిజమైన వినియోగదారు సమీక్ష కాదు.',
    demo:'ఇది డెమో ప్రొఫైల్; నిజమైన అభిప్రాయం నమోదైన సేవా ప్రదాతలకే స్వీకరించబడుతుంది.',
    pending:'ధన్యవాదాలు. మీ అభిప్రాయం సమీక్షకు పంపబడింది; ఆమోదం తర్వాత కనిపిస్తుంది.',
    loading:'అభిప్రాయాలు లోడ్ అవుతున్నాయి…', loadError:'అభిప్రాయాలు లోడ్ కాలేదు.',
    saveError:'అభిప్రాయాన్ని పంపలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
    empty:'ఈ సేవా ప్రదాతకు ఇంకా వినియోగదారు అభిప్రాయం లేదు.',
    profileHint:'అభిప్రాయాన్ని చదవడానికి లేదా ఇవ్వడానికి ప్రదాత ప్రొఫైల్ తెరవండి. డెమో ఉదాహరణలు స్పష్టంగా గుర్తించబడ్డాయి.',
    publicNote:'ఆమోదం తర్వాత మీ అభిప్రాయం మరియు ఐచ్ఛిక పేరు అందరికీ కనిపిస్తాయి.',
  },
}
const communityCopy = {
  en: {
    feedbackHeading:'Community feedback',
    feedbackIntro:'Review a real provider here or from their profile. Approved reviews are visible to everyone; demo reviews are labeled as examples.',
    chooseProvider:'Choose a provider',
    noProviders:'There are no approved provider profiles to review yet.',
    feedbackPending:'Thanks. Your review is private until an admin approves it.',
    feedbackLoadError:'Community feedback could not be loaded.',
    complaintHeading:'Write a private complaint',
    complaintIntro:'Complaints and profile reports are visible only to the ServiceHub owner.',
    complaintName:'Your name (optional)',
    complaintContact:'Email or phone (optional)',
    complaintProvider:'Related provider (optional)',
    complaintMessage:'Describe your complaint',
    sendComplaint:'Send private complaint',
    complaintSuccess:'Your complaint was sent privately to the admin team.',
    complaintError:'Your complaint could not be sent. Please try again.',
    adminTitle:'ServiceHub admin',
    adminDescription:'Private dashboard. Only the single owner account can view reports and complaints or manage vendor profiles.',
    adminLoading:'Checking your admin access…',
    adminUnavailable:'Shared admin access is not configured. Contact the site owner.',
    adminListings:'Vendor profiles',
    adminReports:'Listing reports',
    adminComplaints:'Private complaints',
    adminFeedback:'Feedback awaiting approval',
    noAdminListings:'No provider listings are available.',
    noAdminReports:'No listing reports have been filed.',
    noAdminComplaints:'No complaints have been filed.',
    demoRecord:'Demo sample — not a real profile or submission',
    noPendingFeedback:'No feedback is waiting for approval.',
    customer:'Customer',
    resolved:'Resolved',
    block:'Block profile',
    unblock:'Unblock profile',
    resolve:'Mark resolved',
    approve:'Approve',
    reject:'Reject',
    deleteConfirm:'Permanently delete this provider profile and its feedback?',
    blockedLabel:'Blocked',
    optionalProvider:'General complaint (no provider selected)',
    noFeedback:'No approved feedback yet.',
  },
  hi: {
    feedbackHeading:'सामुदायिक प्रतिक्रिया',
    feedbackIntro:'यहां या प्रदाता की प्रोफ़ाइल से असली प्रदाता के लिए समीक्षा लिखें। मंज़ूर समीक्षाएं सभी देख सकते हैं; डेमो समीक्षाएं उदाहरण के रूप में चिह्नित हैं।',
    chooseProvider:'सेवा प्रदाता चुनें',
    noProviders:'समीक्षा के लिए अभी कोई स्वीकृत सेवा प्रदाता नहीं है।',
    feedbackPending:'धन्यवाद। एडमिन की मंज़ूरी तक आपकी समीक्षा निजी रहेगी।',
    feedbackLoadError:'सामुदायिक प्रतिक्रिया लोड नहीं हो सकी।',
    complaintHeading:'निजी शिकायत लिखें',
    complaintIntro:'शिकायतें और प्रोफ़ाइल रिपोर्ट केवल ServiceHub मालिक देख सकता है।',
    complaintName:'आपका नाम (वैकल्पिक)',
    complaintContact:'ईमेल या फोन (वैकल्पिक)',
    complaintProvider:'संबंधित सेवा प्रदाता (वैकल्पिक)',
    complaintMessage:'अपनी शिकायत बताएं',
    sendComplaint:'निजी शिकायत भेजें',
    complaintSuccess:'आपकी शिकायत एडमिन टीम को निजी रूप से भेज दी गई है।',
    complaintError:'शिकायत नहीं भेजी जा सकी। फिर कोशिश करें।',
    adminTitle:'ServiceHub एडमिन',
    adminDescription:'निजी डैशबोर्ड। केवल मालिक का एक खाता शिकायतें और रिपोर्ट देख सकता है और सेवा प्रदाता प्रोफ़ाइल प्रबंधित कर सकता है।',
    adminLoading:'एडमिन अनुमति जांच रहे हैं…',
    adminUnavailable:'साझा एडमिन सेवा सेट नहीं है। साइट मालिक से संपर्क करें।',
    adminListings:'सेवा प्रदाता प्रोफ़ाइल',
    adminReports:'लिस्टिंग रिपोर्ट',
    adminComplaints:'निजी शिकायतें',
    adminFeedback:'मंज़ूरी की प्रतीक्षा में प्रतिक्रिया',
    noAdminListings:'कोई सेवा प्रदाता लिस्टिंग नहीं है।',
    noAdminReports:'अभी कोई लिस्टिंग रिपोर्ट नहीं है।',
    noAdminComplaints:'अभी कोई शिकायत नहीं है।',
    demoRecord:'डेमो उदाहरण — असली प्रोफ़ाइल या शिकायत नहीं',
    noPendingFeedback:'मंज़ूरी की प्रतीक्षा में कोई प्रतिक्रिया नहीं है।',
    customer:'ग्राहक',
    resolved:'समाधान हुआ',
    block:'प्रोफ़ाइल ब्लॉक करें',
    unblock:'प्रोफ़ाइल अनब्लॉक करें',
    resolve:'समाधान हुआ चिह्नित करें',
    approve:'मंज़ूर करें',
    reject:'अस्वीकार करें',
    deleteConfirm:'क्या यह प्रोफ़ाइल और उसकी प्रतिक्रिया स्थायी रूप से हटानी है?',
    blockedLabel:'ब्लॉक की गई',
    optionalProvider:'सामान्य शिकायत (प्रदाता नहीं चुना)',
    noFeedback:'अभी कोई स्वीकृत प्रतिक्रिया नहीं है।',
  },
}
const localizedHomeCopy = {
  en: {
    sectionPrompt:'FIND WHAT YOU NEED',
    findPromoKicker:'GURGAON · HARYANA', findPromoTitle:'Find the local help you need',
    providerPromoKicker:'FOR LOCAL SERVICE PROVIDERS', providerPromoTitle:'Help your neighbourhood find you',
    factCategories:'service categories', factRegistration:'basic registration', factLaunch:'launch area', factFree:'Free',
    featuredEyebrow:'FEATURED LISTINGS', featuredTitle:'Worth a closer look',
    recentEyebrow:'RECENTLY ADDED', recentTitle:'New to the directory',
    exploreEyebrow:'EXPLORE', exploreTitle:'Explore a little more',
    pointLocal:'Discover local people', pointLocalText:'Find services across Gurgaon neighbourhoods.',
    pointDetails:'Clear, useful details', pointDetailsText:'See services, hours and availability at a glance.',
    pointPrivacy:'Privacy by choice', pointPrivacyText:'Contact details appear only with explicit permission.',
    communityEyebrow:'COMMUNITY FEEDBACK', recentFeedback:'Recent customer feedback',
    founderRole:'Founder', contactConsentShort:'Contact shown by consent',
    speechUnavailable:'Text-to-speech is not available in this browser.',
    reviewCount:'reviews', ratingNone:'No customer ratings yet', reviewPending:'Review pending',
    sampleDisclosure:'Illustrative example profile · not a real registered provider',
    demoContactNotice:'Demo-only placeholders — not real. Do not call or email.',
    clearFilters:'Clear filters', myFavourites:'My favourites',
    businessEyebrow:'BUILT TO GROW, RESPONSIBLY', featuredListings:'Featured listings',
    optionalVisibility:'Optional visibility', localAds:'Local advertising',
  },
  hi: {
    sectionPrompt:'आपको क्या चाहिए?',
    findPromoKicker:'गुरुग्राम में', findPromoTitle:'आपकी ज़रूरत की स्थानीय सेवा खोजें',
    providerPromoKicker:'स्थानीय सेवा प्रदाताओं के लिए', providerPromoTitle:'अपने पड़ोस को अपनी सेवा से जोड़ें',
    factCategories:'सेवा श्रेणियां', factRegistration:'सामान्य पंजीकरण', factLaunch:'से शुरुआत', factFree:'मुफ़्त',
    featuredEyebrow:'चुनी हुई सेवाएं', featuredTitle:'एक नज़र डालें',
    recentEyebrow:'हाल में जोड़ी गई सेवाएं', recentTitle:'नई स्थानीय लिस्टिंग',
    exploreEyebrow:'आपके लिए', exploreTitle:'और सेवाएं खोजें',
    pointLocal:'स्थानीय सेवा प्रदाता खोजें', pointLocalText:'गुरुग्राम के इलाकों में सेवाएं खोजें।',
    pointDetails:'स्पष्ट और उपयोगी जानकारी', pointDetailsText:'सेवा, समय और उपलब्धता एक नजर में।',
    pointPrivacy:'आपकी निजता का सम्मान', pointPrivacyText:'संपर्क विवरण केवल स्पष्ट अनुमति से दिखता है।',
    communityEyebrow:'समुदाय की प्रतिक्रिया', recentFeedback:'हाल की ग्राहक समीक्षाएं',
    founderRole:'संस्थापक', contactConsentShort:'संपर्क केवल अनुमति से',
    speechUnavailable:'इस ब्राउज़र में पढ़कर सुनाने की सुविधा उपलब्ध नहीं है।',
    reviewCount:'समीक्षाएं', ratingNone:'अभी कोई ग्राहक रेटिंग नहीं', reviewPending:'समीक्षा लंबित',
    sampleDisclosure:'उदाहरण प्रोफ़ाइल · वास्तविक पंजीकृत सेवा प्रदाता नहीं',
    demoContactNotice:'केवल डेमो प्लेसहोल्डर—असली नहीं। कॉल या ईमेल न करें।',
    clearFilters:'फ़िल्टर साफ़ करें', myFavourites:'मेरे पसंदीदा',
    businessEyebrow:'जिम्मेदारी से आगे बढ़ने की सोच', featuredListings:'विशेष लिस्टिंग',
    optionalVisibility:'वैकल्पिक दृश्यता', localAds:'स्थानीय विज्ञापन',
  },
  pa: {
    tagline:'ਲੋਕਾਂ ਨੂੰ ਸਥਾਨਕ ਸੇਵਾਵਾਂ ਨਾਲ ਜੋੜਨਾ।',
    sectionPrompt:'ਤੁਹਾਨੂੰ ਕੀ ਚਾਹੀਦਾ ਹੈ?', findPromoKicker:'ਗੁਰੂਗ੍ਰਾਮ ਵਿੱਚ', findPromoTitle:'ਆਪਣੀ ਲੋੜ ਦੀ ਸਥਾਨਕ ਸੇਵਾ ਲੱਭੋ',
    providerPromoKicker:'ਸਥਾਨਕ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਲਈ', providerPromoTitle:'ਆਪਣੇ ਮੁਹੱਲੇ ਨੂੰ ਆਪਣੀ ਸੇਵਾ ਬਾਰੇ ਦੱਸੋ',
    factCategories:'ਸੇਵਾ ਸ਼੍ਰੇਣੀਆਂ', factRegistration:'ਮੁੱਢਲੀ ਰਜਿਸਟ੍ਰੇਸ਼ਨ', factLaunch:'ਸ਼ੁਰੂਆਤੀ ਇਲਾਕਾ', factFree:'ਮੁਫ਼ਤ',
    featuredEyebrow:'ਚੁਣੀਆਂ ਸੇਵਾਵਾਂ', featuredTitle:'ਇੱਕ ਨਜ਼ਰ ਮਾਰੋ', recentEyebrow:'ਨਵੀਆਂ ਸੇਵਾਵਾਂ',
    recentTitle:'ਡਾਇਰੈਕਟਰੀ ਵਿੱਚ ਨਵੇਂ', exploreEyebrow:'ਹੋਰ ਵੇਖੋ', exploreTitle:'ਹੋਰ ਸੇਵਾਵਾਂ ਖੋਜੋ',
    pointLocal:'ਸਥਾਨਕ ਲੋਕ ਲੱਭੋ', pointLocalText:'ਗੁਰੂਗ੍ਰਾਮ ਦੇ ਇਲਾਕਿਆਂ ਵਿੱਚ ਸੇਵਾਵਾਂ ਲੱਭੋ।',
    pointDetails:'ਸਪਸ਼ਟ ਅਤੇ ਲਾਭਦਾਇਕ ਜਾਣਕਾਰੀ', pointDetailsText:'ਸੇਵਾ, ਸਮਾਂ ਅਤੇ ਉਪਲਬਧਤਾ ਇਕੱਠੇ ਵੇਖੋ।',
    pointPrivacy:'ਤੁਹਾਡੀ ਨਿੱਜਤਾ ਤੁਹਾਡੀ ਮਰਜ਼ੀ', pointPrivacyText:'ਸੰਪਰਕ ਸਿਰਫ਼ ਸਪਸ਼ਟ ਇਜਾਜ਼ਤ ਨਾਲ ਦਿਖੇਗਾ।',
    communityEyebrow:'ਭਾਈਚਾਰੇ ਦੀ ਰਾਇ', recentFeedback:'ਗਾਹਕਾਂ ਦੀਆਂ ਨਵੀਆਂ ਸਮੀਖਿਆਵਾਂ',
    founderRole:'ਸੰਸਥਾਪਕ', contactConsentShort:'ਸੰਪਰਕ ਸਿਰਫ਼ ਇਜਾਜ਼ਤ ਨਾਲ',
    speechUnavailable:'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਣ ਦੀ ਸਹੂਲਤ ਉਪਲਬਧ ਨਹੀਂ।',
    reviewCount:'ਸਮੀਖਿਆਵਾਂ', ratingNone:'ਹਾਲੇ ਕੋਈ ਗਾਹਕ ਰੇਟਿੰਗ ਨਹੀਂ', reviewPending:'ਸਮੀਖਿਆ ਬਾਕੀ',
    demo:'ਉਦਾਹਰਨ ਪ੍ਰੋਫ਼ਾਈਲ', sampleDisclosure:'ਉਦਾਹਰਨ ਪ੍ਰੋਫ਼ਾਈਲ · ਅਸਲ ਰਜਿਸਟਰਡ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਨਹੀਂ',
    demoContactNotice:'ਸਿਰਫ਼ ਡੈਮੋ ਨਮੂਨੇ—ਅਸਲੀ ਨਹੀਂ। ਕਾਲ ਜਾਂ ਈਮੇਲ ਨਾ ਕਰੋ।',
    clearFilters:'ਫਿਲਟਰ ਸਾਫ਼ ਕਰੋ', myFavourites:'ਮੇਰੇ ਮਨਪਸੰਦ',
    businessEyebrow:'ਜ਼ਿੰਮੇਵਾਰੀ ਨਾਲ ਵਿਕਾਸ', featuredListings:'ਚੁਣੀਆਂ ਲਿਸਟਿੰਗਾਂ',
    optionalVisibility:'ਵਿਕਲਪਿਕ ਦਿੱਖ', localAds:'ਸਥਾਨਕ ਇਸ਼ਤਿਹਾਰ',
    storyText:'ServiceHub ਲੋਕਾਂ ਨੂੰ ਆਪਣੇ ਨੇੜੇ ਦੇ ਹੁਨਰਮੰਦ, ਸੁਤੰਤਰ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਨੂੰ ਲੱਭਣ ਵਿੱਚ ਮਦਦ ਕਰਨ ਲਈ ਬਣਾਇਆ ਜਾ ਰਿਹਾ ਹੈ, ਖ਼ਾਸ ਕਰਕੇ ਉਹਨਾਂ ਨੂੰ ਜਿਨ੍ਹਾਂ ਦੀ ਆਨਲਾਈਨ ਮੌਜੂਦਗੀ ਨਹੀਂ। ਸ਼ੁਰੂਆਤ ਗੁਰੂਗ੍ਰਾਮ, ਹਰਿਆਣਾ ਤੋਂ ਹੈ।',
    missionText:'ਸਥਾਨਕ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਨੂੰ ਲੱਭਣਾ ਆਸਾਨ ਅਤੇ ਸੁਲਭ ਬਣਾਉਣਾ।',
    visionText:'ਸਥਾਨਕ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਨੂੰ ਲੱਭਣ ਅਤੇ ਜੁੜਨ ਲਈ ਭਰੋਸੇਯੋਗ ਥਾਂ।',
    whyText:'ਸੁਤੰਤਰ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਸਾਡੇ ਇਲਾਕਿਆਂ ਨੂੰ ਚਲਾਉਣ ਵਿੱਚ ਅਹਿਮ ਹਨ। ਅਸੀਂ ਸਪਸ਼ਟ ਜਾਣਕਾਰੀ ਨਾਲ ਉਨ੍ਹਾਂ ਨੂੰ ਲੱਭਣਾ ਆਸਾਨ ਬਣਾਉਂਦੇ ਹਾਂ।',
  },
  ur: {
    tagline:'لوگوں کو مقامی خدمات سے جوڑنا۔',
    sectionPrompt:'آپ کو کیا چاہیے؟', findPromoKicker:'گڑگاؤں میں', findPromoTitle:'اپنی ضرورت کی مقامی خدمت تلاش کریں',
    providerPromoKicker:'مقامی خدمت فراہم کنندگان کے لیے', providerPromoTitle:'اپنے محلے کو اپنی خدمت سے روشناس کرائیں',
    factCategories:'خدمات کی اقسام', factRegistration:'بنیادی رجسٹریشن', factLaunch:'ابتدائی علاقہ', factFree:'مفت',
    featuredEyebrow:'نمایاں خدمات', featuredTitle:'ایک نظر ڈالیں', recentEyebrow:'نئی خدمات',
    recentTitle:'ڈائریکٹری میں نئی', exploreEyebrow:'مزید دیکھیں', exploreTitle:'مزید خدمات دریافت کریں',
    pointLocal:'مقامی لوگوں کو تلاش کریں', pointLocalText:'گڑگاؤں کے محلوں میں خدمات تلاش کریں۔',
    pointDetails:'واضح اور مفید تفصیلات', pointDetailsText:'خدمات، اوقات اور دستیابی ایک نظر میں دیکھیں۔',
    pointPrivacy:'آپ کی مرضی، آپ کی رازداری', pointPrivacyText:'رابطہ صرف واضح اجازت کے بعد دکھایا جاتا ہے۔',
    communityEyebrow:'کمیونٹی کی رائے', recentFeedback:'گاہکوں کے حالیہ جائزے',
    founderRole:'بانی', contactConsentShort:'رابطہ صرف اجازت سے',
    speechUnavailable:'اس براؤزر میں متن سنانے کی سہولت دستیاب نہیں۔',
    reviewCount:'جائزے', ratingNone:'ابھی کوئی گاہک کی درجہ بندی نہیں', reviewPending:'جائزہ زیر التوا',
    demo:'مثالی پروفائل', sampleDisclosure:'مثالی پروفائل · حقیقی رجسٹرڈ فراہم کنندہ نہیں',
    demoContactNotice:'صرف ڈیمو نمونے—حقیقی نہیں۔ کال یا ای میل نہ کریں۔',
    clearFilters:'فلٹر صاف کریں', myFavourites:'پسندیدہ',
    businessEyebrow:'ذمہ داری کے ساتھ ترقی', featuredListings:'نمایاں فہرستیں',
    optionalVisibility:'اختیاری نمایاں جگہ', localAds:'مقامی اشتہارات',
    storyText:'ServiceHub لوگوں کو اپنے آس پاس کے ہنرمند، خود مختار خدمت فراہم کنندگان تلاش کرنے میں مدد دینے کے لیے بنایا جا رہا ہے، خاص طور پر وہ لوگ جن کی آن لائن موجودگی نہیں۔ آغاز گڑگاؤں، ہریانہ سے ہے۔',
    missionText:'مقامی خدمت فراہم کنندگان کی تلاش کو آسان اور قابل رسائی بنانا۔',
    visionText:'مقامی خدمت فراہم کنندگان کو تلاش کرنے اور رابطہ کرنے کی قابل اعتماد جگہ۔',
    whyText:'آزاد خدمت فراہم کنندگان ہمارے محلوں کو بہتر بناتے ہیں۔ ہم واضح معلومات کے ساتھ انہیں تلاش کرنا آسان بناتے ہیں۔',
  },
  gu: {
    sectionPrompt:'તમને શું જોઈએ છે?',
    findPromoKicker:'ગુરુગ્રામમાં', findPromoTitle:'તમારી જરૂરિયાતની સ્થાનિક સેવા શોધો',
    providerPromoKicker:'સ્થાનિક સેવા પ્રદાતાઓ માટે', providerPromoTitle:'તમારા વિસ્તારને તમારી સેવા વિશે જણાવો',
    factCategories:'સેવાની શ્રેણીઓ', factRegistration:'મૂળભૂત નોંધણી', factLaunch:'શરૂઆતનું સ્થળ', factFree:'મફત',
    featuredEyebrow:'પસંદગીની સેવાઓ', featuredTitle:'એક નજર નાખો', recentEyebrow:'નવી સેવાઓ',
    recentTitle:'ડિરેક્ટરીમાં નવી', exploreEyebrow:'વધુ જુઓ', exploreTitle:'વધુ સેવાઓ શોધો',
    pointLocal:'સ્થાનિક લોકોને શોધો', pointLocalText:'ગુરુગ્રામના વિસ્તારોમાં સેવાઓ શોધો.',
    pointDetails:'સ્પષ્ટ અને ઉપયોગી વિગતો', pointDetailsText:'સેવા, સમય અને ઉપલબ્ધતા એક નજરે જુઓ.',
    pointPrivacy:'તમારી પસંદગી, તમારી ગોપનીયતા', pointPrivacyText:'સંપર્કની વિગતો સ્પષ્ટ સંમતિથી જ દેખાય છે.',
    communityEyebrow:'સમુદાયનો પ્રતિસાદ', recentFeedback:'તાજેતરના ગ્રાહક પ્રતિસાદ',
    founderRole:'સ્થાપક', contactConsentShort:'સંપર્ક ફક્ત સંમતિથી',
    speechUnavailable:'આ બ્રાઉઝરમાં લખાણ વાંચવાની સુવિધા ઉપલબ્ધ નથી.',
    reviewCount:'સમીક્ષાઓ', ratingNone:'હજુ સુધી કોઈ ગ્રાહક રેટિંગ નથી', reviewPending:'સમીક્ષા બાકી',
    demo:'નમૂના પ્રોફાઇલ', sampleDisclosure:'ઉદાહરણ પ્રોફાઇલ · વાસ્તવિક નોંધાયેલ સેવા પ્રદાતા નથી',
    demoContactNotice:'માત્ર ડેમો નમૂનાઓ—વાસ્તવિક નથી. કૉલ કે ઈમેઇલ ન કરો.',
    clearFilters:'ફિલ્ટર સાફ કરો', myFavourites:'મનપસંદ',
    businessEyebrow:'જવાબદારીપૂર્વક વિકાસ', featuredListings:'વિશેષ સૂચિઓ',
    optionalVisibility:'વૈકલ્પિક દૃશ્યતા', localAds:'સ્થાનિક જાહેરાતો',
  },
  bn: {
    sectionPrompt:'আপনার কী দরকার?',
    findPromoKicker:'গুরগাঁওয়ে', findPromoTitle:'আপনার প্রয়োজনীয় স্থানীয় পরিষেবা খুঁজুন',
    providerPromoKicker:'স্থানীয় পরিষেবা প্রদানকারীদের জন্য', providerPromoTitle:'আপনার এলাকার মানুষকে আপনার পরিষেবার কথা জানান',
    factCategories:'পরিষেবার বিভাগ', factRegistration:'মৌলিক নিবন্ধন', factLaunch:'প্রাথমিক এলাকা', factFree:'বিনামূল্যে',
    featuredEyebrow:'নির্বাচিত পরিষেবা', featuredTitle:'আরও কাছ থেকে দেখুন', recentEyebrow:'নতুন পরিষেবা',
    recentTitle:'ডিরেক্টরিতে নতুন', exploreEyebrow:'আরও দেখুন', exploreTitle:'আরও পরিষেবা খুঁজুন',
    pointLocal:'স্থানীয় মানুষ খুঁজুন', pointLocalText:'গুরগাঁওয়ের এলাকায় পরিষেবা খুঁজুন।',
    pointDetails:'স্পষ্ট ও প্রয়োজনীয় তথ্য', pointDetailsText:'পরিষেবা, সময় ও উপলভ্যতা এক নজরে দেখুন।',
    pointPrivacy:'আপনার পছন্দ, আপনার গোপনীয়তা', pointPrivacyText:'স্পষ্ট অনুমতি থাকলেই যোগাযোগের তথ্য দেখা যায়।',
    communityEyebrow:'সম্প্রদায়ের মতামত', recentFeedback:'সাম্প্রতিক গ্রাহক পর্যালোচনা',
    founderRole:'প্রতিষ্ঠাতা', contactConsentShort:'অনুমতি সাপেক্ষে যোগাযোগ',
    speechUnavailable:'এই ব্রাউজারে লেখা পড়ে শোনানোর সুবিধা নেই।',
    reviewCount:'পর্যালোচনা', ratingNone:'এখনও কোনো গ্রাহক রেটিং নেই', reviewPending:'পর্যালোচনা বাকি',
    demo:'নমুনা প্রোফাইল', sampleDisclosure:'উদাহরণ প্রোফাইল · প্রকৃত নিবন্ধিত পরিষেবা প্রদানকারী নন',
    demoContactNotice:'শুধু ডেমো নমুনা—আসল নয়। কল বা ইমেল করবেন না।',
    clearFilters:'ফিল্টার মুছুন', myFavourites:'আমার পছন্দ',
    businessEyebrow:'দায়িত্বশীলভাবে এগিয়ে চলা', featuredListings:'বিশেষ তালিকা',
    optionalVisibility:'ঐচ্ছিক দৃশ্যমানতা', localAds:'স্থানীয় বিজ্ঞাপন',
  },
  mr: {
    sectionPrompt:'तुम्हाला काय हवे आहे?',
    findPromoKicker:'गुरुग्राममध्ये', findPromoTitle:'तुमच्या गरजेची स्थानिक सेवा शोधा',
    providerPromoKicker:'स्थानिक सेवा प्रदात्यांसाठी', providerPromoTitle:'तुमच्या परिसराला तुमच्या सेवेची माहिती द्या',
    factCategories:'सेवा प्रकार', factRegistration:'मूलभूत नोंदणी', factLaunch:'सुरुवातीचे ठिकाण', factFree:'विनामूल्य',
    featuredEyebrow:'निवडक सेवा', featuredTitle:'जवळून पाहा', recentEyebrow:'नवीन सेवा',
    recentTitle:'डिरेक्टरीमध्ये नवीन', exploreEyebrow:'अधिक पाहा', exploreTitle:'अधिक सेवा शोधा',
    pointLocal:'स्थानिक लोक शोधा', pointLocalText:'गुरुग्राम परिसरातील सेवा शोधा.',
    pointDetails:'स्पष्ट आणि उपयुक्त तपशील', pointDetailsText:'सेवा, वेळ आणि उपलब्धता एकाच ठिकाणी पाहा.',
    pointPrivacy:'तुमची निवड, तुमची गोपनीयता', pointPrivacyText:'स्पष्ट परवानगी असल्यासच संपर्क तपशील दिसतात.',
    communityEyebrow:'समुदायाचा अभिप्राय', recentFeedback:'अलीकडील ग्राहक अभिप्राय',
    founderRole:'संस्थापक', contactConsentShort:'परवानगीनेच संपर्क',
    speechUnavailable:'या ब्राउझरमध्ये मजकूर ऐकण्याची सुविधा उपलब्ध नाही.',
    reviewCount:'अभिप्राय', ratingNone:'अजून ग्राहकांचे रेटिंग नाही', reviewPending:'अभिप्राय प्रलंबित',
    demo:'नमुना प्रोफाइल', sampleDisclosure:'उदाहरण प्रोफाइल · वास्तविक नोंदणीकृत सेवा प्रदाता नाही',
    demoContactNotice:'फक्त डेमो नमुने—खरे नाहीत. कॉल किंवा ईमेल करू नका.',
    clearFilters:'फिल्टर साफ करा', myFavourites:'माझे आवडते',
    businessEyebrow:'जबाबदारीने वाढण्याची दिशा', featuredListings:'ठळक नोंदी',
    optionalVisibility:'पर्यायी दृश्यता', localAds:'स्थानिक जाहिराती',
  },
  ta: {
    sectionPrompt:'உங்களுக்கு என்ன தேவை?',
    findPromoKicker:'குருகிராமில்', findPromoTitle:'உங்களுக்குத் தேவையான உள்ளூர் சேவையைக் கண்டறியுங்கள்',
    providerPromoKicker:'உள்ளூர் சேவை வழங்குநர்களுக்கு', providerPromoTitle:'உங்கள் சேவையை அக்கம்பக்கத்தினரிடம் அறிமுகப்படுத்துங்கள்',
    factCategories:'சேவை வகைகள்', factRegistration:'அடிப்படைப் பதிவு', factLaunch:'தொடக்கப் பகுதி', factFree:'இலவசம்',
    featuredEyebrow:'சிறப்புத் தேர்வுகள்', featuredTitle:'அருகில் பாருங்கள்', recentEyebrow:'புதிய சேவைகள்',
    recentTitle:'பட்டியலில் புதிதாக', exploreEyebrow:'மேலும் பாருங்கள்', exploreTitle:'மேலும் சேவைகளைக் கண்டறியுங்கள்',
    pointLocal:'உள்ளூர் நபர்களைக் கண்டறியுங்கள்', pointLocalText:'குருகிராம் பகுதிகளில் சேவைகளைத் தேடுங்கள்.',
    pointDetails:'தெளிவான பயனுள்ள விவரங்கள்', pointDetailsText:'சேவை, நேரம் மற்றும் கிடைக்கும் நிலையை ஒரே பார்வையில் பாருங்கள்.',
    pointPrivacy:'உங்கள் விருப்பம், உங்கள் தனியுரிமை', pointPrivacyText:'வெளிப்படையான அனுமதி இருந்தால் மட்டுமே தொடர்பு விவரங்கள் காட்டப்படும்.',
    communityEyebrow:'சமூக கருத்து', recentFeedback:'சமீபத்திய வாடிக்கையாளர் கருத்துகள்',
    founderRole:'நிறுவனர்', contactConsentShort:'அனுமதியுடன் தொடர்பு',
    speechUnavailable:'இந்த உலாவியில் உரையைப் படித்துக் கேட்கும் வசதி இல்லை.',
    reviewCount:'மதிப்புரைகள்', ratingNone:'வாடிக்கையாளர் மதிப்பீடுகள் இன்னும் இல்லை', reviewPending:'மதிப்புரை நிலுவையில்',
    demo:'மாதிரி சுயவிவரம்', sampleDisclosure:'எடுத்துக்காட்டு சுயவிவரம் · உண்மையான பதிவு செய்த வழங்குநர் அல்ல',
    demoContactNotice:'டெமோ மாதிரிகள் மட்டும்—உண்மையானவை அல்ல. அழைக்கவோ மின்னஞ்சல் செய்யவோ வேண்டாம்.',
    clearFilters:'வடிகட்டிகளை அழிக்கவும்', myFavourites:'விருப்பமானவை',
    businessEyebrow:'பொறுப்புடன் வளர்வோம்', featuredListings:'சிறப்புப் பட்டியல்கள்',
    optionalVisibility:'விருப்பத் தெரிவுநிலை', localAds:'உள்ளூர் விளம்பரங்கள்',
  },
  te: {
    sectionPrompt:'మీకు ఏమి కావాలి?',
    findPromoKicker:'గురుగ్రామ్‌లో', findPromoTitle:'మీకు అవసరమైన స్థానిక సేవను కనుగొనండి',
    providerPromoKicker:'స్థానిక సేవా ప్రదాతల కోసం', providerPromoTitle:'మీ సేవ గురించి మీ పరిసరాలకు తెలియజేయండి',
    factCategories:'సేవా విభాగాలు', factRegistration:'ప్రాథమిక నమోదు', factLaunch:'ప్రారంభ ప్రాంతం', factFree:'ఉచితం',
    featuredEyebrow:'ఎంపిక చేసిన సేవలు', featuredTitle:'దగ్గరగా చూడండి', recentEyebrow:'కొత్త సేవలు',
    recentTitle:'డైరెక్టరీలో కొత్తవి', exploreEyebrow:'మరిన్ని చూడండి', exploreTitle:'మరిన్ని సేవలను అన్వేషించండి',
    pointLocal:'స్థానిక వ్యక్తులను కనుగొనండి', pointLocalText:'గురుగ్రామ్ పరిసరాల్లో సేవలను కనుగొనండి.',
    pointDetails:'స్పష్టమైన ఉపయోగకరమైన వివరాలు', pointDetailsText:'సేవలు, వేళలు మరియు లభ్యతను ఒకేచోట చూడండి.',
    pointPrivacy:'మీ ఎంపిక, మీ గోప్యత', pointPrivacyText:'స్పష్టమైన అనుమతి ఉన్నప్పుడే సంప్రదింపు వివరాలు కనిపిస్తాయి.',
    communityEyebrow:'సమాజ అభిప్రాయం', recentFeedback:'ఇటీవలి వినియోగదారుల అభిప్రాయాలు',
    founderRole:'వ్యవస్థాపకుడు', contactConsentShort:'అనుమతితో మాత్రమే సంప్రదించండి',
    speechUnavailable:'ఈ బ్రౌజర్‌లో వచనాన్ని చదివి వినిపించే సదుపాయం లేదు.',
    reviewCount:'సమీక్షలు', ratingNone:'ఇంకా వినియోగదారుల రేటింగ్‌లు లేవు', reviewPending:'సమీక్ష పెండింగ్‌లో ఉంది',
    demo:'ఉదాహరణ ప్రొఫైల్', sampleDisclosure:'ఉదాహరణ ప్రొఫైల్ · నిజమైన నమోదిత సేవా ప్రదాత కాదు',
    demoContactNotice:'డెమో నమూనాలు మాత్రమే—నిజమైనవి కావు. కాల్ లేదా ఇమెయిల్ చేయవద్దు.',
    clearFilters:'ఫిల్టర్‌లను తొలగించండి', myFavourites:'నాకు ఇష్టమైనవి',
    businessEyebrow:'బాధ్యతాయుతంగా అభివృద్ధి', featuredListings:'ప్రత్యేక జాబితాలు',
    optionalVisibility:'ఐచ్ఛిక ప్రాధాన్యత', localAds:'స్థానిక ప్రకటనలు',
  },
}
const localizedSections = {
  pa: {
    storyText:'ServiceHub ਲੋਕਾਂ ਨੂੰ ਆਪਣੇ ਆਲੇ-ਦੁਆਲੇ ਦੇ ਹੁਨਰਮੰਦ, ਸੁਤੰਤਰ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਨੂੰ ਲੱਭਣ ਵਿੱਚ ਮਦਦ ਕਰਨ ਲਈ ਬਣਾਇਆ ਜਾ ਰਿਹਾ ਹੈ, ਖ਼ਾਸ ਕਰਕੇ ਉਹਨਾਂ ਨੂੰ ਜਿਨ੍ਹਾਂ ਦੀ ਆਨਲਾਈਨ ਮੌਜੂਦਗੀ ਨਹੀਂ। ਸ਼ੁਰੂਆਤ ਗੁਰੂਗ੍ਰਾਮ, ਹਰਿਆਣਾ ਤੋਂ ਹੈ।',
    missionText:'ਸਥਾਨਕ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਨੂੰ ਲੱਭਣਾ ਆਸਾਨ ਅਤੇ ਸੁਲਭ ਬਣਾਉਣਾ।', visionText:'ਸਥਾਨਕ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਨੂੰ ਲੱਭਣ ਅਤੇ ਜੁੜਨ ਲਈ ਭਰੋਸੇਯੋਗ ਥਾਂ।',
    step1:'ਆਪਣੀ ਲੋੜ ਦੱਸੋ',step1Text:'ਸੇਵਾ ਲੱਭੋ ਜਾਂ ਸ਼੍ਰੇਣੀਆਂ ਵੇਖੋ।',step2:'ਸਥਾਨਕ ਸੇਵਾ ਚੁਣੋ',step2Text:'ਸੇਵਾ, ਇਲਾਕਾ ਅਤੇ ਉਪਲਬਧਤਾ ਵੇਖੋ।',step3:'ਭਰੋਸੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ',step3Text:'ਸੰਪਰਕ ਸਿਰਫ਼ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਦੀ ਇਜਾਜ਼ਤ ਨਾਲ ਦਿਖੇਗਾ।',
    reviewsText:'ਇੱਥੇ ਫੀਡਬੈਕ ਪੜ੍ਹੋ ਜਾਂ ਹੇਠਾਂ ਸਮੀਖਿਆ ਲਿਖੋ। ਡੈਮੋ ਉਦਾਹਰਨਾਂ ਚਿੰਨ੍ਹਿਤ ਹਨ; ਅਸਲੀ ਫੀਡਬੈਕ ਮਨਜ਼ੂਰੀ ਤੋਂ ਬਾਅਦ ਦਿਖੇਗਾ।',
    freeText:'ਆਪਣੀ ਸਥਾਨਕ ਸੇਵਾ ਮੁਫ਼ਤ ਦਰਜ ਕਰੋ। ਭਵਿੱਖ ਵਿੱਚ ਸਥਾਨਕ ਇਸ਼ਤਿਹਾਰ ਅਤੇ ਕਾਰੋਬਾਰੀ ਸਹਿਯੋਗ ਪਲੇਟਫਾਰਮ ਦੀ ਮਦਦ ਕਰ ਸਕਦੇ ਹਨ।',
    faqTitle:'ਆਮ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ',faq1:'ਕੀ ਇੱਥੇ ਦਿੱਤੇ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਅਸਲੀ ਹਨ?',faq1a:'ਕੁਝ ਸ਼ੁਰੂਆਤੀ ਪ੍ਰੋਫ਼ਾਈਲ ਸਿਰਫ਼ ਉਦਾਹਰਨ ਹਨ, ਅਸਲੀ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨਹੀਂ। ਟੀਮ ਦੀ ਜਾਂਚ ਤੋਂ ਬਾਅਦ ਹੀ ਕਿਸੇ ਲਿਸਟਿੰਗ ਨੂੰ ਸਮੀਖਿਆ ਕੀਤੀ ਕਿਹਾ ਜਾਂਦਾ ਹੈ।',
    faq2:'ਕੀ ਮੈਨੂੰ ਫ਼ੋਨ ਨੰਬਰ ਦਿਖੇਗਾ?',faq2a:'ਸਿਰਫ਼ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਦੀ ਸਪਸ਼ਟ ਇਜਾਜ਼ਤ ਨਾਲ। ਡੈਮੋ ਪ੍ਰੋਫ਼ਾਈਲਾਂ ਵਿੱਚ ਅਸਲੀ ਸੰਪਰਕ ਦੀ ਥਾਂ ਸਾਫ਼ ਦਰਸਾਏ ਗਏ ਨਾ-ਚੱਲਣ ਵਾਲੇ ਨਮੂਨੇ ਹਨ।',
    faq3:'ਆਪਣੇ ਨੇੜੇ ਸੇਵਾ ਕਿਵੇਂ ਲੱਭਾਂ?',faq3a:'GPS ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ; ਜਿਨ੍ਹਾਂ ਸੇਵਾ ਪ੍ਰਦਾਤਾਵਾਂ ਨੇ ਆਪਣਾ ਸੇਵਾ-ਟਿਕਾਣਾ ਸਾਂਝਾ ਕੀਤਾ ਹੈ, ਉਹ ਦੂਰੀ ਅਨੁਸਾਰ ਪਹਿਲਾਂ ਆਉਣਗੇ। ਬਾਕੀ ਸੂਚੀਆਂ ਵੀ ਰਹਿਣਗੀਆਂ।',
    faq4:'ਕੀ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਮੁਫ਼ਤ ਹੈ?',faq4a:'ਹਾਂ, ਮੁੱਢਲੀ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਮੁਫ਼ਤ ਹੈ। ਭਵਿੱਖ ਦੀ ਵਿਸ਼ੇਸ਼ ਦਿੱਖ ਵਿਕਲਪਿਕ ਰਹੇਗੀ।',
    faq5:'ਸਮੀਖਿਆ ਅਤੇ ਜਾਂਚ ਕਿਵੇਂ ਹੁੰਦੀ ਹੈ?',faq5a:'ਗਾਹਕ ਫੀਡਬੈਕ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚਿਆ ਜਾਂਦਾ ਹੈ। ਡੈਮੋ ਉਦਾਹਰਨਾਂ ਅਸਲੀ ਸਮੀਖਿਆਵਾਂ ਨਹੀਂ ਹਨ ਅਤੇ ਸਪਸ਼ਟ ਤੌਰ ਤੇ ਚਿੰਨ੍ਹਿਤ ਹਨ।',
    faq6:'ਕਿਹੜੀਆਂ ਭਾਸ਼ਾਵਾਂ ਉਪਲਬਧ ਹਨ?',faq6a:'ਅੰਗਰੇਜ਼ੀ, ਹਿੰਦੀ, ਪੰਜਾਬੀ, ਉਰਦੂ, ਗੁਜਰਾਤੀ, ਬੰਗਾਲੀ, ਮਰਾਠੀ, ਤਮਿਲ ਜਾਂ ਤੇਲਗੂ ਚੁਣੋ।',
    faq7:'ਵੈਂਡਰ ਵਜੋਂ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਭੇਜਣ ਤੋਂ ਬਾਅਦ ਕੀ ਹੁੰਦਾ ਹੈ?',faq7a:'ਟੀਮ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਦੀ ਜਾਂਚ ਕਰਦੀ ਹੈ। ਮਨਜ਼ੂਰੀ ਅਤੇ ਤੁਹਾਡੀ ਸਹਿਮਤੀ ਤੋਂ ਬਾਅਦ ਹੀ ਪ੍ਰੋਫ਼ਾਈਲ ਪ੍ਰਕਾਸ਼ਿਤ ਹੁੰਦੀ ਹੈ।',
    faq8:'ਕੀ ServiceHub ਰਾਹੀਂ ਬੁਕਿੰਗ ਜਾਂ ਭੁਗਤਾਨ ਕਰ ਸਕਦੇ ਹਾਂ?',faq8a:'ServiceHub ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਲੱਭਣ ਅਤੇ ਸੰਪਰਕ ਕਰਨ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ। ਬੁਕਿੰਗ ਅਤੇ ਭੁਗਤਾਨ ਸਿੱਧੇ ਪ੍ਰਦਾਤਾ ਨਾਲ ਕਰੋ।',
    faq9:'ਗਲਤ ਲਿਸਟਿੰਗ ਜਾਣਕਾਰੀ ਦੀ ਰਿਪੋਰਟ ਕਿਵੇਂ ਕਰਾਂ?',faq9a:'ਪ੍ਰੋਫ਼ਾਈਲ ਖੋਲ੍ਹੋ ਅਤੇ “Report listing” ਚੁਣੋ। ਟੀਮ ਰਿਪੋਰਟ ਦੀ ਜਾਂਚ ਕਰੇਗੀ।',
    faq10:'ਕੀ ਪ੍ਰਦਾਤਾ ਦੀ ਉਪਲਬਧਤਾ ਦੀ ਗਾਰੰਟੀ ਹੈ?',faq10a:'ਉਪਲਬਧਤਾ ਬਦਲ ਸਕਦੀ ਹੈ। ਮਿਲਣ ਦਾ ਸਮਾਂ ਅਤੇ ਸੇਵਾ ਸਿੱਧੇ ਪ੍ਰਦਾਤਾ ਨਾਲ ਪੱਕੀ ਕਰੋ।',
  },
  ur: {
    storyText:'ServiceHub لوگوں کو اپنے آس پاس کے ہنرمند، خود مختار خدمت فراہم کنندگان تلاش کرنے میں مدد دینے کے لیے بنایا جا رہا ہے، خاص طور پر وہ لوگ جن کی آن لائن موجودگی نہیں۔ آغاز گڑگاؤں، ہریانہ سے ہے۔',
    missionText:'مقامی خدمت فراہم کنندگان کی تلاش کو آسان اور قابل رسائی بنانا۔',visionText:'مقامی خدمت فراہم کنندگان کو تلاش کرنے اور رابطہ کرنے کی قابل اعتماد جگہ۔',
    step1:'اپنی ضرورت بتائیں',step1Text:'سروس تلاش کریں یا اقسام دیکھیں۔',step2:'مقامی فراہم کنندہ چنیں',step2Text:'سروس، علاقہ اور دستیابی دیکھیں۔',step3:'اعتماد سے رابطہ کریں',step3Text:'رابطہ صرف فراہم کنندہ کی اجازت سے دکھایا جائے گا۔',
    reviewsText:'یہاں رائے پڑھیں یا نیچے جائزہ لکھیں۔ ڈیمو مثالیں نشان زد ہیں؛ حقیقی رائے منظوری کے بعد دکھائی جائے گی۔',
    freeText:'اپنی مقامی خدمت مفت درج کریں۔ مستقبل میں مقامی اشتہارات اور کاروباری تعاون پلیٹ فارم کی معاونت کر سکتے ہیں۔',
    faqTitle:'سوالات کے جوابات',faq1:'کیا یہاں کے فراہم کنندگان حقیقی ہیں؟',faq1a:'ابتدائی چند پروفائل صرف مثالیں ہیں، حقیقی رجسٹریشن نہیں۔ ٹیم کی جانچ کے بعد ہی کسی فہرست کو جائزہ شدہ کہا جاتا ہے۔',
    faq2:'کیا فون نمبر دکھائی دے گا؟',faq2a:'صرف فراہم کنندہ کی واضح اجازت سے۔ ڈیمو پروفائلز میں اصل رابطے کے بجائے واضح طور پر نشان زد غیر فعال نمونے دکھائے جاتے ہیں۔',
    faq3:'اپنے قریب سروس کیسے تلاش کروں؟',faq3a:'GPS کی اجازت دیں؛ جن فراہم کنندگان نے سروس کی جگہ شیئر کی ہے وہ فاصلے کے مطابق پہلے آئیں گے۔ باقی فہرستیں بھی دکھائی دیں گی۔',
    faq4:'کیا رجسٹریشن مفت ہے؟',faq4a:'جی ہاں، بنیادی رجسٹریشن مفت ہے۔ مستقبل کی نمایاں جگہ اختیاری ہوگی۔',
    faq5:'جائزے اور تصدیق کیسے ہوتی ہے؟',faq5a:'گاہک کی رائے دکھانے سے پہلے اس کا جائزہ لیا جاتا ہے۔ ڈیمو مثالیں حقیقی جائزے نہیں اور واضح طور پر نشان زد ہیں۔',
    faq6:'کون سی زبانیں دستیاب ہیں؟',faq6a:'انگریزی، ہندی، پنجابی، اردو، گجراتی، بنگالی، مراٹھی، تمل یا تیلگو منتخب کریں۔',
    faq7:'وینڈر رجسٹریشن جمع کرانے کے بعد کیا ہوتا ہے؟',faq7a:'ٹیم آپ کی معلومات کا جائزہ لیتی ہے۔ منظوری اور آپ کی رضامندی کے بعد ہی پروفائل شائع ہوتی ہے۔',
    faq8:'کیا ServiceHub کے ذریعے بکنگ یا ادائیگی ہو سکتی ہے؟',faq8a:'ServiceHub فراہم کنندگان کو تلاش اور ان سے رابطہ کرنے میں مدد دیتا ہے۔ بکنگ اور ادائیگی براہ راست فراہم کنندہ سے کریں۔',
    faq9:'غلط فہرستی معلومات کی رپورٹ کیسے کریں؟',faq9a:'فراہم کنندہ کا پروفائل کھولیں اور “Report listing” منتخب کریں۔ ٹیم رپورٹ کا جائزہ لے گی۔',
    faq10:'کیا فراہم کنندہ کی دستیابی یقینی ہے؟',faq10a:'دستیابی بدل سکتی ہے۔ وقت اور خدمت کی تفصیلات براہ راست فراہم کنندہ سے طے کریں۔',
  },
  gu: {
    storyText:'ServiceHub લોકોને આસપાસના કુશળ સ્વતંત્ર સેવા પ્રદાતાઓ શોધવામાં મદદ કરવા માટે બનાવવામાં આવી રહ્યું છે, ખાસ કરીને જેમની ઓનલાઈન હાજરી નથી. શરૂઆત ગુરુગ્રામ, હરિયાણાથી છે.',
    missionText:'સ્થાનિક સેવા પ્રદાતાઓ શોધવાનું સરળ અને સુલભ બનાવવું.',visionText:'સ્થાનિક સેવા પ્રદાતાઓને શોધવા અને જોડાવા માટે વિશ્વસનીય સ્થળ.',
    step1:'તમારી જરૂરિયાત જણાવો',step1Text:'સેવા શોધો અથવા શ્રેણીઓ જુઓ.',step2:'સ્થાનિક સેવા પસંદ કરો',step2Text:'સેવા, વિસ્તાર અને ઉપલબ્ધતા જુઓ.',step3:'વિશ્વાસથી સંપર્ક કરો',step3Text:'સંપર્કની વિગતો પ્રદાતાની મંજૂરીથી જ દેખાશે.',
    reviewsText:'અહીં પ્રતિસાદ વાંચો અથવા નીચે સમીક્ષા લખો. ડેમો ઉદાહરણો ચિહ્નિત છે; વાસ્તવિક પ્રતિસાદ મંજૂરી પછી દેખાશે.',
    freeText:'તમારી સ્થાનિક સેવા મફતમાં નોંધાવો. ભવિષ્યમાં સ્થાનિક જાહેરાતો અને વ્યવસાયિક સહયોગ પ્લેટફોર્મને સહાય આપી શકે છે.',
    faqTitle:'તમારા પ્રશ્નોના જવાબ',faq1:'શું અહીંના પ્રદાતાઓ વાસ્તવિક છે?',faq1a:'કેટલીક શરૂઆતની પ્રોફાઇલ ઉદાહરણ છે, વાસ્તવિક નોંધણી નથી. ટીમ તપાસે પછી જ યાદીને સમીક્ષિત કહેવાય છે.',
    faq2:'શું ફોન નંબર દેખાશે?',faq2a:'માત્ર સેવા પ્રદાતાની સ્પષ્ટ મંજૂરીથી. ડેમો પ્રોફાઇલમાં વાસ્તવિક સંપર્કને બદલે સ્પષ્ટ રીતે દર્શાવેલા બિનકાર્યકારી નમૂનાઓ છે.',
    faq3:'મારી નજીકની સેવા કેવી રીતે શોધું?',faq3a:'GPSની મંજૂરી આપો; સેવા-સ્થાન શેર કરનારા પ્રદાતાઓ અંતર પ્રમાણે પહેલાં દેખાશે. બાકીની યાદી પણ રહેશે.',
    faq4:'નોંધણી મફત છે?',faq4a:'હા, મૂળભૂત નોંધણી મફત છે. ભવિષ્યમાં વિશેષ સ્થાન વૈકલ્પિક રહેશે.',
    faq5:'સમીક્ષા અને ચકાસણી કેવી રીતે થાય છે?',faq5a:'ગ્રાહક પ્રતિસાદ દેખાડતા પહેલાં તેની સમીક્ષા થાય છે. ડેમો ઉદાહરણો વાસ્તવિક સમીક્ષાઓ નથી અને સ્પષ્ટ રીતે ચિહ્નિત છે.',
    faq6:'કઈ ભાષાઓ ઉપલબ્ધ છે?',faq6a:'અંગ્રેજી, હિન્દી, પંજાબી, ઉર્દૂ, ગુજરાતી, બંગાળી, મરાઠી, તમિલ અથવા તેલુગુ પસંદ કરો.',
    faq7:'સેવા પ્રદાતા તરીકે નોંધણી મોકલ્યા પછી શું થાય છે?',faq7a:'ટીમ તમારી માહિતીની સમીક્ષા કરે છે. મંજૂરી અને તમારી સંમતિ પછી જ પ્રોફાઇલ પ્રકાશિત થાય છે.',
    faq8:'શું ServiceHub પર બુકિંગ અથવા ચુકવણી કરી શકાય?',faq8a:'ServiceHub પ્રદાતાઓને શોધવા અને સંપર્ક કરવામાં મદદ કરે છે. બુકિંગ અને ચુકવણી સીધી પ્રદાતા સાથે કરો.',
    faq9:'ખોટી લિસ્ટિંગની જાણ કેવી રીતે કરું?',faq9a:'પ્રોફાઇલ ખોલીને “Report listing” પસંદ કરો. ટીમ રિપોર્ટની સમીક્ષા કરશે.',
    faq10:'શું પ્રદાતાની ઉપલબ્ધતાની ખાતરી છે?',faq10a:'ઉપલબ્ધતા બદલાઈ શકે છે. સમય અને સેવાની વિગતો પ્રદાતા સાથે સીધી નક્કી કરો.',
  },
  bn: {
    storyText:'ServiceHub আশেপাশের দক্ষ স্বাধীন পরিষেবা প্রদানকারীদের খুঁজে পেতে মানুষকে সাহায্য করার জন্য তৈরি হচ্ছে, বিশেষত যাঁদের অনলাইন উপস্থিতি নেই। শুরু হচ্ছে হরিয়ানার গুরগাঁও থেকে।',
    missionText:'স্থানীয় পরিষেবা প্রদানকারীদের খুঁজে পাওয়া সহজ ও সবার জন্য সহজলভ্য করা।',visionText:'স্থানীয় পরিষেবা প্রদানকারীদের খুঁজে পাওয়া ও যোগাযোগের একটি নির্ভরযোগ্য স্থান।',
    step1:'আপনার প্রয়োজন জানান',step1Text:'পরিষেবা খুঁজুন অথবা বিভাগ দেখুন।',step2:'স্থানীয় প্রদানকারী বাছুন',step2Text:'পরিষেবা, এলাকা ও উপলভ্যতা দেখুন।',step3:'নিশ্চিন্তে যোগাযোগ করুন',step3Text:'প্রদানকারীর অনুমতি থাকলেই যোগাযোগের তথ্য দেখা যায়।',
    reviewsText:'এখানে মতামত পড়ুন বা নিচে পর্যালোচনা লিখুন। ডেমো উদাহরণ চিহ্নিত; আসল মতামত অনুমোদনের পরে দেখানো হবে।',
    freeText:'আপনার স্থানীয় পরিষেবা বিনামূল্যে তালিকাভুক্ত করুন। ভবিষ্যতে স্থানীয় বিজ্ঞাপন ও ব্যবসায়িক সহযোগিতা প্ল্যাটফর্মকে সহায়তা করতে পারে।',
    faqTitle:'আপনার প্রশ্নের উত্তর',faq1:'এখানে দেখানো পরিষেবা প্রদানকারীরা কি আসল?',faq1a:'প্রাথমিক কিছু প্রোফাইল উদাহরণ, প্রকৃত নিবন্ধন নয়। দল যাচাই করার পরেই তালিকাকে পর্যালোচিত বলা হয়।',
    faq2:'ফোন নম্বর কি দেখা যাবে?',faq2a:'শুধু পরিষেবা প্রদানকারীর স্পষ্ট অনুমতিতে। ডেমো প্রোফাইলে আসল যোগাযোগের বদলে চিহ্নিত অকার্যকর নমুনা দেখানো হয়।',
    faq3:'কাছের পরিষেবা কীভাবে খুঁজব?',faq3a:'GPS-এর অনুমতি দিন; যেসব প্রদানকারী পরিষেবার অবস্থান শেয়ার করেছেন, তাঁরা দূরত্ব অনুযায়ী আগে আসবেন। অন্য তালিকাগুলিও থাকবে।',
    faq4:'নিবন্ধন কি বিনামূল্যে?',faq4a:'হ্যাঁ, মৌলিক নিবন্ধন বিনামূল্যে। ভবিষ্যতের বিশেষ দৃশ্যমানতা ঐচ্ছিক।',
    faq5:'পর্যালোচনা ও যাচাই কীভাবে হয়?',faq5a:'গ্রাহকের মতামত দেখানোর আগে পর্যালোচনা করা হয়। ডেমো উদাহরণ আসল পর্যালোচনা নয় এবং স্পষ্টভাবে চিহ্নিত।',
    faq6:'কোন ভাষাগুলি ব্যবহার করা যাবে?',faq6a:'ইংরেজি, হিন্দি, পাঞ্জাবি, উর্দু, গুজরাটি, বাংলা, মারাঠি, তামিল বা তেলুগু বেছে নিন।',
    faq7:'পরিষেবা প্রদানকারী হিসেবে নিবন্ধন জমা দিলে এরপর কী হয়?',faq7a:'দল আপনার তথ্য পর্যালোচনা করে। অনুমোদন ও আপনার সম্মতির পরেই প্রোফাইল প্রকাশিত হয়।',
    faq8:'ServiceHub-এ কি বুকিং বা পেমেন্ট করা যায়?',faq8a:'ServiceHub প্রদানকারী খুঁজে যোগাযোগ করতে সাহায্য করে। বুকিং ও পেমেন্ট সরাসরি প্রদানকারীর সঙ্গে করুন।',
    faq9:'ভুল তালিকার তথ্য কীভাবে জানাব?',faq9a:'প্রোফাইল খুলে “Report listing” নির্বাচন করুন। দল রিপোর্টটি পর্যালোচনা করবে।',
    faq10:'প্রদানকারীর পরিষেবা পাওয়া নিশ্চিত কি?',faq10a:'উপলভ্যতা বদলাতে পারে। সময় ও পরিষেবার বিবরণ সরাসরি প্রদানকারীর সঙ্গে নিশ্চিত করুন।',
  },
  mr: {
    storyText:'ServiceHub लोकांना त्यांच्या परिसरातील कुशल स्वतंत्र सेवा प्रदाते शोधण्यात मदत करण्यासाठी तयार होत आहे, विशेषतः ज्यांची ऑनलाइन उपस्थिती नाही. सुरुवात गुरुग्राम, हरियाणा येथून आहे.',
    missionText:'स्थानिक सेवा प्रदाते शोधणे सोपे आणि सर्वांसाठी सुलभ करणे.',visionText:'स्थानिक सेवा प्रदाते शोधण्यासाठी आणि संपर्क साधण्यासाठी विश्वासार्ह ठिकाण.',
    step1:'तुमची गरज सांगा',step1Text:'सेवा शोधा किंवा प्रकार पाहा.',step2:'स्थानिक सेवा निवडा',step2Text:'सेवा, परिसर आणि उपलब्धता पाहा.',step3:'विश्वासाने संपर्क करा',step3Text:'सेवा प्रदात्याच्या परवानगीनेच संपर्क तपशील दिसतात.',
    reviewsText:'येथे अभिप्राय वाचा किंवा खाली समीक्षा लिहा. डेमो उदाहरणे स्पष्टपणे नमूद आहेत; खरा अभिप्राय मंजुरीनंतर दिसेल.',
    freeText:'तुमची स्थानिक सेवा विनामूल्य नोंदवा. भविष्यातील स्थानिक जाहिराती आणि व्यावसायिक सहकार्य प्लॅटफॉर्मला आधार देऊ शकतात.',
    faqTitle:'तुमच्या प्रश्नांची उत्तरे',faq1:'येथील सेवा प्रदाते खरे आहेत का?',faq1a:'काही सुरुवातीची प्रोफाइल उदाहरणे आहेत, वास्तविक नोंदणी नाहीत. पथकाने तपासल्यानंतरच नोंदीला तपासलेले म्हणतात.',
    faq2:'फोन नंबर दिसेल का?',faq2a:'फक्त सेवा प्रदात्याच्या स्पष्ट संमतीने. डेमो प्रोफाइलमध्ये खऱ्या संपर्काऐवजी स्पष्टपणे नमूद केलेले न चालणारे नमुने दिसतात.',
    faq3:'जवळची सेवा कशी शोधू?',faq3a:'GPS ला परवानगी द्या; सेवा-स्थान शेअर केलेले प्रदाते अंतरानुसार आधी दिसतील. इतर नोंदीही दिसतील.',
    faq4:'नोंदणी विनामूल्य आहे का?',faq4a:'होय, मूलभूत नोंदणी विनामूल्य आहे. भविष्यातील ठळक स्थान ऐच्छिक असेल.',
    faq5:'अभिप्राय आणि पडताळणी कशी होते?',faq5a:'ग्राहकांचा अभिप्राय दिसण्यापूर्वी तपासला जातो. डेमो उदाहरणे खरे अभिप्राय नाहीत आणि स्पष्टपणे नमूद आहेत.',
    faq6:'कोणत्या भाषा उपलब्ध आहेत?',faq6a:'इंग्रजी, हिंदी, पंजाबी, उर्दू, गुजराती, बंगाली, मराठी, तमिळ किंवा तेलुगू निवडा.',
    faq7:'सेवा प्रदात्याची नोंदणी पाठवल्यानंतर काय होते?',faq7a:'पथक तुमची माहिती तपासते. मंजुरी आणि तुमच्या संमतीनंतरच प्रोफाइल प्रकाशित होते.',
    faq8:'ServiceHub वर बुकिंग किंवा पेमेंट करता येते का?',faq8a:'ServiceHub सेवा प्रदाते शोधण्यात आणि संपर्क करण्यात मदत करते. बुकिंग आणि पेमेंट थेट प्रदात्याशी करा.',
    faq9:'चुकीच्या यादीची तक्रार कशी करावी?',faq9a:'प्रोफाइल उघडून “Report listing” निवडा. पथक तक्रारीची तपासणी करेल.',
    faq10:'प्रदात्याची उपलब्धता निश्चित असते का?',faq10a:'उपलब्धता बदलू शकते. वेळ आणि सेवेची माहिती थेट प्रदात्याकडून निश्चित करा.',
  },
  ta: {
    storyText:'ServiceHub, அருகிலுள்ள திறமையான சுயாதீன சேவை வழங்குநர்களைக் கண்டறிய மக்களுக்கு உதவ உருவாக்கப்படுகிறது; குறிப்பாக இணையத்தில் இல்லாதவர்களுக்கு. ஹரியானாவின் குருகிராமில் தொடங்குகிறோம்.',
    missionText:'உள்ளூர் சேவை வழங்குநர்களைக் கண்டறிவதை எளிதாகவும் அணுகக்கூடியதாகவும் மாற்றுதல்.',visionText:'உள்ளூர் சேவை வழங்குநர்களைக் கண்டறிந்து தொடர்புகொள்ள நம்பகமான இடம்.',
    step1:'உங்கள் தேவையைச் சொல்லுங்கள்',step1Text:'சேவையைத் தேடுங்கள் அல்லது வகைகளைப் பாருங்கள்.',step2:'உள்ளூர் சேவையைத் தேர்ந்தெடுங்கள்',step2Text:'சேவை, பகுதி மற்றும் கிடைக்கும் நிலையைப் பாருங்கள்.',step3:'நம்பிக்கையுடன் தொடர்புகொள்ளுங்கள்',step3Text:'வழங்குநரின் அனுமதி இருந்தால் மட்டுமே தொடர்பு விவரங்கள் காட்டப்படும்.',
    reviewsText:'இங்கே கருத்துகளைப் படிக்கவும் அல்லது கீழே மதிப்புரை எழுதவும். மாதிரி எடுத்துக்காட்டுகள் குறிக்கப்பட்டுள்ளன; உண்மையான கருத்துகள் ஒப்புதலுக்குப் பிறகு காட்டப்படும்.',
    freeText:'உங்கள் உள்ளூர் சேவையை இலவசமாகப் பதிவு செய்யுங்கள். எதிர்கால உள்ளூர் விளம்பரங்களும் வணிக ஒத்துழைப்புகளும் தளத்திற்கு ஆதரவளிக்கலாம்.',
    faqTitle:'உங்கள் கேள்விகளுக்கான பதில்கள்',faq1:'இங்கு காட்டப்படும் வழங்குநர்கள் உண்மையானவர்களா?',faq1a:'சில தொடக்க சுயவிவரங்கள் எடுத்துக்காட்டுகள்; உண்மையான பதிவுகள் அல்ல. குழு சரிபார்த்த பிறகே பட்டியல் மதிப்பாய்வு செய்யப்பட்டதாகக் குறிக்கப்படும்.',
    faq2:'தொலைபேசி எண் தெரியுமா?',faq2a:'வழங்குநரின் வெளிப்படையான அனுமதியுடன் மட்டுமே. டெமோ சுயவிவரங்களில் உண்மையான விவரங்களுக்கு பதிலாக தெளிவாகக் குறிக்கப்பட்ட செயல்படாத மாதிரிகள் காட்டப்படும்.',
    faq3:'அருகிலுள்ள சேவையை எப்படிக் கண்டுபிடிப்பது?',faq3a:'GPS அனுமதி அளிக்கவும்; சேவை இருப்பிடத்தைப் பகிர்ந்த வழங்குநர்கள் தூரத்தின் அடிப்படையில் முதலில் வருவார்கள். மற்ற பட்டியல்களும் இருக்கும்.',
    faq4:'பதிவு இலவசமா?',faq4a:'ஆம், அடிப்படைப் பதிவு இலவசம். எதிர்காலச் சிறப்புத் தெரிவு விருப்பமானதாக இருக்கும்.',
    faq5:'கருத்துகளும் சரிபார்ப்பும் எப்படிச் செயல்படும்?',faq5a:'வாடிக்கையாளர் கருத்துகள் காட்டப்படுவதற்கு முன் மதிப்பாய்வு செய்யப்படும். மாதிரி எடுத்துக்காட்டுகள் உண்மையான மதிப்புரைகள் அல்ல; தெளிவாகக் குறிக்கப்பட்டுள்ளன.',
    faq6:'எந்த மொழிகளைப் பயன்படுத்தலாம்?',faq6a:'ஆங்கிலம், இந்தி, பஞ்சாபி, உருது, குஜராத்தி, பெங்காலி, மராத்தி, தமிழ் அல்லது தெலுங்கைத் தேர்ந்தெடுக்கவும்.',
    faq7:'சேவை வழங்குநர் பதிவைச் சமர்ப்பித்த பிறகு என்ன நடக்கும்?',faq7a:'குழு உங்கள் தகவலைச் சரிபார்க்கும். ஒப்புதல் மற்றும் உங்கள் சம்மதத்திற்குப் பிறகே சுயவிவரம் வெளியிடப்படும்.',
    faq8:'ServiceHub மூலம் முன்பதிவு அல்லது பணம் செலுத்த முடியுமா?',faq8a:'சேவை வழங்குநர்களைக் கண்டறிந்து தொடர்புகொள்ள ServiceHub உதவுகிறது. முன்பதிவையும் கட்டணத்தையும் வழங்குநருடன் நேரடியாக ஏற்பாடு செய்யுங்கள்.',
    faq9:'தவறான பட்டியல் தகவலை எப்படிப் புகாரளிப்பது?',faq9a:'சுயவிவரத்தைத் திறந்து “Report listing” என்பதைத் தேர்ந்தெடுக்கவும். குழு புகாரை மதிப்பாய்வு செய்யும்.',
    faq10:'வழங்குநரின் கிடைக்கும் நேரம் உறுதியானதா?',faq10a:'கிடைக்கும் நிலை மாறலாம். நேரத்தையும் சேவை விவரங்களையும் வழங்குநரிடம் நேரடியாக உறுதிப்படுத்துங்கள்.',
  },
  te: {
    storyText:'ServiceHub, ముఖ్యంగా ఆన్‌లైన్‌లో లేని నైపుణ్యం కలిగిన స్వతంత్ర స్థానిక సేవా ప్రదాతలను ప్రజలు కనుగొనడంలో సహాయపడేందుకు రూపొందుతోంది. హర్యానాలోని గురుగ్రామ్‌లో ప్రారంభిస్తున్నాం.',
    missionText:'స్థానిక సేవా ప్రదాతలను కనుగొనడం సులభంగా, అందరికీ అందుబాటులో ఉండేలా చేయడం.',visionText:'స్థానిక సేవా ప్రదాతలను కనుగొని సంప్రదించడానికి విశ్వసనీయమైన వేదిక.',
    step1:'మీ అవసరాన్ని తెలియజేయండి',step1Text:'సేవను వెతకండి లేదా విభాగాలను చూడండి.',step2:'స్థానిక ప్రదాతను ఎంచుకోండి',step2Text:'సేవ, ప్రాంతం మరియు లభ్యతను చూడండి.',step3:'నమ్మకంగా సంప్రదించండి',step3Text:'ప్రదాత స్పష్టంగా అనుమతించినప్పుడే సంప్రదింపు వివరాలు కనిపిస్తాయి.',
    reviewsText:'ఇక్కడ అభిప్రాయాన్ని చదవండి లేదా కింద సమీక్ష రాయండి. డెమో ఉదాహరణలు గుర్తించబడ్డాయి; నిజమైన అభిప్రాయం ఆమోదం తర్వాత కనిపిస్తుంది.',
    freeText:'మీ స్థానిక సేవను ఉచితంగా నమోదు చేయండి. భవిష్యత్తులో స్థానిక ప్రకటనలు మరియు వ్యాపార సహకారాలు వేదికకు మద్దతు ఇవ్వవచ్చు.',
    faqTitle:'మీ ప్రశ్నలకు సమాధానాలు',faq1:'ఇక్కడి సేవా ప్రదాతలు నిజమైనవారా?',faq1a:'ప్రారంభంలో ఉన్న కొన్ని ప్రొఫైళ్లు ఉదాహరణలు మాత్రమే, నిజమైన నమోదు కాదు. బృందం సమీక్షించిన తర్వాతే జాబితాను సమీక్షించబడిందని సూచిస్తాం.',
    faq2:'ఫోన్ నంబర్ కనిపిస్తుందా?',faq2a:'సేవా ప్రదాత స్పష్టంగా అనుమతించినప్పుడు మాత్రమే. డెమో ప్రొఫైళ్లలో నిజమైన వివరాలకు బదులుగా గుర్తించబడిన పనిచేయని నమూనాలు ఉంటాయి.',
    faq3:'నా దగ్గరలోని సేవను ఎలా కనుగొనాలి?',faq3a:'GPSకు అనుమతి ఇవ్వండి; సేవా స్థానాన్ని పంచుకున్న ప్రదాతలు దూరం ప్రకారం ముందుగా కనిపిస్తారు. మిగతా జాబితాలు కూడా ఉంటాయి.',
    faq4:'నమోదు ఉచితమా?',faq4a:'అవును, ప్రాథమిక నమోదు ఉచితం. భవిష్యత్ ప్రత్యేక ప్రాధాన్యత ఐచ్ఛికం.',
    faq5:'సమీక్షలు మరియు ధృవీకరణ ఎలా పనిచేస్తాయి?',faq5a:'వినియోగదారుల అభిప్రాయాలు చూపించే ముందు సమీక్షించబడతాయి. డెమో ఉదాహరణలు నిజమైన సమీక్షలు కావు; స్పష్టంగా గుర్తించబడ్డాయి.',
    faq6:'ఏ భాషలు అందుబాటులో ఉన్నాయి?',faq6a:'ఇంగ్లీష్, హిందీ, పంజాబీ, ఉర్దూ, గుజరాతీ, బెంగాలీ, మరాఠీ, తమిళం లేదా తెలుగు ఎంచుకోండి.',
    faq7:'సేవా ప్రదాతగా నమోదు సమర్పించిన తర్వాత ఏమవుతుంది?',faq7a:'బృందం మీ వివరాలను సమీక్షిస్తుంది. ఆమోదం మరియు మీ సమ్మతి తర్వాతే ప్రొఫైల్ ప్రచురించబడుతుంది.',
    faq8:'ServiceHub ద్వారా బుకింగ్ లేదా చెల్లింపు చేయవచ్చా?',faq8a:'సేవా ప్రదాతలను కనుగొని సంప్రదించడంలో ServiceHub సహాయపడుతుంది. బుకింగ్ మరియు చెల్లింపులను నేరుగా ప్రదాతతో ఏర్పాటు చేసుకోండి.',
    faq9:'తప్పు జాబితా వివరాలను ఎలా నివేదించాలి?',faq9a:'ప్రొఫైల్ తెరిచి “Report listing” ఎంచుకోండి. బృందం నివేదికను సమీక్షిస్తుంది.',
    faq10:'ప్రదాత అందుబాటు ఖచ్చితంగా ఉంటుందా?',faq10a:'అందుబాటు మారవచ్చు. సమయం మరియు సేవ వివరాలను ప్రదాతతో నేరుగా నిర్ధారించుకోండి.',
  },
}
const localizedControls = {
  en: {
    consentRequired:'Please confirm consent to publish the listing.', reviewComplete:'Complete all review fields first.',
    reviewSaved:'Your review has been saved.', photoTooLarge:'Choose an image smaller than 400 KB.',
    photoReadError:'The selected photo could not be read.', photoPreview:'Profile photo preview',
    registeredLabel:'Registered', serviceCategories:'Service categories',
    categoryHelp:'Add a service category to the local catalogue.', newCategory:'New category',
    newCategoryName:'New category name', addCategory:'Add category',
    reportReason:'Listing reported for incorrect information', resolve:'Resolve',
    navMain:'Main navigation', home:'Home', listService:'List service',
    reviewed:'Reviewed', featured:'Featured',
    localStorageNote:'Prototype only: registration is stored in this browser, not sent to a server.',brandSubline:'LOCAL, MADE SIMPLE',
  },
  hi: {
    consentRequired:'प्रोफ़ाइल प्रकाशित करने की सहमति ज़रूरी है।', reviewComplete:'समीक्षा के लिए सभी जानकारी भरें।',
    reviewSaved:'आपकी समीक्षा सहेज दी गई।', photoTooLarge:'कृपया 400 KB से छोटी इमेज चुनें।',
    photoReadError:'फोटो पढ़ी नहीं जा सकी।', photoPreview:'प्रोफ़ाइल फोटो का पूर्वावलोकन',
    registeredLabel:'पंजीकृत', serviceCategories:'सेवा श्रेणियां',
    categoryHelp:'कैटलॉग में नई श्रेणी जोड़ें।', newCategory:'नई श्रेणी',
    newCategoryName:'नई श्रेणी का नाम', addCategory:'श्रेणी जोड़ें',
    reportReason:'गलत जानकारी की रिपोर्ट', resolve:'निपटाएं',
    navMain:'मुख्य नेविगेशन', home:'होम', listService:'सेवा जोड़ें',
    reviewed:'समीक्षित', featured:'विशेष',
    localStorageNote:'इस प्रोटोटाइप में पंजीकरण इसी ब्राउज़र में सहेजा जाता है, सर्वर पर नहीं।',brandSubline:'आसान स्थानीय सेवाएं',
  },
  pa: {
    consentRequired:'ਲਿਸਟਿੰਗ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰਨ ਲਈ ਸਹਿਮਤੀ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।', reviewComplete:'ਸਮੀਖਿਆ ਲਈ ਸਾਰੀ ਜਾਣਕਾਰੀ ਭਰੋ।',
    reviewSaved:'ਤੁਹਾਡੀ ਸਮੀਖਿਆ ਸੁਰੱਖਿਅਤ ਹੋ ਗਈ।', photoTooLarge:'400 KB ਤੋਂ ਛੋਟੀ ਤਸਵੀਰ ਚੁਣੋ।',
    photoReadError:'ਚੁਣੀ ਤਸਵੀਰ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ।', photoPreview:'ਪ੍ਰੋਫ਼ਾਈਲ ਤਸਵੀਰ ਦੀ ਝਲਕ',
    registeredLabel:'ਰਜਿਸਟਰਡ', serviceCategories:'ਸੇਵਾ ਸ਼੍ਰੇਣੀਆਂ',
    categoryHelp:'ਸਥਾਨਕ ਕੈਟਾਲਾਗ ਵਿੱਚ ਨਵੀਂ ਸ਼੍ਰੇਣੀ ਜੋੜੋ।', newCategory:'ਨਵੀਂ ਸ਼੍ਰੇਣੀ',
    newCategoryName:'ਨਵੀਂ ਸ਼੍ਰੇਣੀ ਦਾ ਨਾਮ', addCategory:'ਸ਼੍ਰੇਣੀ ਜੋੜੋ',
    reportReason:'ਗਲਤ ਜਾਣਕਾਰੀ ਲਈ ਲਿਸਟਿੰਗ ਦੀ ਰਿਪੋਰਟ', resolve:'ਹੱਲ ਕਰੋ',
    navMain:'ਮੁੱਖ ਨੈਵੀਗੇਸ਼ਨ', home:'ਘਰ', listService:'ਸੇਵਾ ਦਰਜ ਕਰੋ',
    reviewed:'ਸਮੀਖਿਆ ਕੀਤੀ', featured:'ਚੁਣੀ ਹੋਈ',
  },
  ur: {
    consentRequired:'فہرست شائع کرنے کے لیے رضامندی کی تصدیق کریں۔', reviewComplete:'جائزے کے تمام خانے مکمل کریں۔',
    reviewSaved:'آپ کا جائزہ محفوظ ہو گیا۔', photoTooLarge:'400 KB سے چھوٹی تصویر منتخب کریں۔',
    photoReadError:'منتخب تصویر پڑھی نہیں جا سکی۔', photoPreview:'پروفائل تصویر کا پیش منظر',
    registeredLabel:'رجسٹرڈ', serviceCategories:'خدمات کی اقسام',
    categoryHelp:'مقامی فہرست میں نئی قسم شامل کریں۔', newCategory:'نئی قسم',
    newCategoryName:'نئی قسم کا نام', addCategory:'قسم شامل کریں',
    reportReason:'غلط معلومات کے لیے فہرست کی رپورٹ', resolve:'حل کریں',
    navMain:'مرکزی نیویگیشن', home:'گھر', listService:'خدمت درج کریں',
    reviewed:'جائزہ لیا گیا', featured:'نمایاں',
  },
  gu: {
    consentRequired:'યાદી પ્રકાશિત કરવા માટે સંમતિની પુષ્ટિ કરો.', reviewComplete:'સમીક્ષા માટે બધી વિગતો ભરો.',
    reviewSaved:'તમારી સમીક્ષા સાચવવામાં આવી.', photoTooLarge:'400 KBથી નાની છબી પસંદ કરો.',
    photoReadError:'પસંદ કરેલી છબી વાંચી શકાઈ નથી.', photoPreview:'પ્રોફાઇલ ફોટાનું પૂર્વાવલોકન',
    registeredLabel:'નોંધાયેલ', serviceCategories:'સેવાની શ્રેણીઓ',
    categoryHelp:'સ્થાનિક સૂચિમાં નવી શ્રેણી ઉમેરો.', newCategory:'નવી શ્રેણી',
    newCategoryName:'નવી શ્રેણીનું નામ', addCategory:'શ્રેણી ઉમેરો',
    reportReason:'ખોટી માહિતી માટે યાદીની જાણ', resolve:'ઉકેલો',
    navMain:'મુખ્ય નેવિગેશન', home:'હોમ', listService:'સેવા ઉમેરો',
    reviewed:'સમીક્ષા કરેલી', featured:'વિશેષ',
  },
  bn: {
    consentRequired:'তালিকা প্রকাশের সম্মতি নিশ্চিত করুন।', reviewComplete:'পর্যালোচনার সব তথ্য পূরণ করুন।',
    reviewSaved:'আপনার পর্যালোচনা সংরক্ষিত হয়েছে।', photoTooLarge:'400 KB-এর ছোট ছবি বেছে নিন।',
    photoReadError:'নির্বাচিত ছবিটি পড়া যায়নি।', photoPreview:'প্রোফাইল ছবির পূর্বরূপ',
    registeredLabel:'নিবন্ধিত', serviceCategories:'পরিষেবার বিভাগ',
    categoryHelp:'স্থানীয় তালিকায় একটি বিভাগ যোগ করুন।', newCategory:'নতুন বিভাগ',
    newCategoryName:'নতুন বিভাগের নাম', addCategory:'বিভাগ যোগ করুন',
    reportReason:'ভুল তথ্যের জন্য তালিকা রিপোর্ট করা হয়েছে', resolve:'সমাধান করুন',
    navMain:'প্রধান নেভিগেশন', home:'হোম', listService:'পরিষেবা যোগ করুন',
    reviewed:'পর্যালোচিত', featured:'বিশেষ',
  },
  mr: {
    consentRequired:'नोंद प्रसिद्ध करण्यासाठी संमतीची पुष्टी करा.', reviewComplete:'अभिप्रायासाठी सर्व माहिती भरा.',
    reviewSaved:'तुमचा अभिप्राय जतन झाला.', photoTooLarge:'400 KB पेक्षा लहान प्रतिमा निवडा.',
    photoReadError:'निवडलेली प्रतिमा वाचता आली नाही.', photoPreview:'प्रोफाइल फोटोचे पूर्वावलोकन',
    registeredLabel:'नोंदणीकृत', serviceCategories:'सेवा प्रकार',
    categoryHelp:'स्थानिक यादीत नवीन सेवा प्रकार जोडा.', newCategory:'नवीन प्रकार',
    newCategoryName:'नवीन प्रकाराचे नाव', addCategory:'प्रकार जोडा',
    reportReason:'चुकीच्या माहितीसाठी नोंदीची तक्रार', resolve:'निकाली काढा',
    navMain:'मुख्य नेव्हिगेशन', home:'मुख्यपृष्ठ', listService:'सेवा जोडा',
    reviewed:'तपासलेले', featured:'ठळक',
  },
  ta: {
    consentRequired:'பட்டியலை வெளியிட ஒப்புதலை உறுதிப்படுத்துங்கள்.', reviewComplete:'மதிப்புரைக்கான அனைத்து விவரங்களையும் நிரப்புங்கள்.',
    reviewSaved:'உங்கள் மதிப்புரை சேமிக்கப்பட்டது.', photoTooLarge:'400 KB-க்கும் குறைவான படத்தைத் தேர்ந்தெடுக்கவும்.',
    photoReadError:'தேர்ந்தெடுத்த படத்தைப் படிக்க முடியவில்லை.', photoPreview:'சுயவிவரப் பட முன்னோட்டம்',
    registeredLabel:'பதிவு செய்தவர்', serviceCategories:'சேவை வகைகள்',
    categoryHelp:'உள்ளூர் பட்டியலில் புதிய வகையைச் சேர்க்கவும்.', newCategory:'புதிய வகை',
    newCategoryName:'புதிய வகையின் பெயர்', addCategory:'வகையைச் சேர்க்கவும்',
    reportReason:'தவறான தகவலுக்காக பட்டியல் புகாரளிக்கப்பட்டது', resolve:'தீர்க்கவும்',
    navMain:'முதன்மை வழிசெலுத்தல்', home:'முகப்பு', listService:'சேவையைச் சேர்க்கவும்',
    reviewed:'மதிப்பாய்வு செய்யப்பட்டது', featured:'சிறப்பு',
  },
  te: {
    consentRequired:'జాబితాను ప్రచురించడానికి సమ్మతిని నిర్ధారించండి.', reviewComplete:'సమీక్షకు అవసరమైన వివరాలన్నీ నింపండి.',
    reviewSaved:'మీ సమీక్ష సేవ్ చేయబడింది.', photoTooLarge:'400 KB కంటే చిన్న చిత్రాన్ని ఎంచుకోండి.',
    photoReadError:'ఎంచుకున్న చిత్రాన్ని చదవలేకపోయాం.', photoPreview:'ప్రొఫైల్ ఫోటో ప్రివ్యూ',
    registeredLabel:'నమోదైనవి', serviceCategories:'సేవా విభాగాలు',
    categoryHelp:'స్థానిక జాబితాలో కొత్త విభాగాన్ని జోడించండి.', newCategory:'కొత్త విభాగం',
    newCategoryName:'కొత్త విభాగం పేరు', addCategory:'విభాగాన్ని జోడించండి',
    reportReason:'తప్పుడు సమాచారం కోసం జాబితా నివేదించబడింది', resolve:'పరిష్కరించండి',
    navMain:'ప్రధాన నావిగేషన్', home:'హోమ్', listService:'సేవను జోడించండి',
    reviewed:'సమీక్షించబడింది', featured:'ప్రత్యేకం',
  },
}
const localizedMoreUI = {
  pa: {
    saved:'ਸੰਭਾਲੇ',allResults:'ਨਤੀਜੇ',noResults:'ਕੋਈ ਨਤੀਜਾ ਨਹੀਂ ਮਿਲਿਆ',noResultsText:'ਕੋਈ ਹੋਰ ਸੇਵਾ ਅਜ਼ਮਾਓ।',selectVendor:'ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਚੁਣੋ',feedbackPrompt:'ਸਮੀਖਿਆ ਲਈ ਲਿਸਟਿੰਗ ਚੁਣੋ',
    reviewName:'ਤੁਹਾਡਾ ਨਾਮ',starLabel:'ਰੇਟਿੰਗ ਚੁਣੋ',
    noRegisteredForReview:'ਅਸਲੀ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਦੇ ਰਜਿਸਟਰ ਹੋਣ ਤੋਂ ਬਾਅਦ ਹੀ ਸਮੀਖਿਆ ਭੇਜੀ ਜਾ ਸਕਦੀ ਹੈ।',
    showContact:'ਮੈਂ ਆਪਣੀ ਪ੍ਰੋਫ਼ਾਈਲ ਉੱਤੇ ਫ਼ੋਨ ਨੰਬਰ ਦਿਖਾਉਣ ਦੀ ਇਜਾਜ਼ਤ ਦਿੰਦਾ/ਦਿੰਦੀ ਹਾਂ।',
    availableToggle:'ਨਵੇਂ ਕੰਮ ਲਈ ਉਪਲਬਧ',profilePhoto:'ਪ੍ਰੋਫ਼ਾਈਲ ਤਸਵੀਰ (ਵਿਕਲਪਿਕ, ਵੱਧ ਤੋਂ ਵੱਧ 400 KB)',
    address:'ਪਤਾ',contact:'ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਨਾਲ ਸੰਪਰਕ',hidden:'ਸੰਪਰਕ ਸਿਰਫ਼ ਸੇਵਾ ਪ੍ਰਦਾਤਾ ਦੀ ਇਜਾਜ਼ਤ ਨਾਲ ਦਿਖੇਗਾ।',
    approx:'ਕੇਂਦਰੀ ਗੁਰੂਗ੍ਰਾਮ ਤੋਂ ਲਗਭਗ',contactUs:'ਸੰਪਰਕ ਕਰੋ',contactSoon:'ਸੰਪਰਕ ਵੇਰਵੇ ਜਲਦੀ ਆਉਣਗੇ',
    socialSoon:'ਸੋਸ਼ਲ ਪ੍ਰੋਫ਼ਾਈਲ ਜਲਦੀ ਆਉਣਗੇ',privacy:'ਨਿੱਜਤਾ ਨੀਤੀ',terms:'ਨਿਯਮ ਅਤੇ ਸ਼ਰਤਾਂ',
    localStorageNote:'ਇਸ ਪ੍ਰੋਟੋਟਾਈਪ ਵਿੱਚ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਹੁੰਦੀ ਹੈ, ਸਰਵਰ ਉੱਤੇ ਨਹੀਂ।',brandSubline:'ਸਥਾਨਕ, ਆਸਾਨ',
  },
  ur: {
    saved:'محفوظ شدہ',allResults:'نتائج',noResults:'کوئی نتیجہ نہیں ملا',noResultsText:'کوئی دوسری سروس آزمائیں۔',selectVendor:'خدمت فراہم کنندہ منتخب کریں',feedbackPrompt:'جائزے کے لیے فہرست منتخب کریں',
    reviewName:'آپ کا نام',starLabel:'درجہ بندی منتخب کریں',
    noRegisteredForReview:'حقیقی فراہم کنندہ کے رجسٹر ہونے کے بعد ہی جائزہ جمع کیا جا سکتا ہے۔',
    showContact:'میں اپنے پروفائل پر فون نمبر دکھانے کی اجازت دیتا/دیتی ہوں۔',
    availableToggle:'نئی درخواستیں لینے کے لیے دستیاب',profilePhoto:'پروفائل تصویر (اختیاری، زیادہ سے زیادہ 400 KB)',
    address:'پتہ',contact:'فراہم کنندہ سے رابطہ',hidden:'رابطہ صرف فراہم کنندہ کی اجازت سے دکھایا جائے گا۔',
    approx:'مرکزی گڑگاؤں سے اندازاً',contactUs:'رابطہ کریں',contactSoon:'رابطے کی تفصیلات جلد دستیاب ہوں گی',
    socialSoon:'سوشل پروفائلز جلد دستیاب ہوں گے',privacy:'رازداری کی پالیسی',terms:'شرائط و ضوابط',
    localStorageNote:'اس پروٹوٹائپ میں رجسٹریشن اسی براؤزر میں محفوظ ہوتی ہے، سرور پر نہیں۔',brandSubline:'آسان مقامی خدمات',
  },
  gu: {
    saved:'સાચવેલી',allResults:'પરિણામો',noResults:'કોઈ પરિણામ મળ્યું નથી',noResultsText:'બીજી સેવા અજમાવો.',selectVendor:'સેવા પ્રદાતા પસંદ કરો',feedbackPrompt:'સમીક્ષા માટે યાદી પસંદ કરો',
    reviewName:'તમારું નામ',starLabel:'રેટિંગ પસંદ કરો',
    noRegisteredForReview:'વાસ્તવિક સેવા પ્રદાતાની નોંધણી થયા પછી જ સમીક્ષા મોકલી શકાય છે.',
    showContact:'હું મારી પ્રોફાઇલ પર ફોન નંબર દર્શાવવાની મંજૂરી આપું છું.',
    availableToggle:'નવી વિનંતીઓ લેવા ઉપલબ્ધ',profilePhoto:'પ્રોફાઇલ ફોટો (વૈકલ્પિક, વધુમાં વધુ 400 KB)',
    address:'સરનામું',contact:'સેવા પ્રદાતાનો સંપર્ક કરો',hidden:'સંપર્કની વિગતો સેવા પ્રદાતાની મંજૂરીથી જ દેખાશે.',
    approx:'મધ્ય ગુરુગ્રામથી અંદાજિત',contactUs:'સંપર્ક કરો',contactSoon:'સંપર્ક વિગતો ટૂંક સમયમાં ઉપલબ્ધ થશે',
    socialSoon:'સોશિયલ પ્રોફાઇલ ટૂંક સમયમાં ઉપલબ્ધ થશે',privacy:'ગોપનીયતા નીતિ',terms:'નિયમો અને શરતો',
    localStorageNote:'આ પ્રોટોટાઇપમાં નોંધણી આ બ્રાઉઝરમાં સાચવાય છે, સર્વર પર મોકલાતી નથી.',brandSubline:'સરળ સ્થાનિક સેવા',
  },
  bn: {
    saved:'সংরক্ষিত',allResults:'ফলাফল',noResults:'কোনও ফল মেলেনি',noResultsText:'অন্য পরিষেবা চেষ্টা করুন।',selectVendor:'পরিষেবা প্রদানকারী বাছুন',feedbackPrompt:'পর্যালোচনার জন্য তালিকা বাছুন',
    reviewName:'আপনার নাম',starLabel:'রেটিং বেছে নিন',
    noRegisteredForReview:'প্রকৃত পরিষেবা প্রদানকারী নিবন্ধিত হওয়ার পরেই পর্যালোচনা জমা দেওয়া যাবে।',
    showContact:'আমি আমার প্রোফাইলে ফোন নম্বর দেখানোর অনুমতি দিচ্ছি।',
    availableToggle:'নতুন অনুরোধ নিতে উপলভ্য',profilePhoto:'প্রোফাইল ছবি (ঐচ্ছিক, সর্বোচ্চ 400 KB)',
    address:'ঠিকানা',contact:'পরিষেবা প্রদানকারীর সঙ্গে যোগাযোগ',hidden:'প্রদানকারীর অনুমতি থাকলেই যোগাযোগের তথ্য দেখা যায়।',
    approx:'গুরগাঁওয়ের কেন্দ্র থেকে আনুমানিক',contactUs:'যোগাযোগ করুন',contactSoon:'যোগাযোগের তথ্য শীঘ্রই আসবে',
    socialSoon:'সামাজিক প্রোফাইল শীঘ্রই আসবে',privacy:'গোপনীয়তা নীতি',terms:'শর্তাবলি',
    localStorageNote:'এই প্রোটোটাইপে নিবন্ধন এই ব্রাউজারে সংরক্ষিত হয়, সার্ভারে পাঠানো হয় না।',brandSubline:'সহজ স্থানীয় পরিষেবা',
  },
  mr: {
    saved:'जतन केलेले',allResults:'निकाल',noResults:'काही जुळले नाही',noResultsText:'दुसरी सेवा वापरून पाहा.',selectVendor:'सेवा प्रदाता निवडा',feedbackPrompt:'अभिप्रायासाठी नोंद निवडा',
    reviewName:'तुमचे नाव',starLabel:'रेटिंग निवडा',
    noRegisteredForReview:'खऱ्या सेवा प्रदात्याची नोंदणी झाल्यानंतरच अभिप्राय देता येईल.',
    showContact:'माझ्या प्रोफाइलवर फोन नंबर दाखवण्याची मी परवानगी देतो/देते.',
    availableToggle:'नवीन विनंत्या स्वीकारण्यासाठी उपलब्ध',profilePhoto:'प्रोफाइल फोटो (ऐच्छिक, कमाल 400 KB)',
    address:'पत्ता',contact:'सेवा प्रदात्याशी संपर्क',hidden:'सेवा प्रदात्याच्या परवानगीनेच संपर्क तपशील दिसतील.',
    approx:'मध्यवर्ती गुरुग्रामपासून अंदाजे',contactUs:'संपर्क करा',contactSoon:'संपर्क तपशील लवकरच उपलब्ध होतील',
    socialSoon:'सोशल प्रोफाइल लवकरच उपलब्ध होतील',privacy:'गोपनीयता धोरण',terms:'अटी व शर्ती',
    localStorageNote:'या प्रोटोटाइपमध्ये नोंदणी या ब्राउझरमध्ये जतन होते, सर्व्हरवर पाठवली जात नाही.',brandSubline:'सोपी स्थानिक सेवा',
  },
  ta: {
    saved:'சேமித்தவை',allResults:'முடிவுகள்',noResults:'பொருத்தங்கள் இல்லை',noResultsText:'வேறு சேவையை முயற்சிக்கவும்.',selectVendor:'சேவை வழங்குநரைத் தேர்ந்தெடுக்கவும்',feedbackPrompt:'மதிப்புரைக்கான பட்டியலைத் தேர்ந்தெடுக்கவும்',
    reviewName:'உங்கள் பெயர்',starLabel:'மதிப்பீட்டைத் தேர்ந்தெடுக்கவும்',
    noRegisteredForReview:'உண்மையான சேவை வழங்குநர் பதிவு செய்த பிறகே மதிப்புரையைச் சமர்ப்பிக்க முடியும்.',
    showContact:'என் சுயவிவரத்தில் தொலைபேசி எண்ணைக் காட்ட அனுமதிக்கிறேன்.',
    availableToggle:'புதிய கோரிக்கைகளை ஏற்கக் கிடைக்கிறது',profilePhoto:'சுயவிவரப் படம் (விருப்பம், அதிகபட்சம் 400 KB)',
    address:'முகவரி',contact:'சேவை வழங்குநரைத் தொடர்புகொள்ளுங்கள்',hidden:'வழங்குநரின் அனுமதியுடன் மட்டுமே தொடர்பு விவரங்கள் காட்டப்படும்.',
    approx:'மத்திய குருகிராமிலிருந்து தோராயமாக',contactUs:'தொடர்பு கொள்ளுங்கள்',contactSoon:'தொடர்பு விவரங்கள் விரைவில் கிடைக்கும்',
    socialSoon:'சமூக சுயவிவரங்கள் விரைவில் கிடைக்கும்',privacy:'தனியுரிமைக் கொள்கை',terms:'விதிமுறைகள் மற்றும் நிபந்தனைகள்',
    localStorageNote:'இந்த முன்மாதிரியில் பதிவு இந்த உலாவியில் சேமிக்கப்படும்; சேவையகத்திற்கு அனுப்பப்படாது.',brandSubline:'எளிய உள்ளூர் சேவை',
  },
  te: {
    saved:'సేవ్ చేసినవి',allResults:'ఫలితాలు',noResults:'సరిపోలికలు లేవు',noResultsText:'మరో సేవను ప్రయత్నించండి.',selectVendor:'సేవా ప్రదాతను ఎంచుకోండి',feedbackPrompt:'సమీక్ష కోసం జాబితాను ఎంచుకోండి',
    reviewName:'మీ పేరు',starLabel:'రేటింగ్‌ను ఎంచుకోండి',
    noRegisteredForReview:'నిజమైన సేవా ప్రదాత నమోదు చేసిన తర్వాతే సమీక్షను సమర్పించవచ్చు.',
    showContact:'నా ప్రొఫైల్‌లో ఫోన్ నంబర్ చూపించడానికి నేను అనుమతి ఇస్తున్నాను.',
    availableToggle:'కొత్త అభ్యర్థనలను స్వీకరించడానికి అందుబాటులో ఉంది',profilePhoto:'ప్రొఫైల్ ఫోటో (ఐచ్ఛికం, గరిష్ఠంగా 400 KB)',
    address:'చిరునామా',contact:'సేవా ప్రదాతను సంప్రదించండి',hidden:'ప్రదాత అనుమతించినప్పుడే సంప్రదింపు వివరాలు కనిపిస్తాయి.',
    approx:'మధ్య గురుగ్రామ్ నుంచి సుమారుగా',contactUs:'సంప్రదించండి',contactSoon:'సంప్రదింపు వివరాలు త్వరలో అందుబాటులో ఉంటాయి',
    socialSoon:'సోషల్ ప్రొఫైళ్లు త్వరలో అందుబాటులో ఉంటాయి',privacy:'గోప్యతా విధానం',terms:'నిబంధనలు మరియు షరతులు',
    localStorageNote:'ఈ ప్రోటోటైప్‌లో నమోదు ఈ బ్రౌజర్‌లో నిల్వ అవుతుంది; సర్వర్‌కు పంపబడదు.',brandSubline:'సులభ స్థానిక సేవలు',
  },
}
Object.entries(additionalWords).forEach(([code, translations]) => {
  words[code] = translations
})
Object.entries(localizedHomeCopy).forEach(([code, translations]) => {
  words[code] = {...words[code], ...translations}
})
Object.entries(localizedSections).forEach(([code, translations]) => {
  words[code] = {...words[code], ...translations}
})
Object.entries(localizedControls).forEach(([code, translations]) => {
  words[code] = {...words[code], ...translations}
})
Object.entries(localizedMoreUI).forEach(([code, translations]) => {
  words[code] = {...words[code], ...translations}
})

const categoryNamesByLanguage = {
  hi: categoryHi,
  pa: ['ਜੁੱਤਿਆਂ ਦੀ ਮੁਰੰਮਤ','ਬੈਗ ਦੀ ਮੁਰੰਮਤ','ਸਾਮਾਨ ਦੀ ਮੁਰੰਮਤ','ਸਿਲਾਈ ਮਸ਼ੀਨ ਦੀ ਮੁਰੰਮਤ','ਫਰਨੀਚਰ ਦੀ ਮੁਰੰਮਤ','ਸਿਲਾਈ ਅਤੇ ਫਿਟਿੰਗ','ਪਾਣੀ ਦੀ ਟੈਂਕੀ ਦੀ ਸਫ਼ਾਈ','ਆਰਓ ਸੇਵਾ','ਚਿਮਨੀ ਦੀ ਸਫ਼ਾਈ','ਮੱਛਰਦਾਨੀ ਲਗਾਉਣਾ','ਦਰਵਾਜ਼ੇ ਦੇ ਤਾਲੇ','ਖਿੜਕੀ ਦੀ ਮੁਰੰਮਤ','ਗੀਜ਼ਰ ਸੇਵਾ','ਇਨਵਰਟਰ ਸੇਵਾ','ਨਾਲੀ ਦੀ ਸਫ਼ਾਈ','ਪਾਣੀ ਦੀ ਮੋਟਰ ਦੀ ਮੁਰੰਮਤ','ਬਾਥਰੂਮ ਲੀਕੇਜ','ਏਸੀ ਦੀ ਦੇਖਭਾਲ','ਚਾਬੀ ਦੀ ਨਕਲ','ਕੱਪੜਿਆਂ ਦੀ ਅਲਟਰੇਸ਼ਨ','ਸਾਈਕਲ ਦੀ ਮੁਰੰਮਤ','ਚਮੜੇ ਦੀ ਮੁਰੰਮਤ','ਜ਼ਿਪਰ ਬਦਲਣਾ','ਕੱਪੜਿਆਂ ਦੀ ਪ੍ਰੈੱਸ','ਬਿਜਲੀ ਮਿਸਤਰੀ','ਪਲੰਬਰ','ਤਰਖਾਣ','ਮਕੈਨਿਕ'],
  ur: ['جوتوں کی مرمت','بیگ کی مرمت','سامان کی مرمت','سلائی مشین کی مرمت','فرنیچر کی مرمت','سلائی اور فٹنگ','پانی کی ٹینکی کی صفائی','آر او سروس','چمنی کی صفائی','مچھر جالی لگانا','دروازے کے تالے','کھڑکی کی مرمت','گیزر سروس','انورٹر سروس','نالی کی صفائی','پانی کی موٹر کی مرمت','باتھ روم لیکیج','اے سی کی دیکھ بھال','چابی کی نقل','کپڑوں کی الٹریشن','سائیکل کی مرمت','چمڑے کی مرمت','زِپ بدلنا','کپڑوں کی استری','الیکٹریشن','پلمبر','بڑھئی','مکینک'],
  gu: ['જૂતાનું સમારકામ','બેગનું સમારકામ','લગેજનું સમારકામ','સિલાઈ મશીનનું સમારકામ','ફર્નિચરનું સમારકામ','સિલાઈ અને ફિટિંગ','પાણીની ટાંકીની સફાઈ','આરઓ સર્વિસિંગ','ચિમનીની સફાઈ','મચ્છરદાની ફિટિંગ','દરવાજાના તાળા','બારીનું સમારકામ','ગીજર સર્વિસિંગ','ઇન્વર્ટર સર્વિસિંગ','ગટર સફાઈ','પાણીની મોટરનું સમારકામ','બાથરૂમ લીકેજ','એસીની જાળવણી','ચાવીની નકલ','કપડાંમાં ફેરફાર','સાયકલનું સમારકામ','ચામડાનું સમારકામ','ઝિપર બદલવું','કપડાંની ઇસ્ત્રી','ઇલેક્ટ્રિશિયન','પ્લમ્બર','સુથાર','મિકેનિક'],
  bn: ['জুতো মেরামত','ব্যাগ মেরামত','লাগেজ মেরামত','সেলাই মেশিন মেরামত','আসবাব মেরামত','সেলাই ও ফিটিং','জলের ট্যাঙ্ক পরিষ্কার','আরও সার্ভিসিং','চিমনি পরিষ্কার','মশারি লাগানো','দরজার তালা','জানালা মেরামত','গিজার সার্ভিসিং','ইনভার্টার সার্ভিসিং','নালা পরিষ্কার','জলের মোটর মেরামত','বাথরুমে জল চোয়ানো','এসি রক্ষণাবেক্ষণ','চাবির নকল','পোশাকের অল্টারেশন','সাইকেল মেরামত','চামড়ার জিনিস মেরামত','চেন বদলানো','কাপড় ইস্ত্রি','ইলেকট্রিশিয়ান','প্লাম্বার','কাঠমিস্ত্রি','মেকানিক'],
  mr: ['बुटांची दुरुस्ती','बॅगची दुरुस्ती','सामानाची दुरुस्ती','शिवणयंत्र दुरुस्ती','फर्निचर दुरुस्ती','शिवणकाम आणि फिटिंग','पाण्याची टाकी स्वच्छता','आरओ सेवा','चिमणी स्वच्छता','मच्छरदाणी बसवणे','दरवाजाचे कुलूप','खिडकी दुरुस्ती','गीझर सेवा','इन्व्हर्टर सेवा','नाली स्वच्छता','पाण्याच्या मोटरची दुरुस्ती','बाथरूम गळती','एसी देखभाल','चावीची नक्कल','कपड्यांचे अल्टरेशन','सायकल दुरुस्ती','चामड्याची दुरुस्ती','झिप बदलणे','कपड्यांची इस्त्री','इलेक्ट्रिशियन','प्लंबर','सुतार','मेकॅनिक'],
  ta: ['காலணி பழுதுபார்ப்பு','பை பழுதுபார்ப்பு','பயணப்பெட்டி பழுதுபார்ப்பு','தையல் இயந்திர பழுதுபார்ப்பு','மரச்சாமான் பழுதுபார்ப்பு','தையல் மற்றும் பொருத்தம்','தண்ணீர் தொட்டி சுத்தம்','RO சேவை','சிம்னி சுத்தம்','கொசு வலை பொருத்துதல்','கதவு பூட்டு நிபுணர்','ஜன்னல் பழுதுபார்ப்பு','கீசர் சேவை','இன்வெர்டர் சேவை','வடிகால் சுத்தம்','தண்ணீர் மோட்டார் பழுது','குளியலறை கசிவு','ஏசி பராமரிப்பு','சாவி நகல்','ஆடை மாற்றுத் தையல்','மிதிவண்டி பழுது','தோல் பொருள் பழுது','ஜிப் மாற்றுதல்','துணி அயர்னிங்','மின்சார நிபுணர்','குழாய் பழுதுபார்ப்பவர்','தச்சர்','வாகன மெக்கானிக்'],
  te: ['చెప్పుల మరమ్మత్తు','బ్యాగ్ మరమ్మత్తు','లగేజీ మరమ్మత్తు','కుట్టు యంత్రం మరమ్మత్తు','ఫర్నిచర్ మరమ్మత్తు','కుట్టు మరియు ఫిట్టింగ్','నీటి ట్యాంక్ శుభ్రపరచడం','ఆర్‌ఓ సేవ','చిమ్నీ శుభ్రపరచడం','దోమతెర అమరిక','తలుపు తాళాల నిపుణుడు','కిటికీ మరమ్మత్తు','గీజర్ సేవ','ఇన్వర్టర్ సేవ','డ్రెయిన్ శుభ్రపరచడం','నీటి మోటార్ మరమ్మత్తు','బాత్రూమ్ లీకేజీ','ఏసీ నిర్వహణ','తాళం చెవి నకలు','దుస్తుల మార్పులు','సైకిల్ మరమ్మత్తు','తోలు వస్తువుల మరమ్మత్తు','జిప్పర్ మార్పు','బట్టల ఇస్త్రీ','ఎలక్ట్రీషియన్','ప్లంబర్','వడ్రంగి','మెకానిక్'],
}
const categoryDescriptionsByLanguage = {
  hi: categoryDescriptionsHi,
  pa: ['ਜੁੱਤੀ ਦੀ ਸੋਲ ਮੁਰੰਮਤ, ਪਾਲਿਸ਼ ਅਤੇ ਦੇਖਭਾਲ','ਬੈਗ ਦੀ ਰੋਜ਼ਾਨਾ ਮੁਰੰਮਤ','ਸੂਟਕੇਸ ਦੇ ਪਹੀਏ, ਤਾਲੇ ਅਤੇ ਹੈਂਡਲ','ਘਰੇਲੂ ਸਿਲਾਈ ਮਸ਼ੀਨ ਦੀ ਸੇਵਾ','ਫਰਨੀਚਰ ਦੀ ਮੁਰੰਮਤ ਅਤੇ ਪਾਲਿਸ਼','ਕੱਪੜਿਆਂ ਦੀ ਸਿਲਾਈ ਅਤੇ ਫਿਟਿੰਗ','ਟੈਂਕੀ ਦੀ ਨਿਯਮਤ ਸਫ਼ਾਈ','ਪਾਣੀ ਦੇ ਫਿਲਟਰ ਦੀ ਸੇਵਾ','ਰਸੋਈ ਦੀ ਚਿਮਨੀ ਦੀ ਸਫ਼ਾਈ','ਖਿੜਕੀ ਅਤੇ ਦਰਵਾਜ਼ੇ ਦੀ ਜਾਲੀ','ਤਾਲੇ ਲਗਾਉਣਾ ਅਤੇ ਮੁਰੰਮਤ','ਸਲਾਈਡਿੰਗ ਖਿੜਕੀ ਅਤੇ ਫਰੇਮ ਦੀ ਮੁਰੰਮਤ','ਗੀਜ਼ਰ ਦੀ ਦੇਖਭਾਲ','ਇਨਵਰਟਰ ਦੀ ਦੇਖਭਾਲ','ਨਾਲੀ ਦੀ ਸਫ਼ਾਈ','ਮੋਟਰ ਦੀ ਜਾਂਚ ਅਤੇ ਮੁਰੰਮਤ','ਲੀਕੇਜ ਦੀ ਜਾਂਚ ਅਤੇ ਮੁਰੰਮਤ','ਮੌਸਮੀ ਏਸੀ ਸੇਵਾ','ਡੁਪਲੀਕੇਟ ਚਾਬੀਆਂ','ਕੱਪੜਿਆਂ ਦੀ ਹੇਮਿੰਗ ਅਤੇ ਫਿਟਿੰਗ','ਪੰਕਚਰ ਅਤੇ ਮਕੈਨਿਕਲ ਮੁਰੰਮਤ','ਚਮੜੇ ਦੀ ਦੇਖਭਾਲ ਅਤੇ ਮੁਰੰਮਤ','ਜ਼ਿਪ ਬਦਲਣਾ','ਕੱਪੜਿਆਂ ਦੀ ਪ੍ਰੈੱਸ','ਤਾਰਾਂ, ਸਵਿੱਚਾਂ ਅਤੇ ਫਿਟਿੰਗ ਦਾ ਕੰਮ','ਨਲ, ਪਾਈਪ ਅਤੇ ਫਿਟਿੰਗ ਦਾ ਕੰਮ','ਦਰਵਾਜ਼ੇ, ਸ਼ੈਲਫ ਅਤੇ ਲੱਕੜ ਦਾ ਕੰਮ','ਦੋਪਹੀਆ ਅਤੇ ਵਾਹਨ ਦੀ ਮੁਰੰਮਤ'],
  ur: ['جوتے کے سول کی مرمت، پالش اور دیکھ بھال','روزمرہ بیگ کی مرمت','سوٹ کیس کے پہیے، تالے اور ہینڈل','گھریلو سلائی مشین کی سروس','فرنیچر کی مرمت اور پالش','کپڑوں کی سلائی اور فٹنگ','ٹینکی کی باقاعدہ صفائی','پانی کے فلٹر کی سروس','باورچی خانے کی چمنی کی صفائی','کھڑکی اور دروازے کی جالی','تالے لگانا اور مرمت','سلائیڈنگ کھڑکی اور فریم کی مرمت','گیزر کی دیکھ بھال','انورٹر کی دیکھ بھال','نالی کی صفائی','موٹر کی جانچ اور مرمت','لیکیج کی جانچ اور مرمت','موسمی اے سی سروس','ڈپلیکیٹ چابیاں','کپڑوں کی ہیم اور فٹنگ','پنکچر اور مکینیکل مرمت','چمڑے کی دیکھ بھال اور مرمت','زِپ تبدیل کرنا','کپڑوں کی استری','وائرنگ، سوئچ اور فٹنگ کا کام','نل، پائپ اور فٹنگ کا کام','دروازے، شیلف اور لکڑی کا کام','موٹر سائیکل اور گاڑی کی مرمت'],
  gu: ['જૂતાના સોલનું સમારકામ, પોલિશ અને સંભાળ','રોજિંદા બેગનું સમારકામ','સૂટકેસનાં પૈડાં, તાળાં અને હેન્ડલ','ઘરેલુ સિલાઈ મશીનની સર્વિસ','ફર્નિચરનું સમારકામ અને પોલિશ','કપડાંની સિલાઈ અને ફિટિંગ','ટાંકીની નિયમિત સફાઈ','પાણીના ફિલ્ટરની સર્વિસ','રસોડાની ચિમનીની સફાઈ','બારી અને દરવાજાની જાળી','તાળાં લગાવવું અને સમારકામ','સ્લાઇડિંગ બારી અને ફ્રેમનું સમારકામ','ગીજરની જાળવણી','ઇન્વર્ટરની જાળવણી','ગટરની સફાઈ','મોટરની તપાસ અને સમારકામ','લીકેજની તપાસ અને સમારકામ','મોસમી એસી સર્વિસિંગ','ડુપ્લિકેટ ચાવીઓ','કપડાંની હેમિંગ અને ફિટિંગ','પંક્ચર અને મિકેનિકલ સમારકામ','ચામડાની સંભાળ અને સમારકામ','ઝિપર બદલવું','કપડાંની ઇસ્ત્રી','વાયરિંગ, સ્વિચ અને ફિટિંગનું કામ','નળ, પાઇપ અને ફિટિંગનું કામ','દરવાજા, શેલ્ફ અને લાકડાનું કામ','બાઈક અને વાહનની મરામત'],
  bn: ['জুতোর সোল মেরামত, পালিশ ও যত্ন','ব্যাগের দৈনন্দিন মেরামত','স্যুটকেসের চাকা, তালা ও হাতল','বাড়ির সেলাই মেশিন পরিষেবা','আসবাব মেরামত ও পালিশ','পোশাক সেলাই ও ফিটিং','নিয়মিত ট্যাঙ্ক পরিষ্কার','জল পরিশোধক পরিষেবা','রান্নাঘরের চিমনি পরিষ্কার','জানালা ও দরজার জালি','তালা লাগানো ও মেরামত','স্লাইডিং জানালা ও ফ্রেম মেরামত','গিজারের যত্ন','ইনভার্টারের যত্ন','নালা পরিষ্কার','মোটর পরীক্ষা ও মেরামত','জল চোয়ানো পরীক্ষা ও মেরামত','মৌসুমি এসি পরিষেবা','ডুপ্লিকেট চাবি','পোশাকের হেম ও ফিটিং','পাংচার ও যান্ত্রিক মেরামত','চামড়ার জিনিসের যত্ন ও মেরামত','চেন বদলানো','কাপড় ইস্ত্রি','ওয়্যারিং, সুইচ ও ফিটিংয়ের কাজ','কল, পাইপ ও ফিটিংয়ের কাজ','দরজা, তাক ও কাঠের কাজ','বাইক ও গাড়ির মেরামত'],
  mr: ['बुटाच्या तळाची दुरुस्ती, पॉलिश आणि देखभाल','दैनंदिन बॅगची दुरुस्ती','सूटकेसची चाके, कुलूप आणि हँडल','घरगुती शिवणयंत्राची सेवा','फर्निचर दुरुस्ती आणि पॉलिश','कपड्यांचे शिवणकाम आणि फिटिंग','टाकीची नियमित स्वच्छता','पाणी शुद्धीकरण यंत्राची सेवा','स्वयंपाकघरातील चिमणी स्वच्छता','खिडकी आणि दरवाजाची जाळी','कुलूप बसवणे आणि दुरुस्ती','सरकत्या खिडकी आणि फ्रेमची दुरुस्ती','गीझरची देखभाल','इन्व्हर्टरची देखभाल','नाली स्वच्छता','मोटर तपासणी आणि दुरुस्ती','गळती तपासणी आणि दुरुस्ती','हंगामी एसी सेवा','डुप्लिकेट चाव्या','कपड्यांची हेमिंग आणि फिटिंग','पंक्चर आणि यांत्रिक दुरुस्ती','चामड्याची निगा आणि दुरुस्ती','झिप बदलणे','कपड्यांची इस्त्री','वायरिंग, स्विच आणि फिटिंगचे काम','नळ, पाईप आणि फिटिंगचे काम','दरवाजे, शेल्फ आणि लाकडी काम','दुचाकी आणि वाहन दुरुस्ती'],
  ta: ['காலணி அடிப்பகுதி பழுது, பாலிஷ் மற்றும் பராமரிப்பு','அன்றாட பை பழுதுபார்ப்பு','சூட்கேஸ் சக்கரம், பூட்டு மற்றும் கைப்பிடி','வீட்டு தையல் இயந்திர சேவை','மரச்சாமான் பழுது மற்றும் பாலிஷ்','ஆடை தையல் மற்றும் பொருத்தம்','தொட்டி வழக்கமான சுத்தம்','நீர் சுத்திகரிப்பு சேவை','சமையலறை சிம்னி சுத்தம்','ஜன்னல் மற்றும் கதவு வலை','பூட்டு பொருத்துதல் மற்றும் பழுது','நகரும் ஜன்னல் மற்றும் சட்ட பழுது','கீசர் பராமரிப்பு','இன்வெர்டர் பராமரிப்பு','வடிகால் சுத்தம்','மோட்டார் சோதனை மற்றும் பழுது','கசிவு கண்டறிதல் மற்றும் பழுது','பருவகால ஏசி சேவை','நகல் சாவிகள்','ஆடை ஓரம் மற்றும் பொருத்தம்','பஞ்சர் மற்றும் இயந்திர பழுது','தோல் பராமரிப்பு மற்றும் பழுது','ஜிப் மாற்றுதல்','துணி இஸ்திரி','வயரிங், சுவிட்ச் மற்றும் பொருத்தும் வேலை','குழாய், பைப் மற்றும் பொருத்தும் வேலை','கதவு, அலமாரி மற்றும் மர வேலை','இருசக்கர வாகனம் மற்றும் வாகன பழுது'],
  te: ['చెప్పుల సోల్ మరమ్మత్తు, పాలిష్ మరియు సంరక్షణ','రోజువారీ బ్యాగ్ మరమ్మత్తు','సూట్‌కేస్ చక్రాలు, తాళాలు మరియు హ్యాండిల్స్','ఇంటి కుట్టు యంత్రం సర్వీసింగ్','ఫర్నిచర్ మరమ్మత్తు మరియు పాలిష్','దుస్తుల కుట్టు మరియు ఫిట్టింగ్','ట్యాంక్‌ను క్రమం తప్పకుండా శుభ్రపరచడం','నీటి శుద్ధి యంత్రం సేవ','వంటగది చిమ్నీ శుభ్రపరచడం','కిటికీ మరియు తలుపు మెష్','తాళాలు అమర్చడం మరియు మరమ్మత్తు','స్లైడింగ్ కిటికీ మరియు ఫ్రేమ్ మరమ్మత్తు','గీజర్ నిర్వహణ','ఇన్వర్టర్ నిర్వహణ','డ్రెయిన్ శుభ్రపరచడం','మోటార్ తనిఖీ మరియు మరమ్మత్తు','లీకేజీ గుర్తింపు మరియు మరమ్మత్తు','సీజనల్ ఏసీ సర్వీసింగ్','నకిలీ తాళం చెవులు','దుస్తుల హేమ్ మరియు ఫిట్టింగ్','పంచర్ మరియు మెకానికల్ మరమ్మత్తు','తోలు సంరక్షణ మరియు మరమ్మత్తు','జిప్పర్ మార్చడం','బట్టల ఇస్త్రీ','వైరింగ్, స్విచ్‌లు మరియు ఫిట్టింగ్ పని','కుళాయిలు, పైపులు మరియు ఫిట్టింగ్ పని','తలుపులు, అల్మారాలు మరియు చెక్క పని','బైక్ మరియు వాహన మరమ్మత్తు'],
}

const seedVendors = [
  {id:'demo-1',name:'Ravi Shoe Care',categoryId:'shoe-restoration',locality:'Sector 29',address:'Leisure Valley Road, Sector 29',hours:'10:00 AM – 8:00 PM',description:'SAMPLE LISTING · Shoe sole repair, polishing and everyday footwear care.',distance:'1.2 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:true,reviews:[]},
  {id:'demo-2',name:'Meena Stitch Studio',categoryId:'tailoring',locality:'Sushant Lok I',address:'A Block Market, Sushant Lok I',hours:'10:30 AM – 7:30 PM',description:'SAMPLE LISTING · Tailoring alterations, hems and fitting adjustments.',distance:'2.8 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-3',name:'Gurgaon Bag & Zip Fix',categoryId:'bag-repair',locality:'Sector 14',address:'Old Delhi Road, Sector 14',hours:'11:00 AM – 8:00 PM',description:'SAMPLE LISTING · Bag repairs, leather care and zipper replacement.',distance:'4.1 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-4',name:'Aman Home Care',categoryId:'ro-service',locality:'Palam Vihar',address:'C Block Market, Palam Vihar',hours:'9:00 AM – 6:00 PM',description:'SAMPLE LISTING · RO servicing and home water purifier maintenance.',distance:'7.3 km',available:false,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-5',name:'Sector 56 Furniture Works',categoryId:'furniture-restoration',locality:'Sector 56',address:'HUDA Market, Sector 56',hours:'10:00 AM – 7:00 PM',description:'SAMPLE LISTING · Furniture repair, restoration and polishing.',distance:'5.6 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-6',name:'CoolAir Service Desk',categoryId:'ac-maintenance',locality:'DLF Phase 3',address:'Nathupur Road, DLF Phase 3',hours:'8:30 AM – 7:00 PM',description:'SAMPLE LISTING · AC maintenance and seasonal servicing.',distance:'6.4 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:true,reviews:[]},
  {id:'demo-7',name:'Quick Key & Lock',categoryId:'door-lock',locality:'Sector 31',address:'HUDA Market, Sector 31',hours:'9:30 AM – 8:30 PM',description:'SAMPLE LISTING · Door lock fitting, repair and key duplication.',distance:'2.5 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-8',name:'Sew Easy Service',categoryId:'sewing-machine',locality:'Sector 15 Part 2',address:'Market Road, Sector 15 Part 2',hours:'10:00 AM – 6:30 PM',description:'SAMPLE LISTING · Home sewing machine servicing and repair.',distance:'3.7 km',available:false,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-9',name:'CleanFlow Gurgaon',categoryId:'drain-cleaning',locality:'Sector 46',address:'Community Centre, Sector 46',hours:'8:00 AM – 6:00 PM',description:'SAMPLE LISTING · Drain clearing and basic bathroom leakage repairs.',distance:'4.8 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-10',name:'Cycle Point Workshop',categoryId:'bicycle-repair',locality:'Sector 10A',address:'Near Community Park, Sector 10A',hours:'9:00 AM – 8:00 PM',description:'SAMPLE LISTING · Bicycle puncture repairs and basic mechanical service.',distance:'6.1 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-11',name:'Bright Home Electric',categoryId:'geyser',locality:'Sector 23',address:'Palam Vihar Extension Road, Sector 23',hours:'9:00 AM – 7:00 PM',description:'SAMPLE LISTING · Geyser servicing and home appliance maintenance.',distance:'7.0 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-12',name:'Press & Fold',categoryId:'ironing',locality:'Sector 40',address:'Main Market, Sector 40',hours:'8:00 AM – 9:00 PM',description:'SAMPLE LISTING · Everyday ironing and garment pressing services.',distance:'3.3 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-13',name:'Travel Gear Fix',categoryId:'luggage-repair',locality:'Sector 17',address:'Market Road, Sector 17',hours:'10:00 AM – 7:00 PM',description:'SAMPLE LISTING · Suitcase wheel, lock and handle repair.',distance:'2.0 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-14',name:'ClearTank Home Service',categoryId:'water-tank',locality:'Sector 45',address:'Community Market, Sector 45',hours:'8:00 AM – 5:00 PM',description:'SAMPLE LISTING · Home water tank cleaning service.',distance:'4.4 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-15',name:'KitchenCare Chimney Works',categoryId:'chimney',locality:'DLF Phase 2',address:'Central Arcade, DLF Phase 2',hours:'9:00 AM – 6:00 PM',description:'SAMPLE LISTING · Kitchen chimney cleaning and maintenance.',distance:'5.2 km',available:false,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-16',name:'Mesh & More',categoryId:'mosquito-net',locality:'Sector 50',address:'Nirvana Country Road, Sector 50',hours:'9:30 AM – 6:30 PM',description:'SAMPLE LISTING · Mosquito mesh fitting for windows and doors.',distance:'6.0 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-17',name:'SlideRight Window Repair',categoryId:'window-repair',locality:'Sector 43',address:'Golf Course Road, Sector 43',hours:'10:00 AM – 6:00 PM',description:'SAMPLE LISTING · Sliding window, roller and frame repairs.',distance:'3.8 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-18',name:'PowerCare Inverter Service',categoryId:'inverter',locality:'Sector 22',address:'Palam Vihar Road, Sector 22',hours:'9:00 AM – 7:00 PM',description:'SAMPLE LISTING · Inverter inspection and routine servicing.',distance:'6.7 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-19',name:'MotorMitra Services',categoryId:'water-motor',locality:'Sector 38',address:'Taj Nagar Road, Sector 38',hours:'8:30 AM – 6:30 PM',description:'SAMPLE LISTING · Home water motor inspection and repair.',distance:'3.9 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-20',name:'LeakFix Bathroom Care',categoryId:'bathroom-leakage',locality:'Sector 57',address:'Hong Kong Bazaar Road, Sector 57',hours:'9:00 AM – 6:00 PM',description:'SAMPLE LISTING · Bathroom leakage inspection and repair.',distance:'6.2 km',available:false,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-21',name:'KeyCraft Duplicate Keys',categoryId:'key-duplication',locality:'Sector 12',address:'Main Market, Sector 12',hours:'10:00 AM – 8:00 PM',description:'SAMPLE LISTING · Duplicate keys and basic lock assistance.',distance:'3.5 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-22',name:'Leather Revival Studio',categoryId:'leather-repair',locality:'Sector 4',address:'Railway Road Market, Sector 4',hours:'10:30 AM – 7:00 PM',description:'SAMPLE LISTING · Leather accessory repair and care.',distance:'4.2 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-23',name:'The Stitch Bench',categoryId:'stitching',locality:'Sector 21',address:'Old Delhi Road, Sector 21',hours:'10:00 AM – 7:00 PM',description:'SAMPLE LISTING · Stitching and fitting alterations for everyday wear.',distance:'5.1 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-24',name:'Zip Rescue',categoryId:'zipper-replacement',locality:'Sector 9',address:'Main Market, Sector 9',hours:'10:00 AM – 7:30 PM',description:'SAMPLE LISTING · Zipper replacement and chain repairs for bags and clothing.',distance:'4.7 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-25',name:'BrightWire Home Services',categoryId:'electrician',locality:'Sector 29',address:'Leisure Valley Road, Sector 29',hours:'9:00 AM – 7:00 PM',description:'SAMPLE LISTING · Home wiring, switches and electrical fittings.',distance:'3.2 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-26',name:'FlowLine Plumbing',categoryId:'plumber',locality:'Sector 14',address:'Old Delhi Road, Sector 14',hours:'8:30 AM – 6:30 PM',description:'SAMPLE LISTING · Tap, pipe and bathroom fitting repairs.',distance:'4.1 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-27',name:'Woodwork Neighbourhood Shop',categoryId:'carpenter',locality:'Sector 56',address:'HUDA Market, Sector 56',hours:'10:00 AM – 7:00 PM',description:'SAMPLE LISTING · Door, shelf and household woodwork repairs.',distance:'5.6 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
  {id:'demo-28',name:'Roadside Motor Workshop',categoryId:'mechanic',locality:'Sector 31',address:'HUDA Market, Sector 31',hours:'9:30 AM – 8:00 PM',description:'SAMPLE LISTING · Bicycle and two-wheeler inspection and repairs.',distance:'2.5 km',available:true,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[]},
]

const additionalSampleDetails = [
  ['Sole & Shine Care','Sector 14','Huda Market, Sector 14','9:30 AM – 7:00 PM','Shoe restoration and polishing'],
  ['Hemline Alterations','Sector 56','HUDA Market, Sector 56','10:00 AM – 8:00 PM','Tailoring alterations, hemming and fitting'],
  ['BagCare Workshop','Sector 31','Sector 31 Market','10:00 AM – 7:00 PM','Bag stitching, handle and zipper repair'],
  ['StitchTech Service','Sector 15 Part 2','Sector 15 Part 2 Market','9:00 AM – 6:00 PM','Home sewing machine servicing and repair'],
  ['Restore Woodworks','Sector 46','Community Market, Sector 46','10:00 AM – 6:30 PM','Furniture repair, restoration and polishing'],
  ['Fit & Finish Tailors','Sector 10A','Sector 10A Market','10:30 AM – 8:00 PM','Everyday stitching, fitting and alterations'],
  ['TankFresh Services','Sector 21','Sector 21 Market','8:00 AM – 5:00 PM','Residential water tank cleaning'],
  ['PureFlow RO Care','Sector 4','Railway Road Market, Sector 4','9:00 AM – 6:00 PM','RO purifier servicing and filter maintenance'],
  ['ChimneyCare Local','Sector 40','HUDA Market, Sector 40','9:30 AM – 6:30 PM','Kitchen chimney cleaning and maintenance'],
  ['SafeMesh Installers','Sector 22','Sector 22 Market','9:00 AM – 6:00 PM','Window and door mosquito mesh installation'],
  ['SecureLatch Services','Sector 17','Sector 17 Market','10:00 AM – 7:00 PM','Door lock fitting, inspection and repair'],
  ['WindowWorks Repair','Palam Vihar','Palam Vihar Market','9:30 AM – 6:30 PM','Sliding window rollers and frame repair'],
  ['GeyserCare Home Service','Sector 45','Sector 45 Market','9:00 AM – 6:00 PM','Geyser inspection and routine servicing'],
  ['PowerBack Inverter Care','Sector 23','Sector 23 Market','9:00 AM – 7:00 PM','Inverter inspection and battery servicing'],
  ['ClearFlow Drain Care','Sector 12','Sector 12 Market','8:30 AM – 6:00 PM','Household drain clearing and cleaning'],
  ['MotorMend Services','Sector 57','Hong Kong Bazaar Road, Sector 57','9:00 AM – 6:30 PM','Water motor inspection and repair'],
  ['DrySpace Plumbing','Sector 43','Sector 43 Market','9:00 AM – 7:00 PM','Bathroom leakage inspection and repair'],
  ['CoolCare AC Service','Sector 50','Nirvana Country Road, Sector 50','9:00 AM – 6:00 PM','Seasonal AC maintenance and servicing'],
  ['KeyPoint Duplication','Sector 29','Leisure Valley Road, Sector 29','10:00 AM – 8:00 PM','Duplicate keys and basic key cutting'],
  ['Thread & Fit Studio','Sector 15 Part 2','Sector 15 Part 2 Market','10:00 AM – 7:00 PM','Clothing alterations, hems and fitting'],
  ['CycleMitra Repair','Sector 38','Taj Nagar Road, Sector 38','9:00 AM – 7:00 PM','Bicycle puncture and mechanical repair'],
  ['LeatherCare Studio','DLF Phase 2','Central Arcade, DLF Phase 2','10:30 AM – 7:00 PM','Leather accessory care and repair'],
  ['Zip & Stitch Repair','Sector 14','Old Delhi Road, Sector 14','10:00 AM – 7:30 PM','Zipper replacement for bags and clothing'],
  ['PressPoint Ironing','Sushant Lok I','A Block Market, Sushant Lok I','8:00 AM – 8:00 PM','Garment pressing and ironing services'],
  ['Switch & Wire Services','Sector 21','Sector 21 Market','9:00 AM – 6:30 PM','Electrical wiring, switches and household fittings'],
  ['TapFix Plumbing','Sector 43','Sector 43 Market','9:00 AM – 7:00 PM','Tap, pipe and home plumbing repairs'],
  ['Carve & Care Woodworks','Sector 10A','Sector 10A Market','10:00 AM – 6:30 PM','Door, shelf and furniture woodwork repairs'],
  ['Two-Wheeler Repair Point','Sector 38','Taj Nagar Road, Sector 38','9:00 AM – 7:30 PM','Bicycle and two-wheeler mechanical repairs'],
].map(([name,locality,address,hours,service],index)=>({
  id:`demo-extra-${index+1}`,name,categoryId:seedVendors[index].categoryId,locality,address,hours,
  description:`SAMPLE LISTING · ${service}.`,distance:`${(1.8 + index * 0.3).toFixed(1)} km`,
  available:index % 5 !== 2,demo:true,contact:'',contactConsent:false,verified:false,featured:false,reviews:[],
}))
const sampleDemoFeedback = [
  {id:'sample-review-demo-1', vendorId:'demo-1', name:'Demo example', rating:5, comment:'Sample only: the repair was finished quickly and the shoes looked neat.', sample:true},
  {id:'sample-review-demo-2', vendorId:'demo-2', name:'Demo example', rating:4, comment:'Sample only: the alteration fit well and was ready when expected.', sample:true},
  {id:'sample-review-demo-3', vendorId:'demo-3', name:'Demo example', rating:5, comment:'Sample only: the zipper repair was explained clearly.', sample:true},
  {id:'sample-review-demo-6', vendorId:'demo-6', name:'Demo example', rating:4, comment:'Sample only: the service details and timing were easy to understand.', sample:true},
  {id:'sample-review-demo-7', vendorId:'demo-7', name:'Demo example', rating:5, comment:'Sample only: the lock service information was helpful.', sample:true},
  {id:'sample-review-demo-25', vendorId:'demo-25', name:'Demo example', rating:5, comment:'Sample only: the electrician explained the repair clearly.', sample:true},
]
const initialVendors = [...seedVendors, ...additionalSampleDetails].map(vendor => ({
  ...vendor,
  reviews:[...vendor.reviews, ...sampleDemoFeedback.filter(review => review.vendorId === vendor.id)],
}))
const sampleFeedbackEntries = sampleDemoFeedback.map(review => ({
  ...review,
  vendorName:initialVendors.find(vendor => vendor.id === review.vendorId)?.name || '',
}))
const addedSampleVendors = [
  ...seedVendors.filter(v => Number(v.id.replace('demo-', '')) > 24),
  ...additionalSampleDetails.filter(v => Number(v.id.replace('demo-extra-', '')) > 24),
]
const load = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback } catch { return fallback }
}
const loadVendors = () => {
  const stored = load('apna-vendors', null)
  const valid = Array.isArray(stored) && stored.every(v => v && typeof v.name === 'string' && typeof v.categoryId === 'string' && Array.isArray(v.reviews))
  if (!valid) {
    localStorage.setItem('apna-sample-version', '3')
    return initialVendors
  }
  const migrated = stored.map(v => v.demo ? {...v, description:v.description?.replace(/^DEMO DATA\s*[·—-]\s*/i, 'SAMPLE LISTING · ')} : v)
  if (localStorage.getItem('apna-sample-version') !== '3') {
    const savedIds = new Set(migrated.map(v => v.id))
    localStorage.setItem('apna-sample-version', '3')
    return [...migrated, ...addedSampleVendors.filter(v => !savedIds.has(v.id))]
  }
  return migrated
}

function Logo({subline = 'LOCAL, MADE SIMPLE', homeLabel = 'ServiceHub home'} = {}) {
  return <a className="brand" href="#home" aria-label={homeLabel}><span className="brand-symbol"><Store size={21}/></span><span><b>ServiceHub</b><small>{subline}</small></span></a>
}

function ListenButton({label, onClick, className = ''}) {
  return <button type="button" className={`read-aloud ${className}`} onClick={onClick} title={label} aria-label={label}><Volume2 size={15}/><span>{label}</span></button>
}

function VendorFeedback({
  vendor, reviews, loading, submitting, name, rating, comment, error,
  onNameChange, onRatingChange, onCommentChange, onSubmit, onDemoFeedback, t, copy,
}) {
  return <section className="vendor-feedback" aria-label={t('reviews')}>
    <h3>{t('reviews')}</h3>
    {vendor.demo && <p className="feedback-demo-note">{copy.demo}</p>}
    {vendor.demo && <a className="feedback-demo-cta" href="#reviews" onClick={onDemoFeedback}>{copy.demoCta || feedbackCopy.en.demoCta}</a>}
    {loading && <p role="status">{copy.loading}</p>}
    {error && <p className="feedback-error" role="alert">{error}</p>}
    {!loading && !error && reviews.length === 0 && <p className="feedback-empty">{copy.empty}</p>}
    <div className="vendor-review-list">{reviews.map(review => (
      <article className="vendor-review" key={review.id}>
        <div className="vendor-review-heading">
          <strong>{review.name || copy.customer}</strong>
          <span className="feedback-stars" aria-label={`${review.rating} / 5`}>
            {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
          </span>
        </div>
        <p>{review.comment}</p>
        {review.sample && <small className="feedback-sample-label">{copy.sample}</small>}
      </article>
    ))}</div>
    {!vendor.demo && <form className="feedback-form" onSubmit={onSubmit}>
      <label>{t('reviewName')}
        <input maxLength="80" value={name} onChange={event => onNameChange(event.target.value)}/>
      </label>
        <small className="feedback-public-note">{copy.publicNote}</small>
      <label>{t('starLabel')}
        <select value={rating} onChange={event => onRatingChange(Number(event.target.value))}>
          {[5, 4, 3, 2, 1].map(score => <option key={score} value={score}>{score} / 5</option>)}
        </select>
      </label>
      <label>{t('reviewPlaceholder')}
        <textarea required minLength="3" maxLength="600" rows="3" value={comment} onChange={event => onCommentChange(event.target.value)}/>
      </label>
      <button className="button button-primary" type="submit" disabled={submitting}>
        {submitting ? copy.loading : t('submitReview')}
      </button>
    </form>}
  </section>
}

function App() {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('apna-language')
    return appLanguages.some(([code]) => code === saved) ? saved : 'en'
  })
  const [theme, setTheme] = useState(() => localStorage.getItem('apna-theme') || 'light')
  const [vendors, setVendors] = useState(() => isSupabaseConfigured ? initialVendors : loadVendors())
  const [customCategories, setCustomCategories] = useState(() => isSupabaseConfigured ? [] : load('apna-categories', []))
  const [favourites, setFavourites] = useState(() => load('apna-favourites', []))
  const [reports, setReports] = useState(() => isSupabaseConfigured ? [] : load('apna-reports', []))
  const [mode, setMode] = useState('home')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [userLocation, setUserLocation] = useState(null)
  const [selected, setSelected] = useState(null)
  const [feedbackEntries, setFeedbackEntries] = useState([])
  const [feedbackName, setFeedbackName] = useState('')
  const [feedbackRating, setFeedbackRating] = useState(5)
  const [feedbackComment, setFeedbackComment] = useState('')
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false)
  const [feedbackError, setFeedbackError] = useState('')
  const [communityReviews, setCommunityReviews] = useState(sampleFeedbackEntries)
  const [communityFeedbackVendor, setCommunityFeedbackVendor] = useState('')
  const [communityFeedbackName, setCommunityFeedbackName] = useState('')
  const [communityFeedbackRating, setCommunityFeedbackRating] = useState(5)
  const [communityFeedbackComment, setCommunityFeedbackComment] = useState('')
  const [communityFeedbackLoading, setCommunityFeedbackLoading] = useState(false)
  const [communityFeedbackError, setCommunityFeedbackError] = useState('')
  const [communityFeedbackSubmitting, setCommunityFeedbackSubmitting] = useState(false)
  const [complaintName, setComplaintName] = useState('')
  const [complaintContact, setComplaintContact] = useState('')
  const [complaintVendor, setComplaintVendor] = useState('')
  const [complaintMessage, setComplaintMessage] = useState('')
  const [complaintError, setComplaintError] = useState('')
  const [complaintSubmitting, setComplaintSubmitting] = useState(false)
  const [complaints, setComplaints] = useState([])
  const [pendingFeedback, setPendingFeedback] = useState([])
  const [showFavourites, setShowFavourites] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [notice, setNotice] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [vendorForm, setVendorForm] = useState(null)
  const [speechActive, setSpeechActive] = useState(false)
  const [speechPaused, setSpeechPaused] = useState(false)
  const speechSessionRef = useRef(0)
  const [adminUser, setAdminUser] = useState(null)
  const [adminAccessUserId, setAdminAccessUserId] = useState(null)
  const [adminAccessReady, setAdminAccessReady] = useState(!isSupabaseConfigured)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [recoveryRequestBusy, setRecoveryRequestBusy] = useState(false)
  const [recoveryRequestMessage, setRecoveryRequestMessage] = useState('')
  const [recoveryRequestError, setRecoveryRequestError] = useState(false)
  const [passwordRecovery, setPasswordRecovery] = useState(initialPasswordRecoveryRedirect)
  const [recoveryPassword, setRecoveryPassword] = useState('')
  const [recoveryPasswordConfirm, setRecoveryPasswordConfirm] = useState('')
  const [recoveryError, setRecoveryError] = useState('')
  const [recoveryBusy, setRecoveryBusy] = useState(false)
  const [backendError, setBackendError] = useState('')
  const [dataRevision, setDataRevision] = useState(0)
  const [adminBusy, setAdminBusy] = useState(false)
  const t = key => words[language]?.[key] || words.en[key] || key
  const gps = gpsCopy[language] || gpsCopy.en
  const feedbackText = feedbackCopy[language] || feedbackCopy.en
  const community = communityCopy[language] || communityCopy.en
  const allCategories = [...categories, ...customCategories]
  const isAdmin = Boolean(adminUser?.id && adminAccessUserId === adminUser.id)
  const approvedProviders = vendors.filter(vendor => !vendor.demo && vendor.status === 'approved' && !vendor.blocked)
  const canSubmitCommunityFeedback = Boolean(supabase && approvedProviders.length && communityFeedbackVendor)
  const categoryName = id => {
    const category = allCategories.find(item => item[0] === id)
    if (!category) return id
    const index = categories.findIndex(item => item[0] === id)
    const localized = categoryNamesByLanguage[language]
    return Array.isArray(localized) ? localized[index] || category[1] : localized?.[id] || category[1]
  }
  const categoryDescription = id => {
    const index = categories.findIndex(item => item[0] === id)
    return categoryDescriptionsByLanguage[language]?.[index] || allCategories.find(item => item[0] === id)?.[3] || ''
  }
  const vendorDescription = vendor => vendor.demo ? categoryDescription(vendor.categoryId) : vendor.description
  const vendorDistance = vendor => userLocation
    ? Number.isFinite(vendor.distanceKm) ? `${vendor.distanceKm.toFixed(1)} km` : ''
    : vendor.distance
  const selectedFeedback = selected?.demo ? selected.reviews || [] : feedbackEntries

  useEffect(() => { localStorage.setItem('apna-language', language); document.documentElement.lang = language }, [language])
  useEffect(() => { localStorage.setItem('apna-theme', theme); document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { if (!isSupabaseConfigured) localStorage.setItem('apna-categories', JSON.stringify(customCategories)) }, [customCategories])
  useEffect(() => { localStorage.setItem('apna-favourites', JSON.stringify(favourites)) }, [favourites])
  useEffect(() => { if (!isSupabaseConfigured) localStorage.setItem('apna-reports', JSON.stringify(reports)) }, [reports])
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer) }, [notice])
  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    supabase.auth.getSession().then(({data, error}) => {
      if (!active) return
      if (error) {
        console.error('Unable to restore the admin session', error)
        setBackendError('Your admin session could not be restored. Please sign in again.')
      } else {
        setAdminUser(data.session?.user || null)
      }
      setAuthReady(true)
    })
    const {data: {subscription}} = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
      setAdminUser(session?.user || null)
      setAuthReady(true)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])
  useEffect(() => {
    if (!supabase || !adminUser) {
      setAdminAccessUserId(null)
      setAdminAccessReady(true)
      return undefined
    }

    let active = true
    setAdminAccessReady(false)
    const verifyOwnerAccess = async () => {
      try {
        const {data, error} = await supabase.rpc('is_apna_admin')
        if (error) throw error
        if (active) {
          setAdminAccessUserId(data === true ? adminUser.id : null)
        }
      } catch (error) {
        if (!active) return
        console.error('Unable to verify owner admin access', error)
        setBackendError('Admin access could not be verified. Apply the latest database migration.')
        setAdminAccessUserId(null)
      } finally {
        if (active) setAdminAccessReady(true)
      }
    }
    verifyOwnerAccess()
    return () => { active = false }
  }, [adminUser])
  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    const loadListings = async () => {
      setBackendError('')
      let data
      let error
      try {
        const request = userLocation && !isAdmin
          ? supabase.rpc('vendor_directory_nearby', {
            user_latitude:userLocation.latitude,
            user_longitude:userLocation.longitude,
          })
          : supabase.from(isAdmin && mode === 'admin' ? 'vendors' : 'vendor_directory')
            .select('*')
            .order('created_at', {ascending:false})
        const response = await request
        data = response.data
        error = response.error
      } catch (requestError) {
        if (!active) return
        console.error('Unable to load vendor listings', requestError)
        setBackendError('Vendor listings could not be loaded. Please try again later.')
        return
      }
      if (!active) return
      if (error) {
        console.error('Unable to load vendor listings', error)
        setBackendError('Vendor listings could not be loaded. Please try again later.')
        return
      }
      const samples = userLocation
        ? initialVendors.map(vendor => ({...vendor, distance:'', distanceKm:null}))
        : initialVendors
      const loadedVendors = (data || []).map(vendorFromRow)
      const vendorsWithDistances = userLocation && isAdmin
        ? loadedVendors.map(vendor => {
          const distanceKm = distanceBetween(
            userLocation.latitude,
            userLocation.longitude,
            vendor.serviceLatitude,
            vendor.serviceLongitude,
          )
          return distanceKm === null
            ? vendor
            : {...vendor, distanceKm, distance:`${distanceKm.toFixed(1)} km`}
        })
        : loadedVendors
      setVendors([...samples, ...vendorsWithDistances])
    }
    loadListings()
    return () => { active = false }
  }, [isAdmin, dataRevision, userLocation, mode])
  useEffect(() => {
    setFeedbackName('')
    setFeedbackRating(5)
    setFeedbackComment('')
    setFeedbackError('')
    setFeedbackEntries([])
    if (!selected || selected.demo || !supabase) {
      setFeedbackLoading(false)
      return undefined
    }

    let active = true
    setFeedbackLoading(true)
    supabase.from('vendor_feedback_directory')
      .select('*')
      .eq('vendor_id', selected.id)
      .order('created_at', {ascending:false})
      .then(({data, error}) => {
        if (!active) return
        if (error) {
          console.error('Unable to load vendor feedback', error)
          setFeedbackError(feedbackText.loadError)
          setFeedbackEntries([])
        } else {
          setFeedbackEntries((data || []).map(row => ({
            id:row.id,
            vendorId:row.vendor_id,
            name:row.reviewer_name || '',
            rating:row.rating,
            comment:row.comment,
            sample:false,
          })))
        }
        setFeedbackLoading(false)
      })
      .catch(error => {
        if (!active) return
        console.error('Unable to load vendor feedback', error)
        setFeedbackError(feedbackText.loadError)
        setFeedbackEntries([])
        setFeedbackLoading(false)
      })
    return () => { active = false }
  }, [selected?.id, selected?.demo, dataRevision, language])
  useEffect(() => {
    if (!supabase) {
      setCommunityReviews(sampleFeedbackEntries)
      setCommunityFeedbackLoading(false)
      return undefined
    }

    let active = true
    setCommunityFeedbackLoading(true)
    supabase.from('vendor_feedback_directory')
      .select('*')
      .order('created_at', {ascending:false})
      .limit(40)
      .then(({data, error}) => {
        if (!active) return
        if (error) {
          console.error('Unable to load community feedback', error)
          setCommunityFeedbackError(community.feedbackLoadError)
          setCommunityReviews(sampleFeedbackEntries)
        } else {
          setCommunityFeedbackError('')
          setCommunityReviews([
            ...sampleFeedbackEntries,
            ...(data || []).map(row => ({
              id:row.id,
              vendorId:row.vendor_id,
              vendorName:row.vendor_name || '',
              name:row.reviewer_name || '',
              rating:row.rating,
              comment:row.comment,
              createdAt:row.created_at,
              sample:false,
            })),
          ])
        }
        setCommunityFeedbackLoading(false)
      })
      .catch(error => {
        if (!active) return
        console.error('Unable to load community feedback', error)
        setCommunityFeedbackError(community.feedbackLoadError)
        setCommunityReviews(sampleFeedbackEntries)
        setCommunityFeedbackLoading(false)
      })
    return () => { active = false }
  }, [dataRevision, language])
  useEffect(() => {
    if (approvedProviders.length && !approvedProviders.some(vendor => vendor.id === communityFeedbackVendor)) {
      setCommunityFeedbackVendor(approvedProviders[0].id)
    } else if (!approvedProviders.length && communityFeedbackVendor) {
      setCommunityFeedbackVendor('')
    }
  }, [vendors, communityFeedbackVendor])
  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    supabase.from('service_categories').select('*').order('label').then(({data, error}) => {
      if (!active) return
      if (error) {
        console.error('Unable to load service categories', error)
        setBackendError('Service categories could not be loaded. Please try again later.')
      } else {
        setCustomCategories((data || []).map(categoryFromRow).filter(([id]) => !categories.some(([builtInId]) => builtInId === id)))
      }
    })
    return () => { active = false }
  }, [dataRevision])
  useEffect(() => {
    if (!supabase) return undefined
    if (!isAdmin) {
      setReports([])
      return undefined
    }
    let active = true
    supabase.from('listing_reports').select('*').order('created_at', {ascending:false}).then(({data, error}) => {
      if (!active) return
      if (error) {
        console.error('Unable to load listing reports', error)
        setBackendError('Customer reports could not be loaded. Please try again later.')
      } else {
        setReports((data || []).map(row => ({
          id:row.id, vendorId:row.vendor_id, vendorName:row.vendor_name,
          reason:row.reason, status:row.status, createdAt:row.created_at,
        })))
      }
    })
    return () => { active = false }
  }, [isAdmin, dataRevision])
  useEffect(() => {
    if (!supabase || !isAdmin) {
      setComplaints([])
      return undefined
    }

    let active = true
    supabase.from('service_complaints')
      .select('*')
      .order('created_at', {ascending:false})
      .then(({data, error}) => {
        if (!active) return
        if (error) {
          console.error('Unable to load private complaints', error)
          setBackendError('Private complaints could not be loaded.')
        } else {
          setComplaints((data || []).map(row => ({
            id:row.id,
            name:row.name || '',
            contact:row.contact || '',
            vendorName:row.vendor_name || '',
            message:row.message,
            status:row.status,
            createdAt:row.created_at,
          })))
        }
      })
      .catch(error => {
        if (!active) return
        console.error('Unable to load private complaints', error)
        setBackendError('Private complaints could not be loaded.')
      })
    return () => { active = false }
  }, [isAdmin, dataRevision])
  useEffect(() => {
    if (!supabase || !isAdmin) {
      setPendingFeedback([])
      return undefined
    }

    let active = true
    supabase.from('vendor_feedback')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', {ascending:false})
      .then(({data, error}) => {
        if (!active) return
        if (error) {
          console.error('Unable to load pending feedback', error)
          setBackendError('Pending feedback could not be loaded.')
        } else {
          setPendingFeedback((data || []).map(row => ({
            id:row.id,
            vendorId:row.vendor_id,
            name:row.reviewer_name || '',
            rating:row.rating,
            comment:row.comment,
            createdAt:row.created_at,
          })))
        }
      })
      .catch(error => {
        if (!active) return
        console.error('Unable to load pending feedback', error)
        setBackendError('Pending feedback could not be loaded.')
      })
    return () => { active = false }
  }, [isAdmin, dataRevision])

  const results = useMemo(() => {
    const filtered = vendors.filter(v => {
      const text = `${v.name} ${v.description} ${categoryName(v.categoryId)} ${v.locality}`.toLowerCase()
      return (category === 'all' || v.categoryId === category)
        && (!showFavourites || favourites.includes(v.id))
        && (!query.trim() || text.includes(query.trim().toLowerCase()))
    })
    return userLocation ? sortByDistance(filtered) : filtered
  }, [vendors, category, query, language, showFavourites, favourites, userLocation])
  const vendorSpeech = vendor => [
    vendor.name,
    categoryName(vendor.categoryId),
    vendorDescription(vendor),
    `${t('address')}: ${vendor.address || vendor.locality}`,
    vendorDistance(vendor) ? `${userLocation ? gps.distance : t('approx')}: ${vendorDistance(vendor)}` : '',
    `${t('hours')}: ${vendor.hours}`,
    vendor.available ? t('available') : t('unavailable'),
    vendor.demo
      ? `${t('demoContactNotice')}: ${demoContactDetails.phone}, ${demoContactDetails.email}`
      : vendor.contactConsent && vendor.contact ? `${t('contact')}: ${vendor.contact}` : t('hidden'),
  ].filter(Boolean).join('. ')
  const announce = message => { setNotice(message); window.setTimeout(() => setNotice(''), 3200) }
  const requestUserLocation = () => {
    if (!navigator.geolocation) { announce(gps.error); return }
    navigator.geolocation.getCurrentPosition(
      ({coords}) => setUserLocation({latitude:coords.latitude, longitude:coords.longitude}),
      () => announce(gps.error),
      {enableHighAccuracy:true, timeout:12000, maximumAge:60000},
    )
  }
  const setServiceLocationFromGps = () => {
    if (!vendorForm?.serviceLocationConsent || !navigator.geolocation) { announce(gps.error); return }
    navigator.geolocation.getCurrentPosition(
      ({coords}) => setVendorForm(current => current ? {
        ...current, serviceLatitude:coords.latitude, serviceLongitude:coords.longitude,
      } : current),
      () => announce(gps.error),
      {enableHighAccuracy:true, timeout:12000, maximumAge:60000},
    )
  }
  const scrollToListings = () => document.getElementById('listings')?.scrollIntoView({behavior:'smooth'})
  const toggleFavourite = id => setFavourites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  const speakText = text => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      announce(t('speechUnavailable'))
      return
    }
    const content = text.trim()
    if (!content) return
    const session = ++speechSessionRef.current
    window.speechSynthesis.cancel()
    setSpeechActive(true)
    setSpeechPaused(false)
    const chunks = content.match(/.{1,2200}(?:\s|$)/gs) || [content]
    chunks.forEach((chunk,index) => {
      const utterance = new SpeechSynthesisUtterance(chunk.trim())
      utterance.lang = speechLocales[language] || speechLocales.en
      utterance.rate = 0.96
      utterance.onstart = () => {
        if (speechSessionRef.current === session) setSpeechActive(true)
      }
      if (index === chunks.length - 1) {
        utterance.onend = () => {
          if (speechSessionRef.current !== session) return
          setSpeechActive(false)
          setSpeechPaused(false)
        }
      }
      utterance.onerror = event => {
        if (speechSessionRef.current !== session || ['canceled', 'interrupted'].includes(event.error)) return
        setSpeechActive(false)
        setSpeechPaused(false)
        announce(t('speechUnavailable'))
      }
      window.speechSynthesis.speak(utterance)
    })
  }
  const speakSection = id => {
    const section = document.getElementById(id)
    if (!section) return
    const clone = section.cloneNode(true)
    clone.querySelectorAll('details').forEach(item => { item.open = true })
    clone.querySelectorAll('.read-aloud, input, select, textarea, .favorite-button, .details-link').forEach(item => item.remove())
    speakText(clone.innerText || clone.textContent || '')
  }
  const openVendorForm = vendor => {
    setVendorForm(vendor ? {...vendor, consent:true} : {
      name:'', categoryId:categories[0][0], locality:'', address:'', hours:'', description:'',
      contact:'', contactConsent:false, serviceLatitude:null, serviceLongitude:null,
      serviceLocationConsent:false, consent:false, demo:false, available:true, verified:false, featured:false, reviews:[],
    })
    setMode('register')
    window.scrollTo({top:0,behavior:'smooth'})
  }
  const saveVendor = async event => {
    event.preventDefault()
    if (!supabase) { announce('Shared vendor registration is not configured yet.'); return }
    if (!vendorForm.consent) { announce(t('consentRequired')); return }
    if (!vendorForm.id && !vendorForm.contact.trim()) { announce(t('phoneRequired')); return }
    setAdminBusy(true)
    setBackendError('')
    const row = vendorToRow(vendorForm)
    try {
      const request = isAdmin && vendorForm.id
        ? supabase.from('vendors').update(row).eq('id', vendorForm.id)
        : supabase.from('vendors').insert({...row, status:'pending', verified:false})
      const {error} = await request
      if (error) throw error
      setVendorForm(null)
      setMode(isAdmin ? 'admin' : 'home')
      setDataRevision(revision => revision + 1)
      announce(isAdmin ? 'Vendor listing saved.' : 'Registration submitted for admin review.')
    } catch (error) {
      console.error('Unable to save vendor listing', error)
      setBackendError('The vendor listing could not be saved. Please try again.')
    } finally {
      setAdminBusy(false)
    }
  }
  const performAdminAction = async (request, successMessage) => {
    if (!supabase || !isAdmin) { announce('Admin access is required for this action.'); return false }
    setAdminBusy(true)
    setBackendError('')
    try {
      const {data, error} = await request
      if (error) throw error
      if (Array.isArray(data) && data.length === 0) throw new Error('No matching record was updated.')
      setDataRevision(revision => revision + 1)
      announce(successMessage)
      return true
    } catch (error) {
      console.error('Unable to save admin changes', error)
      setBackendError('That change could not be saved. Please try again.')
      return false
    } finally {
      setAdminBusy(false)
    }
  }
  const toggleAvailability = id => {
    const vendor = vendors.find(item => item.id === id)
    if (vendor) performAdminAction(
      supabase?.from('vendors').update({available:!vendor.available}).eq('id', id).select('id'),
      'Vendor availability updated.',
    )
  }
  const markVendorReviewed = id => performAdminAction(
    supabase?.from('vendors').update({verified:true,status:'approved'}).eq('id', id).select('id'),
    'Vendor reviewed and published.',
  )
  const deleteVendor = id => performAdminAction(
    supabase?.from('vendors').delete().eq('id', id).select('id'),
    'Vendor listing deleted.',
  )
  const resolveReport = id => performAdminAction(
    supabase?.from('listing_reports').update({status:'resolved'}).eq('id', id).select('id'),
    'Report marked as resolved.',
  )
  const toggleVendorBlock = id => {
    const vendor = vendors.find(item => item.id === id)
    if (!vendor) return
    performAdminAction(
      supabase?.from('vendors').update({blocked:!vendor.blocked}).eq('id', id).select('id'),
      vendor.blocked ? 'Vendor profile unblocked.' : 'Vendor profile blocked.',
    )
  }
  const resolveComplaint = id => performAdminAction(
    supabase?.from('service_complaints').update({status:'resolved'}).eq('id', id).select('id'),
    'Complaint marked as resolved.',
  )
  const moderateFeedback = (id, status) => performAdminAction(
    supabase?.from('vendor_feedback').update({status}).eq('id', id).select('id'),
    status === 'approved' ? 'Feedback approved and published.' : 'Feedback rejected.',
  )
  const addCategory = async event => {
    event.preventDefault()
    const name = newCategoryName.trim()
    if (!name) return
    const id = `custom-${Date.now()}`
    if (!supabase || !isAdmin) { announce('Admin access is required to manage categories.'); return }
    const saved = await performAdminAction(
      supabase.from('service_categories').insert({id,label:name,icon:'🧰',description:'Local service'}).select('id'),
      'Service category added.',
    )
    if (saved) setNewCategoryName('')
  }
  const deleteCategory = id => performAdminAction(
    supabase?.from('service_categories').delete().eq('id', id).select('id'),
    'Service category deleted.',
  )
  const updateRecoveredPassword = async event => {
    event.preventDefault()
    if (!supabase) return
    if (recoveryPassword !== recoveryPasswordConfirm) {
      setRecoveryError(t('passwordMismatch'))
      return
    }

    setRecoveryBusy(true)
    setRecoveryError('')
    try {
      const {data: {session}, error: sessionError} = await supabase.auth.getSession()
      if (sessionError) throw sessionError
      if (!session) {
        setRecoveryError(t('passwordResetSessionMissing'))
        return
      }
      const {data, error} = await supabase.auth.updateUser({password:recoveryPassword})
      if (error) throw error
      setRecoveryPassword('')
      setRecoveryPasswordConfirm('')
      setPasswordRecovery(false)
      setAdminUser(data.user)
      setMode('admin')
      announce(t('passwordResetSuccess'))
    } catch (error) {
      console.error('Unable to update recovered admin password', error)
      setRecoveryError(error instanceof Error ? error.message : t('passwordResetFailed'))
    } finally {
      setRecoveryBusy(false)
    }
  }
  const requestAdminPasswordRecovery = async () => {
    if (!supabase) return
    const email = adminEmail.trim()
    if (!email) {
      setRecoveryRequestMessage(t('recoveryEmailRequired'))
      setRecoveryRequestError(true)
      return
    }

    setRecoveryRequestBusy(true)
    setRecoveryRequestMessage('')
    setRecoveryRequestError(false)
    try {
      const {error} = await supabase.auth.resetPasswordForEmail(email)
      if (error) throw error
      setRecoveryRequestMessage(t('recoveryEmailSent'))
    } catch (error) {
      console.error('Unable to request admin password recovery', error)
      setRecoveryRequestMessage(error instanceof Error ? error.message : t('recoveryEmailFailed'))
      setRecoveryRequestError(true)
    } finally {
      setRecoveryRequestBusy(false)
    }
  }
  const signInAdmin = async event => {
    event.preventDefault()
    if (!supabase) { announce('Shared admin access is not configured yet.'); return }
    setAdminBusy(true)
    setBackendError('')
    try {
      const {data, error} = await supabase.auth.signInWithPassword({email:adminEmail.trim(),password:adminPassword})
      if (error) throw error
      const {data:ownerAccess, error:accessError} = await supabase.rpc('is_apna_admin')
      if (accessError) {
        const {error:signOutError} = await supabase.auth.signOut()
        if (signOutError) throw signOutError
        throw accessError
      }
      if (ownerAccess !== true) {
        const {error:signOutError} = await supabase.auth.signOut()
        if (signOutError) throw signOutError
        setAdminAccessUserId(null)
        setBackendError('This account is not authorized to access the admin dashboard.')
        return
      }
      setAdminPassword('')
      setAdminAccessUserId(data.user.id)
      setAdminUser(data.user)
      setMode('admin')
    } catch (error) {
      console.error('Admin sign-in failed', error)
      setBackendError('Sign-in failed. Check your admin credentials and try again.')
    } finally {
      setAdminBusy(false)
    }
  }
  const signOutAdmin = async () => {
    if (!supabase) return
    try {
      const {error} = await supabase.auth.signOut()
      if (error) throw error
      setAdminAccessUserId(null)
      setAdminUser(null)
      setMode('home')
    } catch (error) {
      console.error('Admin sign-out failed', error)
      setBackendError('Could not sign out. Please try again.')
    }
  }
  const handlePhoto = event => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 400 * 1024) {
      announce(t('photoTooLarge'))
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => setVendorForm(current => ({...current, photo:reader.result}))
    reader.onerror = () => announce(t('photoReadError'))
    reader.readAsDataURL(file)
  }
  const reportListing = async vendor => {
    if (!supabase) { announce('Listing reports are unavailable until the shared service is configured.'); return }
    try {
      const {error} = await supabase.from('listing_reports').insert({
        vendor_id:String(vendor.id), vendor_name:vendor.name, reason:'Incorrect or outdated listing',
      })
      if (error) throw error
      announce('Report sent to the ServiceHub team.')
    } catch (error) {
      console.error('Unable to submit listing report', error)
      announce('The report could not be sent. Please try again.')
    }
  }
  const submitVendorFeedback = async event => {
    event.preventDefault()
    if (!selected || selected.demo || !supabase) {
      setFeedbackError(feedbackText.saveError)
      return
    }

    setFeedbackSubmitting(true)
    setFeedbackError('')
    try {
      const {error} = await supabase.from('vendor_feedback').insert({
        vendor_id:selected.id,
        reviewer_name:feedbackName.trim() || null,
        rating:Number(feedbackRating),
        comment:feedbackComment.trim(),
      })
      if (error) throw error
      setFeedbackName('')
      setFeedbackRating(5)
      setFeedbackComment('')
      announce(feedbackText.pending)
    } catch (error) {
      console.error('Unable to submit vendor feedback', error)
      setFeedbackError(feedbackText.saveError)
    } finally {
      setFeedbackSubmitting(false)
    }
  }
  const submitCommunityFeedback = async event => {
    event.preventDefault()
    if (!supabase || !approvedProviders.some(vendor => vendor.id === communityFeedbackVendor)) {
      setCommunityFeedbackError(community.noProviders)
      return
    }

    setCommunityFeedbackSubmitting(true)
    setCommunityFeedbackError('')
    try {
      const {error} = await supabase.from('vendor_feedback').insert({
        vendor_id:communityFeedbackVendor,
        reviewer_name:communityFeedbackName.trim() || null,
        rating:Number(communityFeedbackRating),
        comment:communityFeedbackComment.trim(),
      })
      if (error) throw error
      setCommunityFeedbackName('')
      setCommunityFeedbackRating(5)
      setCommunityFeedbackComment('')
      announce(community.feedbackPending)
    } catch (error) {
      console.error('Unable to submit community feedback', error)
      setCommunityFeedbackError(feedbackText.saveError)
    } finally {
      setCommunityFeedbackSubmitting(false)
    }
  }
  const submitComplaint = async event => {
    event.preventDefault()
    if (!supabase) {
      setComplaintError(community.complaintError)
      return
    }

    const vendor = approvedProviders.find(item => item.id === complaintVendor)
    setComplaintSubmitting(true)
    setComplaintError('')
    try {
      const {error} = await supabase.from('service_complaints').insert({
        name:complaintName.trim() || null,
        contact:complaintContact.trim() || null,
        vendor_id:vendor?.id || null,
        vendor_name:vendor?.name || null,
        message:complaintMessage.trim(),
      })
      if (error) throw error
      setComplaintName('')
      setComplaintContact('')
      setComplaintVendor('')
      setComplaintMessage('')
      announce(community.complaintSuccess)
    } catch (error) {
      console.error('Unable to submit private complaint', error)
      setComplaintError(community.complaintError)
    } finally {
      setComplaintSubmitting(false)
    }
  }
  const speakPage = () => {
    const main = document.querySelector('main')
    if (!main) return
    const clone = main.cloneNode(true)
    clone.querySelectorAll('details').forEach(item => { item.open = true })
    clone.querySelectorAll('.read-aloud, input, select, textarea, .favorite-button, .details-link').forEach(item => item.remove())
    speakText(`ServiceHub. ${t('tagline')} ${clone.innerText || ''}`)
  }
  const toggleSpeechPause = () => {
    const speech = window.speechSynthesis
    if (!speech || (!speechActive && !speech.speaking && !speech.pending)) return
    if (speechPaused || speech.paused) {
      speech.resume()
      setSpeechPaused(false)
    } else {
      speech.pause()
      setSpeechPaused(true)
    }
  }
  const stopSpeaking = () => {
    speechSessionRef.current += 1
    window.speechSynthesis?.cancel()
    setSpeechActive(false)
    setSpeechPaused(false)
  }
  const renderAdminPage = () => (
    <main className="admin-page">
      <button className="back-link" onClick={() => setMode('home')}>← {t('home')}</button>
      <div className="section-container">
        {!authReady || !adminAccessReady
          ? <p className="empty-admin">{community.adminLoading}</p>
          : !isAdmin
            ? <div className="admin-auth">
              <div className="section-heading">
                <span className="eyebrow">{t('admin')}</span>
                <h1>{t('adminLogin')}</h1>
                <p>{community.adminDescription}</p>
              </div>
              {supabase
                ? <form className="form-card" onSubmit={signInAdmin}>
                  <label>{t('email')}<input type="email" autoComplete="username" required value={adminEmail} onChange={event => setAdminEmail(event.target.value)}/></label>
                  <label>{t('password')}<input type="password" autoComplete="current-password" required value={adminPassword} onChange={event => setAdminPassword(event.target.value)}/></label>
                  <button className="button button-primary" type="submit" disabled={adminBusy}>{t('signIn')}</button>
                  <button className="button button-secondary" type="button" onClick={requestAdminPasswordRecovery} disabled={recoveryRequestBusy}>{t('forgotPassword')}</button>
                  {recoveryRequestMessage&&<p className={recoveryRequestError?'feedback-error':'backend-setup-note'} role={recoveryRequestError?'alert':'status'}>{recoveryRequestMessage}</p>}
                </form>
                : <p className="backend-setup-note">{community.adminUnavailable}</p>}
            </div>
            : <>
              <div className="admin-dashboard-heading">
                <div className="section-heading">
                  <span className="eyebrow"><ShieldCheck size={14}/>{t('admin')}</span>
                  <h1>{community.adminTitle}</h1>
                  <p>{community.adminDescription}</p>
                </div>
                <button className="button button-secondary" onClick={signOutAdmin} disabled={adminBusy}>{t('signOut')}</button>
              </div>

              <section className="admin-panel">
                <h2>{community.adminListings}</h2>
                <div className="admin-list">
                  {vendors.length
                    ? vendors.map(vendor => (
                      <article className="admin-row" key={vendor.id}>
                        <div className="admin-vendor-icon">{allCategories.find(item => item[0] === vendor.categoryId)?.[2] || <Store size={20}/>}</div>
                        <div className="admin-vendor-main">
                          <b>{vendor.name}</b>
                          <span>{vendor.locality} · {vendor.demo ? community.demoRecord : `${vendor.status || 'approved'}${vendor.blocked ? ` · ${community.blockedLabel}` : ''}`}</span>
                        </div>
                        {!vendor.demo && <div className="admin-row-actions">
                            {vendor.status !== 'approved' && <button className="reviewed-button" onClick={() => markVendorReviewed(vendor.id)} disabled={adminBusy}>{community.approve}</button>}
                            <button className="admin-toggle" onClick={() => toggleAvailability(vendor.id)} disabled={adminBusy}>{vendor.available ? t('available') : t('unavailable')}</button>
                            <button className="admin-toggle" onClick={() => toggleVendorBlock(vendor.id)} disabled={adminBusy}>{vendor.blocked ? community.unblock : community.block}</button>
                            <button className="admin-toggle danger" onClick={() => {if (window.confirm(community.deleteConfirm)) deleteVendor(vendor.id)}} disabled={adminBusy}>{t('delete')}</button>
                          </div>}
                      </article>
                    ))
                    : <div className="empty-admin">{community.noAdminListings}</div>}
                </div>
              </section>

              <section className="admin-panel">
                <h2>{community.adminComplaints}</h2>
                <div className="admin-list">
                  {[...complaints, ...demoAdminComplaints].map(complaint => (
                      <article className="admin-row admin-message-row" key={complaint.id}>
                        <div className="admin-vendor-main">
                          <b>{complaint.vendorName || community.optionalProvider}</b>
                          <span>{complaint.name || community.customer} {complaint.contact && `· ${complaint.contact}`}</span>
                          <p>{complaint.message}</p>
                          {complaint.demo && <small className="feedback-sample-label">{community.demoRecord}</small>}
                        </div>
                        {complaint.demo
                          ? <span className="status-pill">{t('demo')}</span>
                          : complaint.status === 'pending'
                          ? <button className="admin-toggle" onClick={() => resolveComplaint(complaint.id)} disabled={adminBusy}>{community.resolve}</button>
                          : <span className="status-pill">{community.resolved}</span>}
                      </article>
                    ))}
                </div>
              </section>

              <section className="admin-panel">
                <h2>{community.adminReports}</h2>
                <div className="admin-list">
                  {[...reports, ...demoAdminReports].map(report => (
                      <article className="admin-row" key={report.id}>
                        <div className="admin-vendor-main">
                          <b>{report.vendorName}</b>
                          <span>{report.reason} · {report.status}</span>
                          {report.demo && <small className="feedback-sample-label">{community.demoRecord}</small>}
                        </div>
                        {report.demo
                          ? <span className="status-pill">{t('demo')}</span>
                          : report.status === 'pending' && <button className="admin-toggle" onClick={() => resolveReport(report.id)} disabled={adminBusy}>{community.resolve}</button>}
                      </article>
                    ))}
                </div>
              </section>

              <section className="admin-panel">
                <h2>{community.adminFeedback}</h2>
                <div className="admin-list">
                  {pendingFeedback.length
                    ? pendingFeedback.map(entry => (
                      <article className="admin-row admin-message-row" key={entry.id}>
                        <div className="admin-vendor-main">
                          <b>{vendors.find(vendor => vendor.id === entry.vendorId)?.name || community.adminListings}</b>
                          <span>{entry.name || community.customer} · {entry.rating} / 5</span>
                          <p>{entry.comment}</p>
                        </div>
                        <div className="admin-row-actions">
                          <button className="reviewed-button" onClick={() => moderateFeedback(entry.id, 'approved')} disabled={adminBusy}>{community.approve}</button>
                          <button className="admin-toggle danger" onClick={() => moderateFeedback(entry.id, 'rejected')} disabled={adminBusy}>{community.reject}</button>
                        </div>
                      </article>
                    ))
                    : <div className="empty-admin">{community.noPendingFeedback}</div>}
                </div>
              </section>
            </>}
      </div>
    </main>
  )

  return <div className="app-shell">
    <header className="topbar">
      <Logo subline={t('brandSubline')} homeLabel={`${t('home')} · ServiceHub`}/>
      <form className="top-search" onSubmit={event => {event.preventDefault(); scrollToListings()}}>
        <input aria-label={t('searchPlaceholder')} placeholder={t('searchPlaceholder')} value={query} onChange={event => setQuery(event.target.value)}/>
        {query && <button type="button" className="clear-top-search" aria-label="Clear search" onClick={() => setQuery('')}><X size={15}/></button>}
        <button className="top-search-submit" type="submit" aria-label={t('search')}><Search size={19}/></button>
      </form>
      <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label={t('navMain')}><Menu size={21}/></button>
      <nav className={`main-nav ${mobileMenu ? 'open' : ''}`}>
        <a href="#services" onClick={() => setMobileMenu(false)}>{t('services')}</a>
        <a href="#how" onClick={() => setMobileMenu(false)}>{t('how')}</a>
        <a href="#faq" onClick={() => setMobileMenu(false)}>{t('faq')}</a>
        <a href="#reviews" onClick={() => setMobileMenu(false)}>{t('reviews')}</a>
        <a href="#story" onClick={() => setMobileMenu(false)}>{t('story')}</a>
        <a href="#admin" onClick={event => {event.preventDefault();setMobileMenu(false);setMode('admin')}}>{t('admin')}</a>
      </nav>
      <div className="top-controls">
        <button className="icon-control listen-control" onClick={speakPage} title={t('listen')}><Volume2 size={17}/><span>{t('listen')}</span></button>
        <button className="icon-control pause-control" onClick={toggleSpeechPause} title={speechPaused?t('resume'):t('pause')} aria-label={speechPaused?t('resume'):t('pause')}>{speechPaused?<Play size={16}/>:<Pause size={16}/>}</button>
        <button className="icon-control stop-control" onClick={stopSpeaking} title={t('stop')} aria-label={t('stop')}><AudioLines size={17}/></button>
        <label className="language-control" title={t('language')}><Languages size={16}/><select aria-label={t('language')} value={language} onChange={e => setLanguage(e.target.value)}>{appLanguages.map(([code,label])=><option key={code} value={code}>{label}</option>)}</select><ChevronDown size={13}/></label>
        <button className="icon-control theme-control" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title={theme === 'light' ? t('dark') : t('light')} aria-label={theme === 'light' ? t('dark') : t('light')}>{theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}</button>
      </div>
    </header>

    {backendError && <div className="backend-alert" role="alert">{backendError}</div>}

    {mode === 'admin' ? renderAdminPage() : mode === 'register' && vendorForm ? <main className="register-page">
      <button className="back-link" onClick={() => {setVendorForm(null);setMode('home')}}>← {t('find')}</button>
      <div className="register-layout">
        <div className="register-copy"><span className="eyebrow"><Sparkles size={14}/> {t('free')}</span><h1>{t('vendorForm')}</h1><p>{t('registerIntro')}</p><div className="consent-note"><ShieldCheck/><span>{t('hidden')}</span></div></div>
        <form className="form-card" onSubmit={saveVendor}>
          <label>{t('profilePhoto')}<input type="file" accept="image/*" onChange={handlePhoto}/>{vendorForm.photo&&<img className="photo-preview" src={vendorForm.photo} alt={t('photoPreview')}/>}</label>
          <label>{t('vendorName')}<input required maxLength="90" value={vendorForm.name} onChange={e => setVendorForm({...vendorForm,name:e.target.value})}/></label>
          <div className="form-row">
            <label>{t('category')}<select value={vendorForm.categoryId} onChange={e => setVendorForm({...vendorForm,categoryId:e.target.value})}>{allCategories.map(c=><option key={c[0]} value={c[0]}>{categoryName(c[0])}</option>)}</select></label>
            <label>{t('locality')}<input required maxLength="80" placeholder="e.g. Sector 29" value={vendorForm.locality} onChange={e => setVendorForm({...vendorForm,locality:e.target.value})}/></label>
          </div>
          <label>{t('fullAddress')}<input required maxLength="160" value={vendorForm.address} onChange={e => setVendorForm({...vendorForm,address:e.target.value})}/></label>
          <label className="check-label"><input type="checkbox" checked={Boolean(vendorForm.serviceLocationConsent)} onChange={e => setVendorForm({...vendorForm,serviceLocationConsent:e.target.checked,serviceLatitude:e.target.checked?vendorForm.serviceLatitude:null,serviceLongitude:e.target.checked?vendorForm.serviceLongitude:null,clearServiceLocation:!e.target.checked&&Boolean(vendorForm.serviceLocationConsent)})}/><span>{gps.providerConsent}</span></label>
          <button className="button button-secondary service-location-button" type="button" disabled={!vendorForm.serviceLocationConsent} onClick={setServiceLocationFromGps}><MapPin size={16}/>{gps.providerAction}</button>
          {Number.isFinite(vendorForm.serviceLatitude) && Number.isFinite(vendorForm.serviceLongitude) && <small className="service-location-preview">{vendorForm.serviceLatitude.toFixed(5)}, {vendorForm.serviceLongitude.toFixed(5)}</small>}
          <div className="form-row">
            <label>{t('workingHours')}<input required maxLength="80" placeholder="e.g. 9:00 AM – 6:00 PM" value={vendorForm.hours} onChange={e => setVendorForm({...vendorForm,hours:e.target.value})}/></label>
            <label>{t('phoneNumber')}<input type="tel" required={!vendorForm.id} maxLength="20" value={vendorForm.contact} onChange={e => setVendorForm({...vendorForm,contact:e.target.value})}/></label>
          </div>
          <label>{t('description')}<textarea required rows="3" maxLength="500" value={vendorForm.description} onChange={e => setVendorForm({...vendorForm,description:e.target.value})}/></label>
          <label className="check-label"><input type="checkbox" checked={vendorForm.contactConsent} onChange={e => setVendorForm({...vendorForm,contactConsent:e.target.checked})}/><span>{t('showContact')}</span></label>
          <label className="check-label"><input type="checkbox" checked={vendorForm.available} onChange={e => setVendorForm({...vendorForm,available:e.target.checked})}/><span>{t('availableToggle')}</span></label>
          <label className="check-label"><input type="checkbox" checked={vendorForm.consent} onChange={e => setVendorForm({...vendorForm,consent:e.target.checked})}/><span>{t('consent')}</span></label>
          {!isSupabaseConfigured && <p className="backend-setup-note" role="status">{t('setupRequired')} {t('backendSetup')}</p>}
          <button className="button button-primary submit-button" type="submit" disabled={!isSupabaseConfigured || adminBusy}>{t('submitVendor')} <ArrowRight size={17}/></button>
        </form>
      </div>
    </main> : <main className="home-main">
      <section className="hero" id="home">
        <div className="hero-backdrop"></div><div className="hero-content">
          <span className="eyebrow"><span className="eyebrow-dot"></span>{t('location')}</span>
          <h1>ServiceHub</h1><p>{t('heroText')}</p>
          <div className="hero-actions"><button className="button button-primary" onClick={scrollToListings}>{t('find')} <ArrowRight size={18}/></button><button className="button button-secondary" onClick={()=>openVendorForm()}><Plus size={18}/>{t('register')}</button><button className="button button-glass" onClick={speakPage}><Volume2 size={17}/>{t('listen')}</button></div>
          <div className="hero-assurance"><span>✓ {t('free')}</span><span>✓ {t('contactConsentShort')}</span></div>
        </div>
        <div className="hero-visual"><div className="hero-image-frame"><div className="hero-photo-grid"><img src={`${import.meta.env.BASE_URL}images/vendor-photos/hero-local-service-team.png`} alt="Local service providers ready to help"/></div><div className="image-caption"><span className="caption-icon"><Wrench size={17}/></span><div><b>ServiceHub</b><small>{t('location')}</small></div><span className="caption-spark">✦</span></div></div><div className="floating-note note-top"><span>✦</span> {t('vendors')}</div><div className="floating-note note-bottom"><span className="note-dot"></span>{t('free')}</div></div>
        <a className="scroll-cue" href="#services"><ArrowDown size={15}/></a>
      </section>

      <section className="intro-promos section-container" aria-label={`${t('factCategories')}, ${t('factRegistration')}, ${t('factLaunch')}`}>
        <div className="intro-facts"><span><b>{categories.length}</b> {t('factCategories')}</span><span><b>{t('factFree')}</b> {t('factRegistration')}</span><span><b>{t('location').split(',')[0]}</b> {t('factLaunch')}</span></div>
      </section>

      <section className="services-section section-container" id="services">
        <div className="section-heading"><span className="eyebrow">{t('sectionPrompt')}</span><h2>{t('categories')}</h2><p>{t('categoriesText')}</p><ListenButton label={t('listen')} onClick={()=>speakSection('services')}/></div>
        <div className="category-grid">{allCategories.map((c,index)=><article className={`category-tile ${category===c[0]?'selected':''}`} key={c[0]} style={{'--tile-index':index}}><button className="category-select" onClick={()=>{setCategory(category===c[0]?'all':c[0]);scrollToListings()}}><span className="category-icon">{c[2]}</span><b>{categoryName(c[0])}</b><small>{categoryDescription(c[0])}</small><ArrowRight className="tile-arrow" size={15}/></button><ListenButton label={t('listen')} onClick={()=>speakText(`${categoryName(c[0])}. ${categoryDescription(c[0])}`)}/></article>)}</div>
      </section>

      <section className="listing-section" id="listings"><div className="section-container">
        <div className="listing-heading"><div className="section-heading"><span className="eyebrow"><span className="eyebrow-dot"/> {t('location')}</span><h2>{t('vendors')}</h2><p>{t('vendorsText')}</p><ListenButton label={t('listen')} onClick={()=>speakSection('listings')}/></div><button className="text-button" onClick={()=>{setCategory('all');setUserLocation(null);setQuery('')}}>{t('allCategories')} <ArrowRight size={16}/></button></div>
        <div className="search-toolbar"><div className="search-field"><Search size={19}/><input aria-label={t('searchPlaceholder')} placeholder={t('searchPlaceholder')} value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button onClick={()=>setQuery('')} aria-label="Clear search"><X size={16}/></button>}</div><button className={`gps-location-button ${userLocation?'active':''}`} type="button" onClick={userLocation?()=>setUserLocation(null):requestUserLocation} aria-pressed={Boolean(userLocation)}>{userLocation?<Check size={17}/>:<MapPin size={17}/>}<span>{userLocation?gps.enabled:gps.use}</span></button></div>
        {userLocation&&<p className="location-hint">{gps.hint}</p>}
        <div className="listing-filter-row"><div className="active-filters"><span>{category==='all'?t('allCategories'):categoryName(category)}</span><span>{results.length} {t('allResults')}</span><button onClick={()=>{setCategory('all');setUserLocation(null);setQuery('');setShowFavourites(false)}}>{t('clearFilters')}</button></div><button className={`favourites-filter ${showFavourites?'active':''}`} onClick={()=>setShowFavourites(!showFavourites)}><Heart size={14} fill={showFavourites?'currentColor':'none'}/>{t('myFavourites')}{favourites.length>0&&<b>{favourites.length}</b>}</button></div>
        {results.length ? <div className="vendor-grid">{results.map(v=>{
          const cat=allCategories.find(c=>c[0]===v.categoryId)
          return <article className="vendor-card" data-category-id={v.categoryId} key={v.id}>
            <div className="vendor-card-top"><div className="vendor-emoji">{v.photo?<img src={v.photo} alt=""/>:cat?.[2]}</div><ListenButton label={t('listen')} onClick={()=>speakText(vendorSpeech(v))}/><button className={`favorite-button ${favourites.includes(v.id)?'is-favorite':''}`} onClick={()=>toggleFavourite(v.id)} aria-label={favourites.includes(v.id)?t('saved'):t('favourite')}><Heart size={17} fill={favourites.includes(v.id)?'currentColor':'none'}/></button></div>
            <span className="vendor-category">{categoryName(v.categoryId)}</span><h3>{v.name}</h3><p className="vendor-description">{vendorDescription(v)}</p>
            <div className="vendor-meta"><span><MapPin size={14}/>{v.locality}</span>{vendorDistance(v)&&<span className="distance" title={userLocation?gps.distance:t('approx')}><span className="distance-dot"/>{userLocation?'':'~'}{vendorDistance(v)}</span>}</div>
            <div className="vendor-meta hours"><span><Clock3 size={14}/>{v.hours || '—'}</span><span className={`availability ${v.available?'':'not-available'}`}>{v.available?t('available'):t('unavailable')}</span></div>
            <div className="vendor-card-footer"><button className="details-link" onClick={()=>setSelected(v)}>{t('details')} <ArrowRight size={14}/></button></div>
            <div className="vendor-disclosure"><span className="demo-badge">{v.demo?t('sampleDisclosure'):v.verified?<><BadgeCheck size={12}/>{t('reviewed')}</>:t('reviewPending')}</span></div>
          </article>
        })}</div>:<div className="empty-state"><span>⌕</span><h3>{t('noResults')}</h3><p>{t('noResultsText')}</p></div>}
        <p className="demo-disclaimer"><span className="demo-badge">{t('demo')}</span> {t('sampleDisclosure')}. {t('approx')}.</p>
      </div></section>

      <section className="why-section" id="why"><div className="section-container why-grid"><div><span className="eyebrow light-eyebrow"><Sparkles size={14}/>{t('why')}</span><h2>{t('whyTitle')}</h2><p>{t('whyText')}</p><ListenButton label={t('listen')} onClick={()=>speakSection('why')}/><a className="button button-light" href="#story">{t('story')} <ArrowRight size={16}/></a></div><div className="why-points"><article><span>01</span><div><b>{t('pointLocal')}</b><p>{t('pointLocalText')}</p></div></article><article><span>02</span><div><b>{t('pointDetails')}</b><p>{t('pointDetailsText')}</p></div></article><article><span>03</span><div><b>{t('pointPrivacy')}</b><p>{t('pointPrivacyText')}</p></div></article></div></div></section>

      <section className="how-section section-container" id="how"><div className="section-heading centered"><span className="eyebrow">{t('how')}</span><h2>{t('howTitle')}</h2><ListenButton label={t('listen')} onClick={()=>speakSection('how')}/></div><div className="steps-grid">{[['01',Search,t('step1'),t('step1Text')],['02',Store,t('step2'),t('step2Text')],['03',MessageCircle,t('step3'),t('step3Text')]].map(([num,Icon,title,text])=><article className="step-card" key={num}><span className="step-number">{num}</span><span className="step-icon"><Icon size={22}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="story-section" id="story"><div className="section-container story-grid"><div className="story-mark"><span className="story-ring ring-one"></span><span className="story-ring ring-two"></span><div className="story-logo"><Store size={43}/><b>Service<br/>Hub</b></div></div><div className="story-copy"><span className="eyebrow">{t('story')}</span><h2>{t('storyTitle')}</h2><p>{t('storyText')}</p><ListenButton label={t('listen')} onClick={()=>speakSection('story')}/><div className="mission-vision"><article><b>{t('mission')}</b><p>{t('missionText')}</p></article><article><b>{t('vision')}</b><p>{t('visionText')}</p></article></div></div></div></section>

      <section className="faq-section section-container" id="faq">
        <div className="section-heading centered"><span className="eyebrow">{t('faq')}</span><h2>{t('faqTitle')}</h2></div>
        <div className="faq-list">{[1,2,3,4,5,6,8,9,10].map(number=><details className="faq-item" key={number}><summary>{t(`faq${number}`)}</summary><p>{t(`faq${number}a`)}</p></details>)}</div>
      </section>

      <section className="reviews-section section-container" id="reviews">
        <div className="section-heading centered reviews-heading"><span className="eyebrow">{t('reviews')}</span><h2>{t('reviewsTitle')}</h2><p>{t('reviewsText')}</p></div>
        <div className="community-feedback-layout">
          <div className="community-review-list" aria-live="polite">
            <h3>{community.feedbackHeading}</h3>
            {communityFeedbackLoading && <p role="status">{feedbackText.loading}</p>}
            {communityFeedbackError && <p className="feedback-error" role="alert">{communityFeedbackError}</p>}
            {communityReviews.length
              ? communityReviews.map(review => (
                <article className="community-review" key={review.id}>
                  <div className="community-review-heading">
                    <strong>{review.vendorName}</strong>
                    <span className="feedback-stars" aria-label={`${review.rating} / 5`}>
                      {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    </span>
                  </div>
                  <span className="community-review-author">{review.name || feedbackText.customer}</span>
                  <p>{review.comment}</p>
                  {review.sample && <small className="feedback-sample-label">{feedbackText.sample}</small>}
                </article>
              ))
              : <p className="feedback-empty">{community.noFeedback}</p>}
          </div>
          <div className="community-form-panel">
            <h3>{community.feedbackHeading}</h3>
            <p>{community.feedbackIntro}</p>
            <form className="feedback-form" onSubmit={submitCommunityFeedback}>
                <label>{community.chooseProvider}
                  <select required disabled={!approvedProviders.length} value={communityFeedbackVendor} onChange={event => setCommunityFeedbackVendor(event.target.value)}>
                    <option value="" disabled>{approvedProviders.length ? community.chooseProvider : community.noProviders}</option>
                    {approvedProviders.map(vendor => <option key={vendor.id} value={vendor.id}>{vendor.name} · {vendor.locality}</option>)}
                  </select>
                </label>
                <label>{t('reviewName')}<input disabled={!canSubmitCommunityFeedback} maxLength="80" value={communityFeedbackName} onChange={event => setCommunityFeedbackName(event.target.value)}/></label>
                <small className="feedback-public-note">{feedbackText.publicNote}</small>
                <label>{t('starLabel')}
                  <select disabled={!canSubmitCommunityFeedback} value={communityFeedbackRating} onChange={event => setCommunityFeedbackRating(Number(event.target.value))}>
                    {[5, 4, 3, 2, 1].map(score => <option key={score} value={score}>{score} / 5</option>)}
                  </select>
                </label>
                <label>{t('reviewPlaceholder')}<textarea disabled={!canSubmitCommunityFeedback} required minLength="3" maxLength="600" rows="3" value={communityFeedbackComment} onChange={event => setCommunityFeedbackComment(event.target.value)}/></label>
                {communityFeedbackError && <p className="feedback-error" role="alert">{communityFeedbackError}</p>}
                <button className="button button-primary" type="submit" disabled={communityFeedbackSubmitting || !canSubmitCommunityFeedback}>
                  {communityFeedbackSubmitting ? feedbackText.loading : t('submitReview')}
                </button>
                {!supabase && <p className="backend-setup-note">{t('backendSetup')}</p>}
                {supabase && !approvedProviders.length && <p className="feedback-empty">{community.noProviders}</p>}
            </form>
          </div>
        </div>

        <section className="complaint-section" id="complaint">
          <div className="section-heading centered">
            <span className="eyebrow">{community.complaintHeading}</span>
            <h2>{community.complaintHeading}</h2>
            <p>{community.complaintIntro}</p>
          </div>
          <form className="complaint-form form-card" onSubmit={submitComplaint}>
            <label>{community.complaintName}<input maxLength="80" value={complaintName} onChange={event => setComplaintName(event.target.value)}/></label>
            <label>{community.complaintContact}<input maxLength="254" value={complaintContact} onChange={event => setComplaintContact(event.target.value)}/></label>
            <label>{community.complaintProvider}
              <select value={complaintVendor} onChange={event => setComplaintVendor(event.target.value)}>
                <option value="">{community.optionalProvider}</option>
                {approvedProviders.map(vendor => <option key={vendor.id} value={vendor.id}>{vendor.name} · {vendor.locality}</option>)}
              </select>
            </label>
            <label>{community.complaintMessage}<textarea required minLength="5" maxLength="1000" rows="4" value={complaintMessage} onChange={event => setComplaintMessage(event.target.value)}/></label>
            {complaintError && <p className="feedback-error" role="alert">{complaintError}</p>}
            {!supabase && <p className="backend-setup-note">{t('backendSetup')}</p>}
            <p className="feedback-public-note">{community.complaintIntro}</p>
            <button className="button button-primary" type="submit" disabled={complaintSubmitting || !supabase}>
              {complaintSubmitting ? feedbackText.loading : community.sendComplaint}
            </button>
          </form>
        </section>
      </section>

      <section className="founders-section" id="founders"><div className="section-container"><div className="section-heading centered"><span className="eyebrow">{t('foundersTitle')}</span><h2>{t('foundersSub')}</h2><ListenButton label={t('listen')} onClick={()=>speakSection('founders')}/></div><div className="founder-grid">{[['Ashu Chahal','AC'],['Shrishti Sharma','SS']].map(([name,initials])=><article className="founder-card" key={name}><div className="founder-photo"><span className="founder-monogram">{initials}</span></div><div className="founder-details"><span className="founder-role">{t('founderRole').toUpperCase()}</span><h3>{name}</h3><p>{t('tagline')}</p></div></article>)}</div></div></section>

      <section className="business-section" id="business"><div className="section-container business-card"><div className="business-icon"><Sparkles size={23}/></div><div><span className="eyebrow">{t('businessEyebrow')}</span><h2>{t('free')}</h2><p>{t('freeText')}</p><ListenButton label={t('listen')} onClick={()=>speakSection('business')}/></div></div></section>
    </main>}

    <footer className="footer"><div className="footer-main section-container"><div className="footer-brand"><Logo/><p>{t('tagline')}</p><span className="footer-location"><MapPin size={14}/> {t('location')}</span><span className="footer-social">{t('socialSoon')}</span></div><div className="footer-links"><b>{t('about')}</b><a href="#story">{t('story')}</a><a href="#why">{t('why')}</a><a href="#founders">{t('foundersTitle')}</a></div><div className="footer-links"><b>{t('services')}</b><a href="#services">{t('categories')}</a><a href="#how">{t('how')}</a></div><div className="footer-links"><b>{t('contactUs')}</b><span>{t('contactSoon')}</span><a href="#privacy" onClick={e=>{e.preventDefault();document.getElementById('privacy').open=true;document.getElementById('privacy').scrollIntoView({behavior:'smooth'})}}>{t('privacy')}</a><a href="#terms" onClick={e=>{e.preventDefault();document.getElementById('terms').open=true;document.getElementById('terms').scrollIntoView({behavior:'smooth'})}}>{t('terms')}</a></div></div><div className="footer-bottom section-container"><span>{t('copyright')}</span><span>{t('tagline')}</span></div><div className="footer-legal section-container"><details id="privacy"><summary>{t('privacy')}</summary><p>{t('privacyText')}</p></details><details id="terms"><summary>{t('terms')}</summary><p>{t('termsText')}</p></details></div></footer>

    {mode==='home'&&!selected&&<nav className="mobile-bottom-nav" aria-label={t('navMain')}>
      <a href="#home"><span>⌂</span><small>{t('home')}</small></a>
      <button onClick={()=>{setShowFavourites(false);scrollToListings()}}><Search size={19}/><small>{t('find')}</small></button>
      <button className={showFavourites?'active':''} onClick={()=>{setShowFavourites(!showFavourites);scrollToListings()}}><Heart size={19} fill={showFavourites?'currentColor':'none'}/><small>{t('saved')}</small></button>
      <button onClick={()=>openVendorForm()}><Store size={19}/><small>{t('listService')}</small></button>
      <button className={mode==='admin'?'active':''} onClick={()=>setMode('admin')} aria-label={t('admin')}><ShieldCheck size={19}/><small>{t('admin')}</small></button>
    </nav>}

    {selected&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}>
      <section className="vendor-modal" role="dialog" aria-modal="true" aria-label={t('profile')}>
        <button className="modal-close" onClick={()=>setSelected(null)} aria-label={t('close')}><X size={19}/></button>
        <div className="modal-title"><span className="vendor-emoji large">{selected.photo?<img src={selected.photo} alt=""/>:allCategories.find(c=>c[0]===selected.categoryId)?.[2]}</span><div><span className="vendor-category">{categoryName(selected.categoryId)}</span><h2>{selected.name}</h2></div><ListenButton label={t('listen')} onClick={()=>speakText(vendorSpeech(selected))}/></div>
        <p>{vendorDescription(selected)}</p>
        <div className="modal-info"><span><MapPin/>{selected.address || selected.locality}</span>{vendorDistance(selected)&&<span title={userLocation?gps.distance:t('approx')}><MapPin/>{userLocation?'':'~'}{vendorDistance(selected)}</span>}<span><Clock3/>{selected.hours}</span><span><span className={`availability-dot ${selected.available?'':'off'}`}/>{selected.available?t('available'):t('unavailable')}</span></div>
        <VendorFeedback
          vendor={selected}
          reviews={selectedFeedback}
          loading={feedbackLoading && !selected.demo}
          submitting={feedbackSubmitting}
          name={feedbackName}
          rating={feedbackRating}
          comment={feedbackComment}
          error={feedbackError}
          onNameChange={setFeedbackName}
          onRatingChange={setFeedbackRating}
          onCommentChange={setFeedbackComment}
          onSubmit={submitVendorFeedback}
          onDemoFeedback={() => setSelected(null)}
          t={t}
          copy={feedbackText}
        />
        <div className="modal-actions">{selected.demo?<div className="demo-contact"><span><Phone size={14} aria-hidden="true"/>{demoContactDetails.phone}</span><span><Mail size={14} aria-hidden="true"/>{demoContactDetails.email}</span><small>{t('demoContactNotice')}</small></div>:selected.contactConsent&&selected.contact?<a className="button button-primary" href={`tel:${selected.contact}`}><Phone size={16}/>{t('call')}</a>:<span className="contact-hidden"><EyeOff size={15}/>{t('hidden')}</span>}<button className="report-link" onClick={()=>reportListing(selected)}>{t('report')}</button></div>
        <div className="modal-disclosure"><span className="demo-badge">{selected.demo?t('sampleDisclosure'):selected.verified?t('reviewed'):t('reviewPending')}</span></div>
      </section>
    </div>}
    {passwordRecovery&&<div className="modal-backdrop">
      <section className="vendor-modal" role="dialog" aria-modal="true" aria-labelledby="password-reset-heading">
        <div className="section-heading centered">
          <h2 id="password-reset-heading">{t('passwordResetTitle')}</h2>
          <p>{t('passwordResetInstructions')}</p>
        </div>
        <form className="form-card" onSubmit={updateRecoveredPassword}>
          <label>{t('newPassword')}<input type="password" autoComplete="new-password" minLength="8" required value={recoveryPassword} onChange={event=>setRecoveryPassword(event.target.value)}/></label>
          <label>{t('confirmNewPassword')}<input type="password" autoComplete="new-password" minLength="8" required value={recoveryPasswordConfirm} onChange={event=>setRecoveryPasswordConfirm(event.target.value)}/></label>
          {recoveryError&&<p className="feedback-error" role="alert">{recoveryError}</p>}
          <button className="button button-primary" type="submit" disabled={recoveryBusy}>{t('passwordResetSubmit')}</button>
        </form>
      </section>
    </div>}
    {notice&&<div className="toast" role="status"><Check size={17}/>{notice}</div>}
  </div>
}

export default App
