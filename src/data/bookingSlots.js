export const ONE_HOUR_SLOTS = [
    { id: 'slot-12', label: '12:00 PM - 01:00 PM', startTime: '12:00 PM', endTime: '01:00 PM', shortLabel: '12 PM - 1 PM', period: 'Lunch', colorClass: 'slot-amber', icon: '☀️' },
    { id: 'slot-13', label: '01:00 PM - 02:00 PM', startTime: '01:00 PM', endTime: '02:00 PM', shortLabel: '1 PM - 2 PM', period: 'Lunch', colorClass: 'slot-orange', icon: '🍲' },
    { id: 'slot-14', label: '02:00 PM - 03:00 PM', startTime: '02:00 PM', endTime: '03:00 PM', shortLabel: '2 PM - 3 PM', period: 'Late Lunch', colorClass: 'slot-emerald', icon: '🌿' },
    { id: 'slot-18', label: '06:00 PM - 07:00 PM', startTime: '06:00 PM', endTime: '07:00 PM', shortLabel: '6 PM - 7 PM', period: 'Sunset Dinner', popular: true, colorClass: 'slot-rose', icon: '🌅' },
    { id: 'slot-19', label: '07:00 PM - 08:00 PM', startTime: '07:00 PM', endTime: '08:00 PM', shortLabel: '7 PM - 8 PM', period: 'Prime Dinner', popular: true, colorClass: 'slot-blue', icon: '👑' },
    { id: 'slot-20', label: '08:00 PM - 09:00 PM', startTime: '08:00 PM', endTime: '09:00 PM', shortLabel: '8 PM - 9 PM', period: 'Prime Dinner', popular: true, colorClass: 'slot-indigo', icon: '🍷' },
    { id: 'slot-21', label: '09:00 PM - 10:00 PM', startTime: '09:00 PM', endTime: '10:00 PM', shortLabel: '9 PM - 10 PM', period: 'Dinner', colorClass: 'slot-teal', icon: '🌙' },
    { id: 'slot-22', label: '10:00 PM - 11:00 PM', startTime: '10:00 PM', endTime: '11:00 PM', shortLabel: '10 PM - 11 PM', period: 'Late Night', colorClass: 'slot-purple', icon: '✨' }
];

export const getTodayDate = () => {
    const today = new Date();
    const dayName = today.toLocaleDateString('en-US', { weekday: 'short' });
    const monthName = today.toLocaleDateString('en-US', { month: 'short' });
    const dayNum = String(today.getDate()).padStart(2, '0');
    const year = today.getFullYear();
    
    const formatted = `Today, ${dayNum} ${monthName}`;
    const fullDate = `${dayName}, ${dayNum} ${monthName} ${year}`;
    
    return {
        id: 'date-today',
        label: 'Today',
        dayNum,
        monthName,
        dayName,
        formatted,
        fullDate,
        isToday: true
    };
};

// Strictly Today only for table reservations
export const getAvailableDates = () => {
    return [getTodayDate()];
};

export const isTodayBooking = (dateToCheck) => {
    const today = getTodayDate();
    if (!dateToCheck) return false;
    return dateToCheck === today.fullDate || dateToCheck.includes(today.formatted) || dateToCheck.startsWith('Today');
};

export const getDefaultBooking = () => {
    const todayObj = getTodayDate();
    const defaultSlot = ONE_HOUR_SLOTS.find(s => s.startTime === '07:00 PM') || ONE_HOUR_SLOTS[4] || ONE_HOUR_SLOTS[0];
    
    return {
        date: todayObj.fullDate,
        dateFormatted: todayObj.formatted,
        slot: defaultSlot.label,
        slotShort: defaultSlot.shortLabel,
        table: localStorage.getItem('tableNumber') || '02',
        guests: '2 Guests',
        bookingType: 'Home Advance Booking'
    };
};
