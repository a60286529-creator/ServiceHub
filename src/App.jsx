import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import {
  ArrowRight, BarChart3, Bell, CalendarDays, Camera, Check, ChevronDown,
  Clock3, Edit3, Heart, Languages, LocateFixed, MapPin, Menu, Navigation,
  Pause, Phone, Play, Search, Share2, ShoppingBag, Star, Store, Volume2,
  X, Navigation2, RotateCcw, UserRound
} from 'lucide-react'

const categories = [
  { id: 'vegetables', name: 'Vegetables', hindi: 'सब्ज़ी', icon: '🥦', color: '#dff5e8' },
  { id: 'fruits', name: 'Fruits', hindi: 'फल', icon: '🍎', color: '#ffe3d7' },
  { id: 'cobbler', name: 'Cobbler', hindi: 'मोची', icon: '👞', color: '#fff0cb' },
  { id: 'zip-lock', name: 'Zip / Chain Repair', hindi: 'चेन मरम्मत', icon: '🔗', color: '#edf1c9' },
  { id: 'utensils', name: 'Utensil Repair', hindi: 'बर्तन मरम्मत', icon: '🍲', color: '#f3dfcb' },
  { id: 'tailor', name: 'Tailor', hindi: 'दर्जी', icon: '🧵', color: '#eadff8' },
  { id: 'cycle', name: 'Cycle Repair', hindi: 'साइकिल मरम्मत', icon: '🚲', color: '#d8ecf4' },
  { id: 'electrical', name: 'Electrical Technician', hindi: 'इलेक्ट्रीशियन', icon: '⚡', color: '#fff0b8' },
  { id: 'street-food', name: 'Street Food', hindi: 'स्ट्रीट फूड', icon: '🌮', color: '#ffdcd1' },
  { id: 'tea', name: 'Tea Stall', hindi: 'चाय', icon: '☕', color: '#e9dccd' },
  { id: 'general', name: 'General', hindi: 'जनरल', icon: '🛒', color: '#dfe9ff' },
  { id: 'milk', name: 'Milk', hindi: 'दूध', icon: '🥛', color: '#d9f1f0' },
  { id: 'services', name: 'Other Services', hindi: 'अन्य सेवा', icon: '🧰', color: '#eadff8' },
]

const sampleVendors = [
  { id: 1, name: 'Sharma Fresh Sabzi', owner: 'Rakesh Sharma', category: 'vegetables', icon: '🥦', rating: 4.8, reviews: 124, distance: '0.4 km', lat: 28.4595, lng: 77.0266, available: true, price: '₹20–₹100', time: '6:00 AM – 10:00 PM', moving: false, address: 'Sector 14, near HUDA Market', phone: '' },
  { id: 2, name: 'Meena Phalwala', owner: 'Meena Devi', category: 'fruits', icon: '🍎', rating: 4.9, reviews: 89, distance: '0.7 km', lat: 28.4621, lng: 77.0302, available: true, price: '₹30–₹150', time: '7:00 AM – 8:00 PM', moving: true, address: 'Old Railway Road', phone: '' },
  { id: 3, name: 'Mochi Ram Lal', owner: 'Ram Lal', category: 'cobbler', icon: '👞', rating: 4.6, reviews: 67, distance: '0.9 km', lat: 28.4548, lng: 77.0318, available: true, price: '₹30–₹200', time: '9:00 AM – 7:00 PM', moving: false, address: 'Sector 15 market', phone: '' },
  { id: 4, name: 'Gurgaon Momos Corner', owner: 'Suresh Kumar', category: 'street-food', icon: '🥟', rating: 4.7, reviews: 156, distance: '1.1 km', lat: 28.4567, lng: 77.0208, available: true, price: '₹20–₹100', time: '4:00 PM – 11:00 PM', moving: false, address: 'Sector 12 chowk', phone: '' },
  { id: 5, name: 'Kuldeep Fruit Cart', owner: 'Kuldeep Singh', category: 'fruits', icon: '🍊', rating: 4.5, reviews: 52, distance: '1.3 km', lat: 28.4662, lng: 77.0218, available: false, price: '₹30–₹140', time: '6:30 AM – 9:00 PM', moving: true, address: 'Sushant Lok', phone: '' },
  { id: 6, name: 'Chai & Pakoda Junction', owner: 'Bablu Yadav', category: 'tea', icon: '☕', rating: 4.8, reviews: 203, distance: '1.5 km', lat: 28.4518, lng: 77.0362, available: true, price: '₹10–₹80', time: '7:00 AM – 9:30 PM', moving: false, address: 'Sector 15 bus stand', phone: '' },
  { id: 7, name: 'Goyal Sabzi Centre', owner: 'Pawan Goyal', category: 'vegetables', icon: '🥬', rating: 4.7, reviews: 96, distance: '1.6 km', lat: 28.4608, lng: 77.0381, available: true, price: '₹25–₹120', time: '6:30 AM – 9:30 PM', moving: false, address: 'Sector 14 Dayal Market', phone: '' },
  { id: 8, name: 'Kisan Hari Sabzi', owner: 'Mohan Lal', category: 'vegetables', icon: '🫛', rating: 4.4, reviews: 48, distance: '1.8 km', lat: 28.4658, lng: 77.0338, available: false, price: '₹20–₹90', time: '7:00 AM – 8:00 PM', moving: true, address: 'Sector 16 roadside', phone: '' },
  { id: 9, name: 'Ritu Fruit House', owner: 'Ritu Sharma', category: 'fruits', icon: '🍉', rating: 4.6, reviews: 74, distance: '2.0 km', lat: 28.4498, lng: 77.0241, available: true, price: '₹40–₹180', time: '8:00 AM – 9:00 PM', moving: false, address: 'Sector 12, Bhim Nagar', phone: '' },
  { id: 10, name: 'Janta Mochi Shop', owner: 'Vijay Kumar', category: 'cobbler', icon: '👢', rating: 4.5, reviews: 61, distance: '1.7 km', lat: 28.4526, lng: 77.0169, available: true, price: '₹40–₹220', time: '10:00 AM – 8:00 PM', moving: false, address: 'Civil Lines chowk', phone: '' },
  { id: 11, name: 'Nanu Chain & Zip Repair', owner: 'Nanu Khan', category: 'zip-lock', icon: '🔗', rating: 4.8, reviews: 86, distance: '0.8 km', lat: 28.4579, lng: 77.0345, available: true, price: '₹30–₹150', time: '9:00 AM – 8:00 PM', moving: false, address: 'Sector 15 Market', phone: '' },
  { id: 12, name: 'Mobile Zipwala', owner: 'Imran Sheikh', category: 'zip-lock', icon: '🧷', rating: 4.4, reviews: 39, distance: '1.9 km', lat: 28.4674, lng: 77.0277, available: true, price: '₹20–₹120', time: '10:00 AM – 7:30 PM', moving: true, address: 'Sohna Road', phone: '' },
  { id: 13, name: 'Suraj Bartan Repair', owner: 'Suraj Prakash', category: 'utensils', icon: '🍲', rating: 4.7, reviews: 58, distance: '1.2 km', lat: 28.4632, lng: 77.0182, available: true, price: '₹50–₹300', time: '9:00 AM – 6:30 PM', moving: false, address: 'Rajiv Nagar', phone: '' },
  { id: 14, name: 'Kalaiya Metal Mender', owner: 'Shiv Ram', category: 'utensils', icon: '🥘', rating: 4.3, reviews: 31, distance: '2.3 km', lat: 28.4511, lng: 77.0404, available: false, price: '₹80–₹350', time: '10:00 AM – 6:00 PM', moving: false, address: 'Old Gurugram', phone: '' },
  { id: 15, name: 'Neha Boutique Tailor', owner: 'Neha Sharma', category: 'tailor', icon: '🧵', rating: 4.9, reviews: 112, distance: '1.4 km', lat: 28.4494, lng: 77.0332, available: true, price: '₹100–₹800', time: '9:30 AM – 8:00 PM', moving: false, address: 'Sector 14 Shopping Lane', phone: '' },
  { id: 16, name: 'Rafiq Tailoring Point', owner: 'Rafiq Ahmed', category: 'tailor', icon: '✂️', rating: 4.6, reviews: 79, distance: '2.1 km', lat: 28.4638, lng: 77.0242, available: true, price: '₹80–₹700', time: '10:00 AM – 9:00 PM', moving: false, address: 'Shivaji Nagar', phone: '' },
  { id: 17, name: 'Desi Cycle Works', owner: 'Ajay Kumar', category: 'cycle', icon: '🚲', rating: 4.7, reviews: 105, distance: '0.6 km', lat: 28.4584, lng: 77.0228, available: true, price: '₹50–₹500', time: '8:00 AM – 8:00 PM', moving: false, address: 'Near Gurgaon Bus Stand', phone: '' },
  { id: 18, name: 'Soni Cycle Mechanic', owner: 'Gopal Soni', category: 'cycle', icon: '🛠️', rating: 4.5, reviews: 44, distance: '1.8 km', lat: 28.4681, lng: 77.0327, available: true, price: '₹40–₹450', time: '9:00 AM – 7:00 PM', moving: true, address: 'Sector 17 Road', phone: '' },
  { id: 19, name: 'Sharma Electric Works', owner: 'Deepak Sharma', category: 'electrical', icon: '⚡', rating: 4.8, reviews: 132, distance: '1.0 km', lat: 28.4557, lng: 77.0271, available: true, price: '₹150–₹1,500', time: '8:00 AM – 9:00 PM', moving: false, address: 'Sector 15 Part 1', phone: '' },
  { id: 20, name: 'Gurugram Wireman', owner: 'Arjun Yadav', category: 'electrical', icon: '🔌', rating: 4.6, reviews: 91, distance: '2.2 km', lat: 28.4604, lng: 77.0412, available: true, price: '₹100–₹1,200', time: '7:30 AM – 8:30 PM', moving: true, address: 'Jacobpura', phone: '' },
  { id: 21, name: 'Dilli Hatti Chaat', owner: 'Sunny Gupta', category: 'street-food', icon: '🥙', rating: 4.7, reviews: 188, distance: '1.5 km', lat: 28.4646, lng: 77.0201, available: true, price: '₹30–₹150', time: '3:00 PM – 10:30 PM', moving: true, address: 'Sector 14 Park', phone: '' },
  { id: 22, name: 'Raju Kachori Wala', owner: 'Raju Verma', category: 'street-food', icon: '🫓', rating: 4.5, reviews: 143, distance: '2.4 km', lat: 28.4479, lng: 77.0288, available: false, price: '₹20–₹100', time: '8:00 AM – 12:00 PM', moving: false, address: 'Old DLF Colony', phone: '' },
  { id: 23, name: 'Anand General Store', owner: 'Anand Bansal', category: 'general', icon: '🛒', rating: 4.6, reviews: 76, distance: '0.9 km', lat: 28.4612, lng: 77.0294, available: true, price: '₹10–₹500', time: '7:00 AM – 10:00 PM', moving: false, address: 'Sector 14 Market', phone: '' },
  { id: 24, name: 'Gaonwala Fresh Milk', owner: 'Dinesh Jat', category: 'milk', icon: '🥛', rating: 4.9, reviews: 118, distance: '1.7 km', lat: 28.4535, lng: 77.0391, available: true, price: '₹25–₹120', time: '5:30 AM – 9:00 AM', moving: true, address: 'Sector 15 Extension', phone: '' },
]

const translations = {
  en: { find: 'Find Vendors Near Me', register: 'Register Your Business', available: 'Available Near You', categories: 'Explore Categories', track: 'THELA TRACK', listen: 'Listen', search: 'Search vendor or area', customer: 'Find a Vendor', vendor: 'Join as Vendor' },
  hi: { find: 'मेरे पास विक्रेता खोजें', register: 'अपना व्यापार रजिस्टर करें', available: 'आपके पास उपलब्ध', categories: 'श्रेणियाँ देखें', track: 'THELA TRACK', listen: 'सुनें', search: 'विक्रेता या इलाका खोजें', customer: 'विक्रेता खोजें', vendor: 'विक्रेता के रूप में जुड़ें' },
  pa: { find: 'ਮੇਰੇ ਨੇੜੇ ਵਿੰਡਰ ਲੱਭੋ', register: 'ਆਪਣਾ ਵਪਾਰ ਰਜਿਸਟਰ ਕਰੋ', available: 'ਤੁਹਾਡੇ ਨੇੜੇ ਉਪਲਬਧ', categories: 'ਸ਼੍ਰੇਣੀਆਂ ਵੇਖੋ', track: 'THELA TRACK', listen: 'ਸੁਣੋ', search: 'ਵਿਕਰੇਤਾ ਜਾਂ ਇਲਾਕਾ ਲੱਭੋ', customer: 'ਵਿਕਰੇਤਾ ਲੱਭੋ', vendor: 'ਵਿਕਰੇਤਾ ਵਜੋਂ ਜੁੜੋ' },
  bn: { find: 'আমার কাছের বিক্রেতা খুঁজুন', register: 'আপনার ব্যবসা নিবন্ধন করুন', available: 'আপনার কাছে উপলব্ধ', categories: 'বিভাগ দেখুন', track: 'THELA TRACK', listen: 'শুনুন', search: 'বিক্রেতা বা এলাকা খুঁজুন', customer: 'বিক্রেতা খুঁজুন', vendor: 'বিক্রেতা হিসেবে যোগ দিন' },
  mr: { find: 'माझ्या जवळ विक्रेता शोधा', register: 'तुमचा व्यवसाय नोंदवा', available: 'तुमच्या जवळ उपलब्ध', categories: 'श्रेणी पहा', track: 'THELA TRACK', listen: 'ऐका', search: 'विक्रेता किंवा परिसर शोधा', customer: 'विक्रेता शोधा', vendor: 'विक्रेता म्हणून या' },
  gu: { find: 'મારી નજીકના વિક્રેતા શોધો', register: 'તમારું વ્યવસાય નોંધાવો', available: 'તમારી નજીક ઉપલબ્ધ', categories: 'શ્રેણીઓ જુઓ', track: 'THELA TRACK', listen: 'સાંભળો', search: 'વિક્રેતા અથવા વિસ્તાર શોધો', customer: 'વિક્રેતા શોધો', vendor: 'વિક્રेता તરીકે જોડાઓ' },
  ta: { find: 'என் அருகில் விற்பனையாளரைத் தேடு', register: 'உங்கள் வணிகத்தைப் பதிவு செய்யுங்கள்', available: 'உங்கள் அருகில் உள்ளது', categories: 'வகைகளைப் பாருங்கள்', track: 'THELA TRACK', listen: 'கேளுங்கள்', search: 'விற்பனையாளர் அல்லது பகுதி தேடல்', customer: 'விற்பனையாளரைத் தேடு', vendor: 'விற்பனையாளராக சேருங்கள்' },
  te: { find: 'నా దగ్గర విక్రేతను కనుగొనండి', register: 'మీ వ్యాపారాన్ని నమోదు చేయండి', available: 'మీ దగ్గర అందుబాటులో ఉంది', categories: 'వర్గాలను చూడండి', track: 'THELA TRACK', listen: 'వినండి', search: 'విక్రేత లేదా ప్రాంతం వెతకండి', customer: 'విక్రేతను కనుగొనండి', vendor: 'విక్రేతగా చేరండి' },
  kn: { find: 'ನನ್ನ ಹತ್ತಿರದ विक್ರೇತರನ್ನು ಹುಡುಕಿ', register: 'ನಿಮ್ಮ ವ್ಯವಹಾರವನ್ನು ನೋಂದಾಯಿಸಿ', available: 'ನಿಮ್ಮ ಹತ್ತಿರ ಲಭ್ಯವಿದೆ', categories: 'ವರ್ಗಗಳನ್ನು ವೀಕ್ಷಿಸಿ', track: 'THELA TRACK', listen: 'ಕೇಳಿ', search: 'ವिक्रेता ಅಥವಾ ಪ್ರದೇಶ ಹುಡುಕಿ', customer: 'ವಿಕ್ರೇತರನ್ನು ಹುಡುಕಿ', vendor: 'ವಿಕ್ರೇತರಾಗಿ ಸೇರಿ' },
  ml: { find: 'എന്റെ സമീപത്തെ വിൽപ്പനക്കാരെ കണ്ടെത്തുക', register: 'നിങ്ങളുടെ ബിസിനസ് രജിസ്റ്റർ ചെയ്യുക', available: 'നിങ്ങൾക്ക് സമീപം ലഭ്യമാണ്', categories: 'വിഭാഗങ്ങൾ കാണുക', track: 'THELA TRACK', listen: 'കേൾക്കുക', search: 'വിൽപ്പനക്കാരെയോ പ്രദേശമോ തിരയുക', customer: 'വിൽപ്പനക്കാരനെ കണ്ടെത്തുക', vendor: 'വിൽപ്പനക്കാരനായി ചേരുക' },
}

const pinIcon = (emoji, moving = false) => L.divIcon({
  className: 'custom-map-pin',
  html: `<div class="map-pin ${moving ? 'moving' : ''}"><span>${emoji}</span></div>`,
  iconSize: [48, 58],
  iconAnchor: [24, 58],
  popupAnchor: [0, -52],
})

function MapRecenter({ lat, lng }) {
  const map = useMap()
  useEffect(() => { if (lat && lng) map.setView([lat, lng], 15) }, [lat, lng, map])
  return null
}

function Logo({ compact = false }) {
  return (
    <div className={`logo ${compact ? 'compact' : ''}`}>
      <div className="logo-mark"><MapPin size={compact ? 18 : 24} fill="currentColor" /><ShoppingBag size={compact ? 10 : 13} /></div>
      {!compact && <div><strong>APNA</strong><span>VENDOR</span></div>}
    </div>
  )
}

function ListenButton({ text, compact = false }) {
  const [speaking, setSpeaking] = useState(false)
  const speak = () => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    if (speaking) { setSpeaking(false); return }
    const utterance = new SpeechSynthesisUtterance(text)
    const lang = document.documentElement.lang || 'en'
    utterance.lang = { en: 'en-IN', hi: 'hi-IN', pa: 'pa-IN', bn: 'bn-IN', mr: 'mr-IN', gu: 'gu-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN' }[lang] || 'en-IN'
    utterance.onend = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }
  return <button type="button" className={`listen-btn ${compact ? 'compact' : ''}`} onClick={speak} aria-label="Listen"><Volume2 size={compact ? 16 : 18} />{!compact && (speaking ? 'Stop' : 'Listen')}</button>
}

function GlobalListen({ language, languageName }) {
  const [status, setStatus] = useState('idle')
  const [voices, setVoices] = useState([])
  const [voiceName, setVoiceName] = useState('')
  const [open, setOpen] = useState(false)

  const languageCodes = {
    en: 'en-IN', hi: 'hi-IN', pa: 'pa-IN', bn: 'bn-IN', mr: 'mr-IN',
    gu: 'gu-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN',
  }

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices())
    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices
  }, [])

  useEffect(() => {
    setStatus('idle')
  }, [language])

  const stop = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setStatus('idle')
  }

  const listen = () => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const page = document.querySelector('.customer-page, .register-page, .vendor-dashboard')
    const text = page?.innerText?.replace(/\n{3,}/g, '\n')?.slice(0, 5000)
      || 'Welcome to APNA VENDOR. Find nearby vendors or register your local business.'
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = languageCodes[language] || 'en-IN'
    if (voiceName) {
      const voice = voices.find(item => item.name === voiceName)
      if (voice) utterance.voice = voice
    }
    utterance.rate = 0.92
    utterance.onend = () => setStatus('idle')
    utterance.onerror = () => setStatus('idle')
    window.speechSynthesis.speak(utterance)
    setStatus('speaking')
  }

  const pause = () => {
    window.speechSynthesis.pause()
    setStatus('paused')
  }

  const resume = () => {
    window.speechSynthesis.resume()
    setStatus('speaking')
  }

  const matchingVoices = voices.filter(voice => voice.lang?.toLowerCase().startsWith(languageCodes[language].slice(0, 2).toLowerCase()))

  return (
    <div className={`global-listen ${open ? 'open' : ''}`}>
      {open && (
        <div className="listen-controls">
          <div className="listen-controls-heading"><Volume2 size={16} /><strong>Listen in {languageName}</strong><button type="button" onClick={() => setOpen(false)} aria-label="Close listen controls"><X size={14} /></button></div>
          {matchingVoices.length > 0 && <select value={voiceName} onChange={e => setVoiceName(e.target.value)} aria-label="Voice"><option value="">Automatic voice</option>{matchingVoices.map(voice => <option key={voice.name} value={voice.name}>{voice.name}</option>)}</select>}
          <div className="listen-control-actions">
            <button type="button" className="listen-primary" onClick={listen}><Play size={16} /> Listen</button>
            {status === 'paused' ? <button type="button" onClick={resume}><Play size={16} /> Resume</button> : <button type="button" onClick={pause} disabled={status !== 'speaking'}><Pause size={16} /> Pause</button>}
            <button type="button" onClick={stop} disabled={status === 'idle'}><X size={16} /> Stop</button>
          </div>
        </div>
      )}
      <button type="button" className="global-listen-button" onClick={() => setOpen(!open)} aria-label="Open listen controls"><Volume2 size={19} /><span>{status === 'speaking' ? 'Speaking' : status === 'paused' ? 'Paused' : 'Listen'}</span>{status !== 'idle' && <i />}</button>
    </div>
  )
}

function VendorCard({ vendor, onSelect, selected, onTrack, onContact }) {
  return (
    <article className={`vendor-card ${selected ? 'selected' : ''}`} onClick={() => onSelect(vendor)}>
      <div className="vendor-avatar">{vendor.icon}<span className={vendor.available ? 'online' : 'offline'} /></div>
      <div className="vendor-info">
        <div className="vendor-title"><h3>{vendor.name}</h3>{vendor.moving && <span className="moving-pill">Moving</span>}</div>
        <p>{categories.find(c => c.id === vendor.category)?.name} · {vendor.distance}</p>
        <p className="vendor-location"><MapPin size={12} /> {vendor.address}</p>
        <div className="vendor-meta"><span><Star size={13} fill="#f7ad32" color="#f7ad32" /> {vendor.rating}</span><span>({vendor.reviews} reviews)</span><strong>{vendor.price}</strong></div>
        <div className="vendor-card-actions">
          <button type="button" onClick={(e) => { e.stopPropagation(); onContact(vendor) }}><Phone size={12} /> Contact</button>
          <button type="button" onClick={(e) => { e.stopPropagation(); onTrack(vendor) }}><LocateFixed size={12} /> {vendor.moving ? 'Track location' : 'View GPS demo'}</button>
        </div>
      </div>
      <button className="card-arrow" aria-label={`View ${vendor.name}`}><ArrowRight size={18} /></button>
    </article>
  )
}

function VendorMap({ vendors, selected, setSelected, customerLocation }) {
  return (
    <MapContainer center={[28.4595, 77.0266]} zoom={14} className="leaflet-map" scrollWheelZoom>
      <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {customerLocation && <MapRecenter lat={customerLocation.lat} lng={customerLocation.lng} />}
      {customerLocation && <Marker position={[customerLocation.lat, customerLocation.lng]} icon={L.divIcon({ className: 'user-marker-wrap', html: '<div class="user-marker"></div>', iconSize: [22, 22] })}><Popup>Your location</Popup></Marker>}
      {vendors.map(vendor => (
        <Marker key={vendor.id} position={[vendor.lat, vendor.lng]} icon={pinIcon(vendor.icon, vendor.moving)} eventHandlers={{ click: () => setSelected(vendor) }}>
          <Popup>
            <div className="map-popup"><strong>{vendor.icon} {vendor.name}</strong><span>{vendor.category} · {vendor.distance}</span><b>{vendor.available ? 'Available now' : 'Closed now'}</b></div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

function CustomerView({ t, setMode, onRegister }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [selected, setSelected] = useState(sampleVendors[0])
  const [customerLocation, setCustomerLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(5)

  const vendors = useMemo(() => sampleVendors.filter(v => {
    const matchesCategory = category === 'all' || v.category === category
    const matchesAvailable = !availableOnly || v.available
    const matchesSearch = !search || `${v.name} ${v.owner} ${v.address} ${v.category}`.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesAvailable && matchesSearch
  }), [search, category, availableOnly])

  const locate = () => {
    setLocating(true)
    if (!navigator.geolocation) { setLocating(false); return }
    navigator.geolocation.getCurrentPosition(
      pos => { setCustomerLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false) },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const trackVendor = vendor => {
    setSelected(vendor)
    document.querySelector('.map-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const contactVendor = vendor => {
    setSelected(vendor)
    if (vendor.phone) window.location.href = `tel:${vendor.phone}`
  }

  return (
    <main className="customer-page">
      <section className="hero-search">
        <div>
          <span className="eyebrow"><LocateFixed size={14} /> Gurugram, Haryana</span>
          <h1>Find the vendor you need, <em>right nearby</em></h1>
          <p>Fresh food, local services and trusted neighbourhood sellers—one map away.</p>
        </div>
        <div className="search-panel">
          <div className="search-box"><Search size={20} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t.search} /><button onClick={locate} className={locating ? 'loading' : ''}><LocateFixed size={18} />{locating ? 'Locating...' : 'Near me'}</button></div>
          <div className="quick-filters"><button className={availableOnly ? 'active' : ''} onClick={() => setAvailableOnly(!availableOnly)}><span className="live-dot" /> Available now</button><button onClick={() => setCategory('all')}>All vendors</button><button onClick={() => setMode('vendor')}>Sell on Apna Vendor</button></div>
        </div>
      </section>

      <section className="category-section">
        <div className="section-heading"><div><span>Discover</span><h2>{t.categories}</h2></div><button onClick={() => setCategory('all')}>View all <ArrowRight size={16} /></button></div>
        <div className="category-row">
          {categories.map(cat => (
            <button key={cat.id} className={`category-card ${category === cat.id ? 'active' : ''}`} onClick={() => setCategory(category === cat.id ? 'all' : cat.id)} style={{ '--cat-bg': cat.color }}>
              <span>{cat.icon}</span><strong>{cat.name}</strong><small>{cat.hindi}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="discovery-grid">
        <div className="vendor-list-panel">
          <div className="list-heading"><div><span>{t.available}</span><h2>{vendors.length} vendors nearby</h2></div><select onChange={e => e.target.value === 'rating' && setAvailableOnly(false)}><option>Nearest first</option><option value="rating">Highest rated</option></select></div>
          <div className="vendor-list">{vendors.map(v => <VendorCard key={v.id} vendor={v} selected={selected?.id === v.id} onSelect={setSelected} onTrack={trackVendor} onContact={contactVendor} />)}</div>
        </div>
        <div className="map-panel">
          <div className="demo-label"><span /> Demonstration map · Gurugram</div>
          <VendorMap vendors={vendors} selected={selected} setSelected={setSelected} customerLocation={customerLocation} />
          {selected && (
            <aside className="selected-vendor">
              <button className="close-selected" onClick={() => setSelected(null)}><X size={16} /></button>
              <div className="selected-top"><div className="selected-avatar">{selected.icon}</div><div><span>{categories.find(c => c.id === selected.category)?.name}</span><h3>{selected.name}</h3><p><Star size={14} fill="#f7ad32" color="#f7ad32" /> {selected.rating} · {selected.reviews} reviews</p></div></div>
              <div className="selected-location"><MapPin size={14} /><div><strong>Location</strong><span>{selected.address}, Gurugram</span></div></div>
              <div className="status-line"><span className={selected.available ? 'open' : 'closed'}>{selected.available ? 'Available now' : 'Closed now'}</span><span><Clock3 size={14} /> {selected.time}</span></div>
              <ListenButton text={`${selected.name}. ${selected.category}. Approximate prices ${selected.price}. ${selected.available ? 'Available now' : 'Currently closed'}. Located at ${selected.address}.`} />
              <div className="selected-actions">
                <button className="call-btn" disabled={!selected.phone} onClick={() => selected.phone && (window.location.href = `tel:${selected.phone}`)}><Phone size={18} /> {selected.phone ? 'Call Vendor' : 'Contact not added'}</button>
                <button className="gps-btn" onClick={() => document.querySelector('.leaflet-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><Navigation2 size={17} /> GPS demo</button>
              </div>
              {!selected.phone && <small className="demo-phone">Demo profile — contact number not provided</small>}
            </aside>
          )}
        </div>
      </section>

      <section className="track-section">
        <div className="track-copy"><span className="track-badge"><Navigation2 size={14} /> Live demo</span><h2>{t.track} <em>— Find Your Moving Vendor</em></h2><p>See the latest reported location of moving vendors. Manual updates are clearly marked and never use fake live GPS.</p></div>
        <div className="track-card"><div className="track-illustration"><div className="path-dots" /><div className="cart-icon">🛒</div></div><div><span className="moving-label"><span /> Moving now</span><h3>Meena Phalwala</h3><p><MapPin size={14} /> Old Railway Road · 3 min ago</p><button onClick={() => setSelected(sampleVendors[1])}>View on map <ArrowRight size={16} /></button></div></div>
      </section>

      <section className="reviews-section">
        <div><span className="eyebrow">Community</span><h2>Trusted by your neighbourhood</h2></div>
        <div className="review-composer"><div className="stars">{[1,2,3,4,5].map(n => <button key={n} onClick={() => setRating(n)}><Star size={22} fill={n <= rating ? '#f7ad32' : 'none'} color={n <= rating ? '#f7ad32' : '#b7b7b7'} /></button>)}</div><input value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="Share your experience..." /><button onClick={() => setReviewText('')}><ArrowRight size={18} /></button></div>
      </section>
      <footer className="founders-footer">
        <div><Logo compact /><p>Har Gali Ka Vendor, Ab Har Kisi Ki Pehchaan!</p></div>
        <div className="founders"><span>Founded by</span><strong>Ashu Chahal</strong><i>&amp;</i><strong>Shrishti Sharma</strong></div>
        <span className="launch-city">Gurugram, Haryana · Initial Launch City</span>
      </footer>
    </main>
  )
}

function VendorView({ t, setMode, vendors, setVendors }) {
  const stored = (() => { try { return JSON.parse(localStorage.getItem('apnaVendorProfile')) } catch { return null } })()
  const [registered, setRegistered] = useState(Boolean(stored))
  const [form, setForm] = useState(stored || { name: '', business: '', mobile: '', category: 'vegetables', description: '', location: '', hours: '', price: '', type: 'Fixed', photo: '' })
  const [tab, setTab] = useState('profile')
  const [available, setAvailable] = useState(true)

  const submit = e => {
    e.preventDefault()
    if (!form.name || !form.business || !form.mobile || !form.location) return
    localStorage.setItem('apnaVendorProfile', JSON.stringify(form))
    setRegistered(true)
  }
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  if (!registered) return (
    <main className="register-page">
      <section className="register-hero"><div className="register-orb orb-a" /><div className="register-orb orb-b" /><div className="register-copy"><span className="eyebrow light">Vendor onboarding</span><h1>Apni dukaan ko <em>digital pehchaan</em> dein.</h1><p>Join the neighbourhood network and help customers discover you easily.</p><div className="benefits"><span><Check /> Free digital profile</span><span><Check /> Direct customer calls</span><span><Check /> Moving vendor tracking</span></div></div></section>
      <section className="registration-card"><div className="form-heading"><div><span>Step 1 of 1</span><h2>Create your vendor profile</h2></div><ListenButton text="Create your vendor profile. Add your full name, business name, mobile number, category, location and price range." /></div>
        <form onSubmit={submit}>
          <div className="photo-upload" onClick={() => document.getElementById('photoInput')?.click()}>{form.photo ? <img src={form.photo} alt="Business" /> : <><Camera size={26} /><strong>Add business photo</strong><span>Optional · JPG or PNG</span></>}<input id="photoInput" type="file" accept="image/*" onChange={e => { const file = e.target.files[0]; if (file) { const reader = new FileReader(); reader.onload = () => update('photo', reader.result); reader.readAsDataURL(file) } }} /></div>
          <div className="form-grid">
            <label>Full name*<input required value={form.name} onChange={e => update('name', e.target.value)} placeholder="Your full name" /></label>
            <label>Business name*<input required value={form.business} onChange={e => update('business', e.target.value)} placeholder="e.g. Sharma Fresh Sabzi" /></label>
            <label>Mobile number*<input required pattern="[0-9]{10}" value={form.mobile} onChange={e => update('mobile', e.target.value)} placeholder="10-digit mobile number" /></label>
            <label>Business category<select value={form.category} onChange={e => update('category', e.target.value)}>{categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select></label>
            <label className="wide">Business description<textarea value={form.description} onChange={e => update('description', e.target.value)} placeholder="Tell customers what you sell or what service you offer" /></label>
            <label>Current location*<input required value={form.location} onChange={e => update('location', e.target.value)} placeholder="Area, sector or street" /></label>
            <label>Operating hours<input value={form.hours} onChange={e => update('hours', e.target.value)} placeholder="e.g. 6 AM – 10 PM" /></label>
            <label>Approximate price range<input value={form.price} onChange={e => update('price', e.target.value)} placeholder="e.g. ₹20–₹100" /></label>
            <label>Vendor type<select value={form.type} onChange={e => update('type', e.target.value)}><option>Fixed</option><option>Moving</option></select></label>
          </div>
          <button className="register-submit" type="submit">Create Digital Profile <ArrowRight size={18} /></button>
        </form>
      </section>
    </main>
  )

  return (
    <main className="vendor-dashboard">
      <aside className="dashboard-sidebar"><Logo compact /><nav><button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><Store />Profile</button><button className={tab === 'location' ? 'active' : ''} onClick={() => setTab('location')}><MapPin />Location</button><button className={tab === 'stats' ? 'active' : ''} onClick={() => setTab('stats')}><BarChart3 />Insights</button></nav><button className="back-finder" onClick={() => setMode('customer')}><Search /> Back to Finder</button></aside>
      <section className="dashboard-main"><header className="dashboard-header"><div><span>Vendor dashboard</span><h1>Namaste, {form.name?.split(' ')[0] || 'Vendor'}! 👋</h1></div><div className="dashboard-actions"><button className="notification"><Bell size={20} /><span /></button><button className="dashboard-avatar">{form.name?.[0] || 'V'}</button></div></header>
        {tab === 'profile' && <>
          <section className="profile-banner"><div className="profile-photo">{form.photo ? <img src={form.photo} alt="" /> : <span>{categories.find(c => c.id === form.category)?.icon}</span>}</div><div><span className="verified"><Check size={12} /> Profile active</span><h2>{form.business}</h2><p>{categories.find(c => c.id === form.category)?.name} · {form.location}</p></div><button onClick={() => setRegistered(false)}><Edit3 size={16} /> Edit profile</button></section>
          <div className="dashboard-grid"><section className="dashboard-card availability-card"><div className="card-title"><div><span>Availability</span><h3>Today’s status</h3></div><button className={`toggle ${available ? 'on' : ''}`} onClick={() => setAvailable(!available)}><span /></button></div><div className="availability-body"><span className={available ? 'status-open' : 'status-closed'}><span />{available ? 'Available now' : 'Unavailable'}</span><p>Updated just now</p><label>Operating hours<input value={form.hours || '6:00 AM – 10:00 PM'} onChange={e => update('hours', e.target.value)} /></label></div></section>
          <section className="dashboard-card price-card"><div className="card-title"><div><span>Pricing</span><h3>Approximate range</h3></div><button><Edit3 size={16} /></button></div><div className="price-value">{form.price || '₹20–₹100'}<small>Vendor-provided estimate</small></div></section>
          <section className="dashboard-card rating-card"><div className="card-title"><div><span>Customers</span><h3>Your rating</h3></div></div><div className="rating-value"><strong>4.8</strong><div><span>★★★★★</span><small>Based on 124 reviews</small></div></div></section></div>
        </>}
        {tab === 'location' && <section className="dashboard-card location-card"><div className="card-title"><div><span>{form.type} vendor</span><h3>Share your location</h3></div></div><div className="location-demo"><MapPin size={40} /><h3>{form.location || 'Gurugram'}</h3><p>Location sharing requires your permission.</p><button onClick={() => { if (navigator.geolocation) navigator.geolocation.getCurrentPosition(() => alert('Location permission received. This demo does not upload a real location.')) }}><LocateFixed size={17} /> Update location</button></div></section>}
        {tab === 'stats' && <section className="dashboard-card stats-card"><div className="card-title"><div><span>This month</span><h3>Customer interest</h3></div></div><div className="stats-bars">{[48,72,55,88,64,92,76].map((h,i)=><div key={i}><span style={{height:`${h}%`}} /><small>{['M','T','W','T','F','S','S'][i]}</small></div>)}</div></section>}
      </section>
    </main>
  )
}

export default function App() {
  const [mode, setMode] = useState('customer')
  const [language, setLanguage] = useState(() => localStorage.getItem('apnaLanguage') || 'en')
  const [languageOpen, setLanguageOpen] = useState(false)
  const t = translations[language]
  useEffect(() => { localStorage.setItem('apnaLanguage', language); document.documentElement.lang = language }, [language])

  const languageNames = { en:'English', hi:'हिन्दी', pa:'ਪੰਜਾਬੀ', bn:'বাংলা', mr:'मराठी', gu:'ગુજરાતી', ta:'தமிழ்', te:'తెలుగు', kn:'ಕನ್ನಡ', ml:'മലയാളം' }

  return (
    <div className="app">
      <header className="topbar">
        <Logo />
        <nav className="main-nav"><button className={mode === 'customer' ? 'active' : ''} onClick={() => setMode('customer')}><Search size={16} />{t.customer}</button><button className={mode === 'vendor' ? 'active' : ''} onClick={() => setMode('vendor')}><Store size={16} />{t.vendor}</button></nav>
        <div className="top-actions"><div className="language-picker"><button onClick={() => setLanguageOpen(!languageOpen)}><Languages size={18} /><span>{languageNames[language]}</span><ChevronDown size={14} /></button>{languageOpen && <div className="language-menu">{Object.entries(languageNames).map(([code,name]) => <button key={code} onClick={() => { setLanguage(code); setLanguageOpen(false) }} className={language === code ? 'active' : ''}>{name}{language === code && <Check size={14} />}</button>)}</div>}</div><GlobalListen language={language} languageName={languageNames[language]} /><button className="profile-button" onClick={() => setMode(mode === 'customer' ? 'vendor' : 'customer')}><UserRound size={18} /></button></div>
      </header>
      {mode === 'customer' ? <CustomerView t={t} setMode={setMode} /> : <VendorView t={t} setMode={setMode} />}
    </div>
  )
}
