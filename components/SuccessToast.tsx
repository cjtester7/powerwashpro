/**
 * @file SuccessToast.tsx
 * @version 4.0
 * @description Refined bouncy spring entry animations, hover-pauseable auto-dismiss countdown bar, geocoded map preview container, direct iCalendar (ICS) attachments, and local/native sharing handlers.
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, 
  X, 
  Calendar, 
  MapPin, 
  User, 
  Sparkles, 
  Droplets, 
  Info,
  CalendarPlus,
  Share2,
  Map as MapIcon,
  CheckCircle,
  Copy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { downloadIcsCalendar } from '../utils/calendar';
import { MapPreview } from './MapPreview';

interface SuccessToastProps {
  bookingDetails: {
    fullName: string;
    address: string;
    serviceType: string;
    requestedDateTime: string;
    displayDate?: string;
  } | null;
  onClose: () => void;
}

export const SuccessToast: React.FC<SuccessToastProps> = ({ bookingDetails, onClose }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(100); // Percentage left
  const [showMap, setShowMap] = useState(false);
  const [copied, setCopied] = useState(false);

  // Auto-dismiss countdown logic (pauses when hovered)
  useEffect(() => {
    if (!bookingDetails) return;

    // Reset countdown states
    setTimeLeft(100);
    setCopied(false);

    if (isHovered) return;

    const totalDurationMs = 12000; // 12 seconds
    const tickIntervalMs = 120;
    const tickStep = (tickIntervalMs / totalDurationMs) * 100;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= tickStep) {
          clearInterval(interval);
          onClose();
          return 0;
        }
        return prev - tickStep;
      });
    }, tickIntervalMs);

    return () => clearInterval(interval);
  }, [bookingDetails, isHovered, onClose]);

  // Burst canvas-confetti celebrations upon success
  useEffect(() => {
    if (bookingDetails) {
      // Primary center burst
      confetti({
        particleCount: 160,
        spread: 90,
        origin: { y: 0.65 },
        colors: ['#06b6d4', '#10b981', '#3b82f6', '#f59e0b', '#fff']
      });

      // Side fireworks canon
      const duration = 2.8 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 55,
          spread: 60,
          origin: { x: 0, y: 0.8 },
          colors: ['#3b82f6', '#06b6d4', '#10b981']
        });
        confetti({
          particleCount: 5,
          angle: 125,
          spread: 60,
          origin: { x: 1, y: 0.8 },
          colors: ['#3b82f6', '#06b6d4', '#10b981']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      
      const firetimer = setTimeout(() => {
        requestAnimationFrame(frame);
      }, 400);

      return () => clearTimeout(firetimer);
    }
  }, [bookingDetails]);

  if (!bookingDetails) return null;

  // Share booking details handler (Web Share vs. Clipboard Fallback)
  const handleShareAppointment = async () => {
    const shareText = `💦 PowerWash Pro Appointment Scheduled Successfully!
👤 Name: ${bookingDetails.fullName}
🧹 Service: ${bookingDetails.serviceType}
📅 Date/Time: ${bookingDetails.displayDate || bookingDetails.requestedDateTime}
📍 Address: ${bookingDetails.address}
🤖 Scheduled via PowerWash Pro AI Recptionist`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'PowerWash Pro Scheduled Session',
          text: shareText,
          url: window.location.origin
        });
      } catch (err) {
        console.log('User cancelled or Web Share blocked. Falling back to clipboard copy.');
        copyToClipboard(shareText);
      }
    } else {
      copyToClipboard(shareText);
    }
  };

  const copyToClipboard = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Clipboard copy failed:', err);
    }
  };

  const handleCalendarDownload = () => {
    downloadIcsCalendar(bookingDetails);
  };

  return (
    <AnimatePresence>
      <div className="fixed top-4 right-4 md:right-6 md:top-6 z-50 w-full max-w-sm md:max-w-md px-4 perspective-1000">
        <motion.div
          initial={{ opacity: 0, y: -70, scale: 0.85, rotateX: -15 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
          exit={{ opacity: 0, y: -30, scale: 0.9, rotateX: 10, filter: 'blur(4px)' }}
          transition={{ type: 'spring', damping: 20, stiffness: 140 }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="bg-slate-900 border-2 border-emerald-500/50 rounded-2xl shadow-2xl overflow-hidden text-slate-100 relative shadow-emerald-950/40 backdrop-blur-md flex flex-col pointer-events-auto"
        >
          {/* Glowing Top Ambient Ray */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500" />
          
          {/* Subtle Background Radial Accent */}
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Dismiss Top Corner Closer */}
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer text-slate-400 select-none z-20 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Toast Scrolling Container */}
          <div className="p-5 space-y-4 max-h-[85vh] overflow-y-auto scrollbar-thin">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-950/40">
                <Check className="w-5 h-5 stroke-[3.0]" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
                  Booking Confirmed
                </span>
                <h3 className="text-sm font-bold text-white flex items-center gap-1">
                  <span>Appointment Success</span>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 animate-pulse" />
                </h3>
              </div>
            </div>

            {/* Quick action buttons row */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={handleCalendarDownload}
                className="py-1.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-1 cursor-pointer select-none focus:outline-none"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-cyan-400" />
                <span>Add ICS</span>
              </button>

              <button
                onClick={handleShareAppointment}
                className="py-1.5 px-2 bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-550/30 rounded-lg text-[10px] font-bold text-slate-300 hover:text-emerald-300 transition-colors flex items-center justify-center gap-1 cursor-pointer select-none focus:outline-none relative"
              >
                {copied ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Share</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowMap(!showMap)}
                className={`py-1.5 px-2 border rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none focus:outline-none ${
                  showMap 
                    ? 'bg-slate-800 border-cyan-500/30 text-cyan-400 h-full' 
                    : 'bg-slate-950 border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span>{showMap ? 'Hide Map' : 'Show Map'}</span>
              </button>
            </div>

            {/* Micro Map Preview Collapsible Area */}
            <AnimatePresence>
              {showMap && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <MapPreview address={bookingDetails.address} serviceType={bookingDetails.serviceType} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Booking Content Details Card */}
            <div className="bg-slate-950 border border-slate-800/85 rounded-xl p-3.5 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-slate-500 mt-0.5" />
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-mono">Client name</p>
                  <p className="font-bold text-slate-200">{bookingDetails.fullName}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Droplets className="w-4 h-4 text-cyan-400 mt-0.5" />
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-mono">Job Service</p>
                  <p className="font-bold text-slate-200">{bookingDetails.serviceType}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-emerald-400 mt-0.5" />
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-mono">Date & Time</p>
                  <p className="font-bold text-slate-200">
                    {bookingDetails.displayDate || bookingDetails.requestedDateTime}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-rose-500 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] text-slate-500 uppercase font-mono">Physical Address</p>
                  <p className="font-bold text-slate-200 truncate">{bookingDetails.address}</p>
                </div>
              </div>
            </div>

            {/* Info Badge */}
            <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-slate-800/35 p-2.5 rounded-lg border border-slate-800/60 leading-normal">
              <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>We will text you 30 mins before arrival on schedule day!</span>
            </div>
          </div>

          {/* Glowing Animated Progress Bar */}
          <div className="h-1 w-full bg-slate-950/60 relative">
            <motion.div
              style={{ width: `${timeLeft}%` }}
              className="h-full bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 transition-all duration-100 ease-linear"
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
