/**
 * @file calendar.ts
 * @version 4.0
 * @description ICS iCalendar file generator and downloader utility for PowerWash Pro appointments.
 */

import { format, parseISO, addHours } from 'date-fns';

interface IcsEventData {
  fullName: string;
  address: string;
  serviceType: string;
  requestedDateTime: string;
}

/**
 * Creates and downloads a standard RFC 5545 iCalendar (.ics) file
 */
export const downloadIcsCalendar = (data: IcsEventData) => {
  try {
    const startDate = parseISO(data.requestedDateTime);
    // Default cleaning job duration: 2 hours
    const endDate = addHours(startDate, 2);

    const formatToIcsString = (date: Date): string => {
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const day = String(date.getUTCDate()).padStart(2, '0');
      const hours = String(date.getUTCHours()).padStart(2, '0');
      const minutes = String(date.getUTCMinutes()).padStart(2, '0');
      const seconds = String(date.getUTCSeconds()).padStart(2, '0');
      return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
    };

    const now = new Date();
    const stamp = formatToIcsString(now);
    const start = formatToIcsString(startDate);
    const end = formatToIcsString(endDate);
    const uid = `booking-${Date.now()}-${Math.floor(Math.random() * 10000)}@powerwash-pro.com`;

    // Escaping special characters in ICS
    const escapeText = (text: string) => {
      return text
        .replace(/\\/g, '\\\\')
        .replace(/,/g, '\\,')
        .replace(/;/g, '\\;')
        .replace(/\n/g, '\\n');
    };

    const escapedName = escapeText(data.fullName);
    const escapedService = escapeText(data.serviceType);
    const escapedAddress = escapeText(data.address);

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//PowerWash Pro AI//Direct Bookings//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:PowerWash Pro: ${escapedService}`,
      `DESCRIPTION:Your professional ${escapedService} appointment has been scheduled successfully.\\n\\nClient: ${escapedName}\\nAddress: ${escapedAddress}\\n\\nThank you for choosing PowerWash Pro AI Receptionist!`,
      `LOCATION:${escapedAddress}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Reminder: PowerWash Pro appointment soon!',
      'TRIGGER:-PT1H', // 1 hour reminder
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    // Download file in browser browser-safely
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Clean, readable file name
    const sanitizedName = data.fullName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const sanitizedDate = format(startDate, 'yyyy-MM-dd');
    
    link.href = url;
    link.setAttribute('download', `powerwash-booking-${sanitizedDate}-${sanitizedName}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to generate ICS file:', error);
  }
};
