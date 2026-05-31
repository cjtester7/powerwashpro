/**
 * @file BookingDesk.tsx
 * @version 4.0
 * @description Support active reservation summaries with live map previews, RFC calendar integration, and social share sheets when an appointment is confirmed in the CRM state.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  MapPin, 
  CheckCircle2, 
  Send, 
  AlertTriangle, 
  Sparkles, 
  RefreshCw,
  Calculator,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sliders,
  DollarSign,
  Plus,
  Check,
  Share2,
  CalendarPlus,
  CheckCircle,
  Droplets,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addDays, isBefore, parseISO, isValid } from 'date-fns';
import { downloadIcsCalendar } from '../utils/calendar';
import { MapPreview } from './MapPreview';

interface BookingDeskProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  messages: any[];
  lastBooking: {
    fullName: string;
    address: string;
    serviceType: string;
    requestedDateTime: string;
    displayDate?: string;
  } | null;
  clearLastBooking: () => void;
}

export const BookingDesk: React.FC<BookingDeskProps> = ({ 
  onSendMessage, 
  isLoading, 
  messages,
  lastBooking,
  clearLastBooking
}) => {
  // Navigation Tabs: 'book' | 'estimator' | 'faq'
  const [activeTab, setActiveTab] = useState<'book' | 'estimator' | 'faq'>('book');

  // ==========================================
  // TAB 1: LOCAL BOOKING FORM STATE
  // ==========================================
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [serviceType, setServiceType] = useState('House Wash');
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1)); // Default to tomorrow
  const [selectedTime, setSelectedTime] = useState('10:00');

  // Form Validation State
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  // Dynamic status tracker - scanning last messages for fields to encourage the user
  const [extractedFields, setExtractedFields] = useState({
    fullName: '',
    address: '',
    serviceType: '',
    dateTime: ''
  });

  // ==========================================
  // TAB 2: PRICE ESTIMATOR STATE
  // ==========================================
  const [estService, setEstService] = useState<'House Wash' | 'Driveway' | 'Roof'>('House Wash');
  const [estSqFt, setEstSqFt] = useState<number>(1500);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  // Rates definition
  const rates = {
    'House Wash': 0.18,
    'Driveway': 0.12,
    'Roof': 0.28
  };

  const minimums = {
    'House Wash': 199,
    'Driveway': 99,
    'Roof': 249
  };

  const addonDefinitions = {
    'House Wash': [
      { id: 'gutter', label: 'Premium Gutter Cleanout', price: 79 },
      { id: 'window', label: 'Exterior Window Detailing', price: 60 },
    ],
    'Driveway': [
      { id: 'oil', label: 'Oil Stain Bio-Treatment', price: 35 },
      { id: 'seal', label: 'Acrylic Concrete Sealing', price: 89 },
    ],
    'Roof': [
      { id: 'moss', label: 'Eco Moss Guard Protection', price: 75 },
      { id: 'rake', label: 'Debris & Overhang Raking', price: 40 },
    ]
  };

  // Calculate live estimate
  const currentAddons = addonDefinitions[estService];
  const sqFtPrice = estSqFt * rates[estService];
  const basePrice = Math.max(sqFtPrice, minimums[estService]);
  const addonCost = selectedAddons.reduce((acc, addonId) => {
    const matched = currentAddons.find(a => a.id === addonId);
    return acc + (matched ? matched.price : 0);
  }, 0);
  const totalEstimatedPrice = basePrice + addonCost;

  // Sync active addons selection when service changes
  useEffect(() => {
    setSelectedAddons([]);
  }, [estService]);

  const handleApplyEstimate = () => {
    setServiceType(estService);
    setActiveTab('book');
    
    // Set a note or trigger alert for nice handoff
    const note = `Applied estimate package for ${estService} (${estSqFt} sq ft). Total estimated cost: $${totalEstimatedPrice}`;
    console.log(note);
  };

  // ==========================================
  // TAB 3: FAQ ACCORDION STATE
  // ==========================================
  const [faqOpenState, setFaqOpenState] = useState<{ [key: number]: boolean }>({
    0: true, // First one open by default
  });

  const faqs = [
    {
      q: "Is soft washing safe for my roof siding?",
      a: "Yes! We use biodegradable, custom low-pressure treatments that are absolutely safe. Unlike high-pressure blasting, our chemical soft wash eliminates moss, algae, and mold streaks at the root without damaging shingles, woodwork, or siding."
    },
    {
      q: "What if it rains on my scheduled appointment?",
      a: "Light rain is actually perfect for pressure washing and does not affect the results! However, in cases of severe storms, unsafe wind levels, or lightning, we will immediately reach out to reschedule you for the next available slot."
    },
    {
      q: "Do I need to be present at home for the cleaning?",
      a: "No! You do not need to be home as long as your technician has access to a working outdoor water supply (hose faucet). Please ensure all fragile outdoor plants are covered, outdoor pets are secured inside, and gates are unlocked."
    },
    {
      q: "How often should I clean my driveway and siding?",
      a: "We recommend professional power washing annually. Frequent dirt and organic grime hold moisture against your property's exterior siding and wood, which speeds up decay. Routine cleaning protects your brick, mortar, concrete, and roofing."
    }
  ];

  const toggleFaq = (index: number) => {
    setFaqOpenState(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // ==========================================
  // GENERAL SYNCHRONIZATION FROM MESSAGES
  // ==========================================
  useEffect(() => {
    let name = '';
    let addr = '';
    let srv = '';
    let dt = '';

    messages.forEach(msg => {
      if (msg.role === 'user') {
        const text = msg.text;
        if (text.toLowerCase().includes('my name is')) {
          const match = text.match(/my name is\s+([A-Za-z\s]+)/i);
          if (match) name = match[1].trim();
        }
        if (text.toLowerCase().includes('house wash') || text.toLowerCase().includes('house washing')) srv = 'House Wash';
        if (text.toLowerCase().includes('driveway')) srv = 'Driveway';
        if (text.toLowerCase().includes('roof')) srv = 'Roof';
      }
      
      if (msg.toolResult && msg.toolResult.details) {
        const d = msg.toolResult.details;
        name = d.fullName || name;
        addr = d.address || addr;
        srv = d.serviceType || srv;
        dt = d.requestedDateTime || dt;
      }
    });

    setExtractedFields({
      fullName: name,
      address: addr,
      serviceType: srv,
      dateTime: dt
    });

    if (name && !fullName) {
      setFullName(name);
      setTouched(prev => ({ ...prev, fullName: true }));
    }
    if (addr && !address) {
      setAddress(addr);
      setTouched(prev => ({ ...prev, address: true }));
    }
    if (srv) setServiceType(srv);
  }, [messages]);

  // Form validation rules
  const validateField = (field: string, value: any) => {
    let err = '';
    if (field === 'fullName') {
      if (!value || value.trim().length < 3) {
        err = 'Full Name must be at least 3 characters.';
      }
    } else if (field === 'address') {
      if (!value || value.trim().length < 8) {
        err = 'Provide a complete address (minimum 8 characters).';
      }
    } else if (field === 'requestedDateTime') {
      const now = new Date();
      if (isBefore(value, now)) {
        err = 'Requested appointment must be a future date and time.';
      }
    }
    return err;
  };

  // Run validation on state changes
  useEffect(() => {
    const dString = format(selectedDate, 'yyyy-MM-dd');
    const fullDateTime = parseISO(`${dString}T${selectedTime}:00`);

    const newErrors: { [key: string]: string } = {};
    const nameErr = validateField('fullName', fullName);
    if (nameErr) newErrors.fullName = nameErr;

    const addrErr = validateField('address', address);
    if (addrErr) newErrors.address = addrErr;

    const dtErr = validateField('requestedDateTime', fullDateTime);
    if (dtErr) newErrors.requestedDateTime = dtErr;

    setErrors(newErrors);
  }, [fullName, address, selectedDate, selectedTime]);

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({
      fullName: true,
      address: true,
      requestedDateTime: true
    });

    const dString = format(selectedDate, 'yyyy-MM-dd');
    const fullDateTime = parseISO(`${dString}T${selectedTime}:00`);

    const nameErr = validateField('fullName', fullName);
    const addrErr = validateField('address', address);
    const dtErr = validateField('requestedDateTime', fullDateTime);

    if (nameErr || addrErr || dtErr) {
      return; 
    }

    const isoDateTime = `${dString}T${selectedTime}:00`;

    const messageToSend = `Please book this appointment with these specific validated details:
- Full Name: ${fullName.trim()}
- Service Address: ${address.trim()}
- Service Type: ${serviceType}
- Requested Date/Time: ${isoDateTime}`;

    onSendMessage(messageToSend);
  };

  const fillDemoData = () => {
    setFullName('Marcus Thompson');
    setAddress('842 Oakwood Drive, Columbus, OH 43215');
    setServiceType('Driveway');
    setSelectedDate(addDays(new Date(), 2));
    setSelectedTime('14:00');
    setTouched({ fullName: true, address: true, requestedDateTime: true });
  };

  const availableDays = Array.from({ length: 8 }).map((_, i) => addDays(new Date(), i));

  const timeBuckets = [
    '08:00', '09:00', '10:00', '11:00', '12:00', 
    '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full">
      {/* Header Panel */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <h2 className="text-sm font-semibold tracking-wide text-white">PowerWash Resource Desk</h2>
        </div>
        {activeTab === 'book' && (
          <button 
            onClick={fillDemoData}
            type="button"
            className="text-[10px] text-cyan-400 font-mono bg-cyan-950/50 hover:bg-cyan-900/45 px-2 py-1 rounded border border-cyan-800/40 transition-colors flex items-center gap-1 cursor-pointer select-none"
          >
            <Sparkles className="w-2.5 h-2.5" />
            <span>Demo Fill</span>
          </button>
        )}
      </div>

      {/* Nav Tabs Trigger Bar */}
      <div className="flex border-b border-slate-800/80 bg-slate-950/50 p-1 gap-1">
        <button
          onClick={() => setActiveTab('book')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[11px] font-semibold rounded-lg transition-all select-none cursor-pointer ${
            activeTab === 'book'
              ? 'bg-slate-800 text-cyan-400 border border-cyan-500/10'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CalendarIcon className="w-3.5 h-3.5" />
          <span>Direct Booking</span>
        </button>

        <button
          onClick={() => setActiveTab('estimator')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[11px] font-semibold rounded-lg transition-all select-none cursor-pointer ${
            activeTab === 'estimator'
              ? 'bg-slate-800 text-cyan-400 border border-cyan-500/10'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>Calculator</span>
        </button>

        <button
          onClick={() => setActiveTab('faq')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[11px] font-semibold rounded-lg transition-all select-none cursor-pointer ${
            activeTab === 'faq'
              ? 'bg-slate-800 text-cyan-400 border border-cyan-500/10'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Help & FAQs</span>
        </button>
      </div>

      <div className="flex-grow overflow-y-auto min-h-0 flex flex-col">
        <AnimatePresence mode="wait">
          {/* ==========================================
              TAB 1: DIRECT BOOKING
              ========================================== */}
          {activeTab === 'book' && (
            lastBooking ? (
              <motion.div
                key="scheduled-active-tab"
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.95 }}
                className="p-5 flex-grow space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Active Docket Header */}
                  <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3 flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mt-0.5 shadow-sm flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-mono font-bold uppercase text-emerald-400 tracking-wider">Docket Confirmed</span>
                      <h3 className="text-xs font-bold text-white">Active Service Reservation</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                        Your appointment details have been successfully synced to the PowerWash Pro client CRM database.
                      </p>
                    </div>
                  </div>

                  {/* Live Route Map Tracking */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-semibold mb-1">
                      📍 Dynamic Destination Map
                    </span>
                    <MapPreview address={lastBooking.address} serviceType={lastBooking.serviceType} />
                  </div>

                  {/* Ticket Details Panel */}
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-[9px] text-slate-500 uppercase font-mono">Client name</p>
                        <p className="font-bold text-slate-200 truncate">{lastBooking.fullName}</p>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[9px] text-slate-500 uppercase font-mono">Service code</p>
                        <span className="inline-flex items-center gap-1 font-bold text-slate-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                          {lastBooking.serviceType}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-slate-900/60 pt-2 space-y-2">
                      <div className="space-y-0.5">
                        <p className="text-[9px] text-slate-500 uppercase font-mono">Physical Address</p>
                        <p className="font-bold text-slate-305 leading-snug truncate" title={lastBooking.address}>{lastBooking.address}</p>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[9px] text-slate-500 uppercase font-mono">Scheduled Date Desk</p>
                        <p className="font-bold text-cyan-400">{lastBooking.displayDate || lastBooking.requestedDateTime}</p>
                      </div>
                    </div>
                  </div>

                  {/* Shared Dispatch actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => downloadIcsCalendar(lastBooking)}
                      className="py-2.5 px-2 bg-slate-950 hover:bg-slate-805 border border-slate-800 hover:border-slate-700 rounded-xl text-[10px] font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none focus:outline-none flex-1"
                    >
                      <CalendarPlus className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Download ICS</span>
                    </button>

                    <button
                      onClick={async () => {
                        const text = `💦 PowerWash Pro Scheduled Booking!
Client: ${lastBooking.fullName}
Service: ${lastBooking.serviceType}
Date: ${lastBooking.displayDate || lastBooking.requestedDateTime}
Site: ${lastBooking.address}`;
                        if (navigator.share) {
                          try { await navigator.share({ text }); } catch (_) { alertCopy(); }
                        } else { alertCopy(); }
                        
                        function alertCopy() {
                          navigator.clipboard.writeText(text);
                          alert("Copied booking ticket summary to clipboard!");
                        }
                      }}
                      className="py-2.5 px-2 bg-slate-950 hover:bg-slate-805 border border-slate-800 hover:border-slate-700 rounded-xl text-[10px] font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer select-none focus:outline-none flex-1"
                    >
                      <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Share Reservation</span>
                    </button>
                  </div>
                </div>

                {/* Reset CRM State for booking another */}
                <button
                  type="button"
                  onClick={clearLastBooking}
                  className="w-full mt-4 py-2.5 border border-dashed border-slate-800 hover:border-slate-700 bg-slate-950/45 hover:bg-slate-955 transition-all rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer select-none focus:outline-none"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-500" />
                  <span>Book Another Project</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="book-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col flex-grow"
              >
                {/* Checklist / Visual Status extracted from AI discussions */}
                <div className="p-4 bg-slate-900/50 border-b border-slate-800/60">
                  <span className="text-[10px] font-mono tracking-wider text-slate-500 uppercase block mb-2">
                    Conversational Context Tracker
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className={`p-2 rounded-lg border text-xs flex items-center gap-2 transition-all ${
                      extractedFields.fullName 
                        ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-300' 
                        : 'bg-slate-950/40 border-slate-800 text-slate-400'
                    }`}>
                      <CheckCircle2 className={`w-3.5 h-3.5 flex-shrink-0 ${extractedFields.fullName ? 'text-emerald-400' : 'text-slate-600'}`} />
                      <div className="truncate">
                        <p className="text-[9px] text-slate-500 font-mono">Name</p>
                        <p className="font-semibold truncate">{extractedFields.fullName || 'Waiting for Name...'}</p>
                      </div>
                    </div>

                    <div className={`p-2 rounded-lg border text-xs flex items-center gap-2 transition-all ${
                      extractedFields.address 
                        ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-300' 
                        : 'bg-slate-950/40 border-slate-800 text-slate-400'
                    }`}>
                      <CheckCircle2 className={`w-3.5 h-3.5 flex-shrink-0 ${extractedFields.address ? 'text-emerald-400' : 'text-slate-600'}`} />
                      <div className="truncate">
                        <p className="text-[9px] text-slate-500 font-mono">Address</p>
                        <p className="font-semibold truncate">{extractedFields.address || 'Waiting for Address...'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} className="p-5 flex-grow space-y-4">
                  {/* Full Name validated field */}
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 block mb-1">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        onBlur={() => handleBlur('fullName')}
                        placeholder="e.g. Marcus Thompson"
                        className={`w-full bg-slate-950 text-slate-100 rounded-xl py-3 pl-10 pr-4 text-xs font-medium focus:outline-none focus:ring-1 transition-all ${
                          touched.fullName && errors.fullName
                            ? 'border border-red-500/50 focus:ring-red-500/50'
                            : 'border border-slate-800 focus:ring-cyan-500/50'
                        }`}
                        disabled={isLoading}
                      />
                    </div>
                    <AnimatePresence>
                      {touched.fullName && errors.fullName && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-mono font-medium"
                        >
                          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                          {errors.fullName}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Address validated field */}
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 block mb-1">
                      Service Address <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        onBlur={() => handleBlur('address')}
                        placeholder="e.g. 195 Broad St, Miami, FL 33101"
                        className={`w-full bg-slate-950 text-slate-100 rounded-xl py-3 pl-10 pr-4 text-xs font-medium focus:outline-none focus:ring-1 transition-all ${
                          touched.address && errors.address
                            ? 'border border-red-500/50 focus:ring-red-500/50'
                            : 'border border-slate-800 focus:ring-cyan-500/50'
                        }`}
                        disabled={isLoading}
                      />
                    </div>
                    <AnimatePresence>
                      {touched.address && errors.address && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-[10px] text-red-400 mt-1 flex items-center gap-1 font-mono font-medium"
                        >
                          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                          {errors.address}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Dropdown service switcher */}
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 block mb-1.5">
                      Service Requested
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['House Wash', 'Driveway', 'Roof'].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setServiceType(item)}
                          className={`py-2 px-1 rounded-xl text-center font-semibold text-xs transition-colors border select-none cursor-pointer ${
                            serviceType === item
                              ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-400'
                              : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-400'
                          }`}
                          disabled={isLoading}
                        >
                          {item === 'Roof' ? 'Roof Wash' : item}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic customized Calendar Date Picker tool */}
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 flex items-center gap-1 mb-1.5">
                      <CalendarIcon className="w-3 h-3 text-cyan-400" />
                      <span>Select Appointment Date</span>
                    </label>
                    <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto pr-1">
                      {availableDays.map((date) => {
                        const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                        const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                        return (
                          <button
                            key={date.toISOString()}
                            type="button"
                            onClick={() => setSelectedDate(date)}
                            className={`py-2 rounded-xl text-center select-none cursor-pointer border flex flex-col items-center justify-center transition-all ${
                              isSelected
                                ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-900/30'
                                : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-300'
                            }`}
                            disabled={isLoading}
                          >
                            <span className="text-[9px] opacity-70 font-mono tracking-wider uppercase">
                              {format(date, 'EEE')}
                            </span>
                            <span className="text-sm font-bold mt-0.5">
                              {format(date, 'd')}
                            </span>
                            <span className="text-[8px] font-mono uppercase mt-0.5 opacity-60">
                              {isToday ? 'Today' : format(date, 'MMM')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dynamic hour selection Time Picker */}
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 flex items-center gap-1 mb-1.5">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      <span>Select Hour Desk</span>
                    </label>
                    <div className="grid grid-cols-5 gap-1.5 max-h-32 overflow-y-auto pr-1">
                      {timeBuckets.map((time) => {
                        const [hourStr] = time.split(':');
                        const h = parseInt(hourStr);
                        const ampm = h >= 12 ? 'PM' : 'AM';
                        const dispHour = h > 12 ? h - 12 : h;
                        const isSelected = selectedTime === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() => setSelectedTime(time)}
                            className={`py-1.5 rounded-lg text-center font-mono select-none cursor-pointer border flex flex-col items-center justify-center transition-all ${
                              isSelected
                                ? 'bg-cyan-950/60 text-cyan-400 border-cyan-500/50'
                                : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-400'
                            }`}
                            disabled={isLoading}
                          >
                            <span className="text-xs font-bold">{dispHour}:00</span>
                            <span className="text-[8px] opacity-70">{ampm}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Combined validating errors and alerts inside desk */}
                  <AnimatePresence>
                    {errors.requestedDateTime && touched.requestedDateTime && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-3 bg-red-950/20 border border-red-500/10 rounded-xl text-xs text-red-300 flex items-start gap-2"
                      >
                        <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                        <span>{errors.requestedDateTime}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Interactive booking button dispatch */}
                  <button
                    type="submit"
                    className="w-full py-4.5 rounded-xl text-center bg-cyan-500 text-white font-bold text-xs select-none cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 border border-cyan-400/20 transition-all shadow-lg shadow-cyan-950/50 disabled:bg-slate-800 disabled:border-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed group"
                    disabled={isLoading || Object.keys(errors).length > 0}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-500" />
                        <span>AI Is Interfacing...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        <span>Handoff to AI Receptionist</span>
                      </>
                    )
                    }
                  </button>
                </form>
              </motion.div>
            )
          )}

          {/* ==========================================
              TAB 2: PRICE ESTIMATOR
              ========================================== */}
          {activeTab === 'estimator' && (
            <motion.div
              key="estimator-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-5 space-y-5 flex-grow flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Intro */}
                <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 flex gap-2 text-xs">
                  <Sliders className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                  <p className="text-slate-300 leading-relaxed font-medium">
                    Adjust square footage, toggle add-ons, and estimate your rate. When ready, click to apply it to your booking form.
                  </p>
                </div>

                {/* Service Swapper */}
                <div>
                  <label className="text-[10px] uppercase tracking-wider font-mono text-slate-400 block mb-1.5">
                    Select Target Area
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['House Wash', 'Driveway', 'Roof'].map((srv) => (
                      <button
                        key={srv}
                        type="button"
                        onClick={() => setEstService(srv as any)}
                        className={`py-2 rounded-xl text-center font-bold text-xs select-none cursor-pointer border transition-colors ${
                          estService === srv
                            ? 'bg-cyan-500 text-white border-cyan-400'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {srv}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sq Ft Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400">
                      Estimated Area Sizing
                    </span>
                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {estSqFt} sq. ft.
                    </span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="5000"
                    step="100"
                    value={estSqFt}
                    onChange={(e) => setEstSqFt(parseInt(e.target.value))}
                    className="w-full accent-cyan-400 bg-slate-950 rounded-lg cursor-pointer h-2"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                    <span>500 sq ft</span>
                    <span>2,500 sq ft</span>
                    <span>5,000 sq ft</span>
                  </div>
                </div>

                {/* Optional Addons Checklist */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400 block">
                    Optional Service Add-ons
                  </span>
                  <div className="space-y-1.5">
                    {currentAddons.map((addon) => {
                      const isChecked = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => {
                            if (isChecked) {
                              setSelectedAddons(prev => prev.filter(x => x !== addon.id));
                            } else {
                              setSelectedAddons(prev => [...prev, addon.id]);
                            }
                          }}
                          className={`w-full p-2.5 rounded-xl text-left border text-xs flex justify-between items-center transition-all select-none cursor-pointer ${
                            isChecked
                              ? 'bg-cyan-950/30 border-cyan-500/40 text-cyan-300'
                              : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700/80'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                              isChecked ? 'bg-cyan-400 border-cyan-400 text-slate-950' : 'border-slate-700'
                            }`}>
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="font-semibold">{addon.label}</span>
                          </div>
                          <span className="font-mono text-cyan-400 font-bold">+${addon.price}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Estimate Receipt summary */}
              <div className="space-y-4 pt-4 border-t border-slate-800/80">
                <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-[10px] uppercase tracking-wider font-mono text-slate-500">
                      Total Calculated Cost
                    </p>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-mono font-bold text-slate-400">
                        (${rates[estService]}/sq ft | ${minimums[estService]} min)
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-0.5 text-2xl font-black text-emerald-400 font-sans tracking-tight">
                    <DollarSign className="w-5 h-5 flex-shrink-0" />
                    <span>{totalEstimatedPrice}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyEstimate}
                  className="w-full py-3.5 bg-emerald-500 text-white rounded-xl font-bold text-xs select-none cursor-pointer uppercase tracking-wider hover:bg-emerald-600 transition-colors border border-emerald-400/20 shadow-lg flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Apply Estimate to Booking Form</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* ==========================================
              TAB 3: FAQ LIST
              ========================================== */}
          {activeTab === 'faq' && (
            <motion.div
              key="faq-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-5 space-y-3 flex-grow"
            >
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-semibold text-slate-300">
                  Got Questions? Toggle Answers Below
                </span>
              </div>

              <div className="space-y-2.5">
                {faqs.map((faq, idx) => {
                  const isOpen = !!faqOpenState[idx];
                  return (
                    <div 
                      key={idx}
                      className="border border-slate-800 bg-slate-950/40 rounded-xl overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => toggleFaq(idx)}
                        className="w-full p-3 flex justify-between items-start gap-3 text-left font-bold text-xs text-white selection:bg-transparent cursor-pointer hover:bg-slate-800/30 select-none"
                      >
                        <span className="leading-snug">{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                        )}
                      </button>
                      
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                          >
                            <div className="px-3 pb-3 pt-0 text-xs text-slate-400 font-medium leading-relaxed border-t border-slate-900/40 mt-1">
                              {faq.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
