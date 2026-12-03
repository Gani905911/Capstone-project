import React, { useState, useEffect } from 'react';
import { ONE_HOUR_SLOTS, getTodayDate, isTodayBooking } from '../data/bookingSlots';
import { useNavigate } from 'react-router-dom';
import { 
    Calendar, 
    Clock, 
    Users, 
    Utensils, 
    CheckCircle2, 
    Sparkles, 
    Phone, 
    User, 
    X, 
    Trash2, 
    BookmarkCheck,
    Lock
} from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, query, where, deleteDoc, doc } from 'firebase/firestore';
import './HomeBooking.css';

const TABLES = [
    { id: '01', name: 'Table 1', seats: '2 Seats' },
    { id: '02', name: 'Table 2', seats: '4 Seats' },
    { id: '03', name: 'Table 3', seats: '4 Seats' },
    { id: '04', name: 'Table 4', seats: '6 Seats' },
    { id: '05', name: 'Table 5', seats: '2 Seats' },
    { id: '06', name: 'Table 6', seats: '4 Seats' },
    { id: '07', name: 'Table 7', seats: '6 Seats' },
    { id: '08', name: 'Table 8', seats: '4 Seats' },
    { id: '09', name: 'Table 9', seats: '2 Seats' },
    { id: '10', name: 'Table 10', seats: '8 Seats' },
];

const GUEST_OPTIONS = [
    { count: 1, label: '1 Guest', sub: 'Solo', colorClass: 'guest-blue', icon: '👤' },
    { count: 2, label: '2 Guests', sub: 'Couple', colorClass: 'guest-rose', icon: '💑' },
    { count: 3, label: '3 Guests', sub: 'Trio', colorClass: 'guest-amber', icon: '👥' },
    { count: 4, label: '4 Guests', sub: 'Family', colorClass: 'guest-emerald', icon: '👨‍👩‍👦' },
    { count: 5, label: '5 Guests', sub: 'Group', colorClass: 'guest-teal', icon: '👨‍👩‍👧‍👦' },
    { count: 6, label: '6 Guests', sub: 'Party', colorClass: 'guest-indigo', icon: '🎉' },
    { count: '7+', label: '7+ VIP', sub: 'Banquet', colorClass: 'guest-purple', icon: '👑' }
];

const HomeBooking = () => {
    const navigate = useNavigate();
    const userSession = JSON.parse(localStorage.getItem('user')) || { name: 'Guest', email: 'guest@example.com' };

    // Strictly Today only!
    const todayDate = getTodayDate();
    const [selectedDate] = useState(todayDate);
    const [selectedGuests, setSelectedGuests] = useState(2);
    const [selectedSlot, setSelectedSlot] = useState(
        ONE_HOUR_SLOTS.find(s => s.startTime === '07:00 PM') || ONE_HOUR_SLOTS[3] || ONE_HOUR_SLOTS[0]
    );
    const [selectedTable, setSelectedTable] = useState('');
    const [slotSession, setSlotSession] = useState('All');

    // Filter slots based on Lunch/Dinner session
    const filteredSlots = ONE_HOUR_SLOTS.filter(slot => {
        if (slotSession === '☀️ Lunch') return slot.period.toLowerCase().includes('lunch');
        if (slotSession === '🌙 Dinner') return !slot.period.toLowerCase().includes('lunch');
        return true;
    });

    // Contact info
    const [name, setName] = useState(userSession.name || '');
    const [phone, setPhone] = useState(userSession.phone || '9876543210');

    // State
    const [myBookings, setMyBookings] = useState([]);
    const [showMyBookings, setShowMyBookings] = useState(false);
    const [confirmedBooking, setConfirmedBooking] = useState(null);
    const [loading, setLoading] = useState(false);

    // Save to localStorage for cart/payment compatibility (Strictly Today)
    useEffect(() => {
        localStorage.setItem('homeRoute', '/homebooking');
        localStorage.setItem('appMode', 'homebooking');
        const bookingData = {
            date: todayDate.fullDate,
            dateFormatted: todayDate.formatted,
            slot: selectedSlot.label,
            slotShort: selectedSlot.shortLabel,
            table: selectedTable,
            guests: `${selectedGuests} Guests`,
            guestName: name,
            guestPhone: phone,
            bookingType: 'Home Advance Booking (Today Only)'
        };
        localStorage.setItem('homeBookingDetails', JSON.stringify(bookingData));
        if (selectedTable) {
            localStorage.setItem('tableNumber', selectedTable);
        } else {
            localStorage.removeItem('tableNumber');
        }
        localStorage.setItem('bookingSlot', selectedSlot.label);
        localStorage.setItem('bookingDate', todayDate.fullDate);
    }, [selectedSlot, selectedTable, selectedGuests, name, phone, todayDate]);

    // Fetch user bookings
    const fetchBookings = async () => {
        const email = userSession.email || 'guest@example.com';
        const localKey = `tableBookings_${email}`;
        const local = JSON.parse(localStorage.getItem(localKey) || '[]');

        try {
            const q = query(collection(db, "tableBookings"), where("userEmail", "==", email));
            const snapshot = await getDocs(q);
            const firestoreList = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

            const combined = [...firestoreList, ...local];
            const uniqueMap = {};
            const unique = [];
            for (const b of combined) {
                const key = b.id || b.bookingId;
                if (key && !uniqueMap[key]) {
                    uniqueMap[key] = true;
                    unique.push(b);
                }
            }
            unique.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
            setMyBookings(unique);
        } catch {
            setMyBookings(local);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, [userSession.email]);

    // Handle Confirm Booking with strict Today verification
    const handleConfirmBooking = async () => {
        // Strict Today validation
        if (!isTodayBooking(selectedDate.fullDate)) {
            alert("⚠️ Table reservations are accepted ONLY for Today. Orders for other dates cannot be placed.");
            return;
        }

        if (!selectedTable) {
            alert("Please select a table.");
            return;
        }
        if (!name.trim()) {
            alert("Please enter your name for the table reservation.");
            return;
        }
        if (!phone.trim()) {
            alert("Please enter your phone number.");
            return;
        }

        setLoading(true);
        const bookingId = 'TB-' + Math.floor(1000 + Math.random() * 9000);
        const email = userSession.email || 'guest@example.com';
        const booking = {
            bookingId,
            userEmail: email,
            userName: name,
            userPhone: phone,
            tableNumber: selectedTable,
            date: selectedDate.fullDate,
            dateFormatted: selectedDate.formatted,
            slot: selectedSlot.label,
            guests: selectedGuests,
            status: 'Confirmed',
            createdAtMs: Date.now()
        };

        // Save local
        const localKey = `tableBookings_${email}`;
        const local = JSON.parse(localStorage.getItem(localKey) || '[]');
        local.unshift(booking);
        localStorage.setItem(localKey, JSON.stringify(local));

        // Save firestore
        try {
            const docRef = await addDoc(collection(db, "tableBookings"), booking);
            booking.id = docRef.id;
        } catch {
            booking.id = bookingId;
        }

        setLoading(false);
        setConfirmedBooking(booking);
        fetchBookings();
    };

    // Cancel Booking
    const handleCancelBooking = async (b) => {
        if (!window.confirm(`Cancel Table ${b.tableNumber} booking for ${b.dateFormatted}?`)) return;

        const email = userSession.email || 'guest@example.com';
        const localKey = `tableBookings_${email}`;
        const local = JSON.parse(localStorage.getItem(localKey) || '[]');
        const updated = local.filter(item => (item.id || item.bookingId) !== (b.id || b.bookingId));
        localStorage.setItem(localKey, JSON.stringify(updated));

        try {
            if (b.id) await deleteDoc(doc(db, "tableBookings", b.id));
        } catch (err) {
            console.warn("Delete error:", err);
        }

        fetchBookings();
    };

    return (
        <div className="simple-booking-page animate-fade-in">

            {/* Header */}
            <div className="simple-header">
                <div>
                    <div className="simple-tag">
                        <Sparkles size={13} />
                        <span>Today's Table Booking</span>
                    </div>
                    <h1 className="simple-title">Book a Table</h1>
                    <p className="simple-desc">Instant table reservations accepted exclusively for Today</p>
                </div>

                {myBookings.length > 0 && (
                    <button 
                        className={`my-bookings-btn ${showMyBookings ? 'active' : ''}`}
                        onClick={() => setShowMyBookings(!showMyBookings)}
                    >
                        <BookmarkCheck size={16} />
                        <span>{showMyBookings ? 'Book Table' : `My Bookings (${myBookings.length})`}</span>
                    </button>
                )}
            </div>

            {/* View My Bookings Screen */}
            {showMyBookings ? (
                <div className="my-bookings-section animate-fade-in">
                    <h2 className="section-title">Your Table Bookings</h2>
                    {myBookings.length === 0 ? (
                        <div className="empty-card">
                            <Utensils size={32} color="#94A3B8" />
                            <p>No active bookings yet.</p>
                            <button className="simple-primary-btn" onClick={() => setShowMyBookings(false)}>
                                Book a Table for Today
                            </button>
                        </div>
                    ) : (
                        <div className="bookings-list">
                            {myBookings.map((b, idx) => (
                                <div key={idx} className="simple-booking-card">
                                    <div className="card-top">
                                        <span className="booking-pass-id">#{b.bookingId || 'TB-102'}</span>
                                        <span className="status-pill">Confirmed</span>
                                    </div>
                                    <div className="card-body">
                                        <div className="table-box">
                                            <span className="table-lbl">TABLE</span>
                                            <span className="table-num">{b.tableNumber}</span>
                                        </div>
                                        <div className="details-box">
                                            <p className="detail-row"><strong>📅 Date:</strong> {b.dateFormatted || b.date}</p>
                                            <p className="detail-row"><strong>⏰ Time:</strong> {b.slot}</p>
                                            <p className="detail-row"><strong>👥 Guests:</strong> {b.guests} Guests</p>
                                        </div>
                                    </div>
                                    <div className="card-bottom">
                                        <button className="cancel-btn" onClick={() => handleCancelBooking(b)}>
                                            <Trash2 size={14} /> Cancel Booking
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                /* Main Simple Booking Form */
                <div className="simple-form-card">

                    {/* Step 1: Strictly Today Date Card */}
                    <div className="form-group">
                        <label className="group-label">
                            <span className="step-num">1</span>
                            <span>Booking Date (Today Only)</span>
                        </label>
                        <div className="today-only-card">
                            <div className="today-left-info">
                                <div className="today-calendar-icon">
                                    <Calendar size={20} color="#1E40AF" />
                                </div>
                                <div className="today-date-text">
                                    <span className="today-title">Today, {todayDate.dayNum} {todayDate.monthName} ({todayDate.dayName})</span>
                                    <span className="today-sub">⚡ Same-day dining reservations only</span>
                                </div>
                            </div>
                            <div className="today-locked-badge">
                                <Lock size={12} />
                                <span>Today Only</span>
                            </div>
                        </div>
                    </div>

                    {/* Step 2: Number of Guests with Distinct Professional Colors */}
                    <div className="form-group">
                        <label className="group-label">
                            <span className="step-num">2</span>
                            <span>Number of Guests</span>
                        </label>
                        <div className="guest-pills-row">
                            {GUEST_OPTIONS.map(opt => {
                                const isActive = selectedGuests === opt.count;
                                return (
                                    <button
                                        key={opt.count}
                                        type="button"
                                        className={`guest-card-pro ${opt.colorClass} ${isActive ? 'active' : ''}`}
                                        onClick={() => setSelectedGuests(opt.count)}
                                    >
                                        <span className="guest-card-icon">{opt.icon}</span>
                                        <span className="guest-card-num">{opt.count}</span>
                                        <span className="guest-card-tag">{opt.sub}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Step 3: Professional 1-Hour Time Slot Selection */}
                    {/* Step 3: Professional 1-Hour Time Slot Selection */}
                    <div className="form-group slot-group-wrapper">
                        <div className="slot-section-header">
                            <label className="group-label">
                                <span className="step-num">3</span>
                                <span>Select 1-Hour Time Slot (Today)</span>
                            </label>
                            <div className="slot-session-pills">
                                {[
                                    { id: 'All', label: 'All Slots', count: 8 },
                                    { id: '☀️ Lunch', label: '☀️ Lunch', count: 3 },
                                    { id: '🌙 Dinner', label: '🌙 Dinner', count: 5 }
                                ].map(session => (
                                    <button
                                        key={session.id}
                                        type="button"
                                        className={`session-filter-pill ${slotSession === session.id ? 'active' : ''}`}
                                        onClick={() => setSlotSession(session.id)}
                                    >
                                        <span>{session.label}</span>
                                        <span className="session-count-badge">{session.count}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="slots-compact-grid">
                            {filteredSlots.map(slot => {
                                const isSelected = selectedSlot.id === slot.id;
                                return (
                                    <button
                                        key={slot.id}
                                        type="button"
                                        className={`slot-pill-compact ${slot.colorClass || 'slot-orange'} ${isSelected ? 'active' : ''}`}
                                        onClick={() => setSelectedSlot(slot)}
                                    >
                                        <div className="slot-compact-top">
                                            <span className="slot-compact-icon-chip">{slot.icon || '⏰'}</span>
                                            <div className="slot-time-col">
                                                <span className="slot-compact-time">{slot.startTime}</span>
                                                <span className="slot-time-end">to {slot.endTime}</span>
                                            </div>
                                            {isSelected ? (
                                                <span className="slot-check-badge">
                                                    <CheckCircle2 size={13} />
                                                </span>
                                            ) : slot.popular ? (
                                                <span className="slot-pop-dot" title="Popular Slot">🔥</span>
                                            ) : null}
                                        </div>
                                        <div className="slot-compact-meta">
                                            <span className="slot-period-micro">{slot.period}</span>
                                            <span className="slot-duration-micro">1-Hr Slot</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Active Slot Status Pill */}
                        <div className={`selected-slot-preview-bar ${selectedSlot.colorClass || 'slot-blue'}`}>
                            <div className="preview-left">
                                <span className="preview-indicator-dot"></span>
                                <span className="preview-text">
                                    <strong>{selectedSlot.startTime} – {selectedSlot.endTime}</strong> ({selectedSlot.period})
                                </span>
                            </div>
                            <span className="preview-badge">1-Hour Table Hold</span>
                        </div>
                    </div>

                    {/* Step 4: Table Number */}
                    <div className="form-group">
                        <label className="group-label">
                            <span className="step-num">4</span>
                            <span>Choose Table</span>
                        </label>
                        <div className="tables-grid">
                            {TABLES.map(tbl => (
                                <button
                                    key={tbl.id}
                                    type="button"
                                    className={`table-btn ${selectedTable === tbl.id ? 'active' : ''}`}
                                    onClick={() => setSelectedTable(tbl.id)}
                                >
                                    <span className="t-name">{tbl.name}</span>
                                    <span className="t-seats">{tbl.seats}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Step 5: Professional Colorful Contact Details */}
                    <div className="form-group contact-section-pro">
                        <div className="contact-header-wrap">
                            <label className="group-label">
                                <span className="step-num">5</span>
                                <span>Your Contact Details</span>
                            </label>
                            <span className="contact-sub-badge">⚡ Instant SMS Confirmation</span>
                        </div>

                        <div className="inputs-row-pro">
                            {/* Full Name Input Card */}
                            <div className="input-card-pro name-field">
                                <div className="input-card-icon user-icon-bg">
                                    <User size={18} />
                                </div>
                                <div className="input-card-body">
                                    <label className="input-micro-label">Primary Guest Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. John Doe"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Phone Number Input Card */}
                            <div className="input-card-pro phone-field">
                                <div className="input-card-icon phone-icon-bg">
                                    <Phone size={18} />
                                </div>
                                <div className="input-card-body">
                                    <label className="input-micro-label">Mobile Number (for SMS & OTP)</label>
                                    <div className="phone-input-inline">
                                        <span className="country-code-pill">+91</span>
                                        <input
                                            type="tel"
                                            placeholder="98765 43210"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            maxLength="12"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="contact-guarantee-note">
                            <Lock size={12} color="#059669" />
                            <span>Your details are secure. Zero booking charges for same-day table reservation.</span>
                        </div>
                    </div>

                    {/* Summary & Submit Button */}
                    <div className="action-footer">
                        <div className="booking-summary-strip">
                            <div className="summary-chip-item">
                                <span className="sum-lbl">TABLE</span>
                                <span className="sum-val">#{selectedTable}</span>
                            </div>
                            <div className="summary-chip-divider"></div>
                            <div className="summary-chip-item">
                                <span className="sum-lbl">GUESTS</span>
                                <span className="sum-val">{selectedGuests} Persons</span>
                            </div>
                            <div className="summary-chip-divider"></div>
                            <div className="summary-chip-item">
                                <span className="sum-lbl">TODAY'S SLOT</span>
                                <span className="sum-val">{selectedSlot.startTime} (1 Hr)</span>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="simple-primary-btn"
                            onClick={handleConfirmBooking}
                            disabled={loading}
                        >
                            <CheckCircle2 size={19} />
                            <span>{loading ? 'Securing Table...' : `Confirm Table ${selectedTable} Reservation for Today`}</span>
                        </button>
                    </div>

                </div>
            )}

            {/* Booking Confirmed Popup */}
            {confirmedBooking && (
                <div className="simple-modal-backdrop" onClick={() => setConfirmedBooking(null)}>
                    <div className="simple-modal-card animate-fade-in" onClick={(e) => e.stopPropagation()}>
                        <button className="close-modal-btn" onClick={() => setConfirmedBooking(null)}>
                            <X size={20} />
                        </button>

                        <div className="modal-icon-wrap">
                            <CheckCircle2 size={44} color="#10B981" />
                        </div>

                        <h2 className="modal-title">Table Reserved for Today!</h2>
                        <p className="modal-sub">We've saved your table at Friends Restaurant</p>

                        <div className="modal-details-box">
                            <div className="modal-table-badge">
                                <span>TABLE</span>
                                <strong>{confirmedBooking.tableNumber}</strong>
                            </div>
                            <div className="modal-info-list">
                                <p><strong>📅 Date:</strong> {confirmedBooking.dateFormatted} (Today)</p>
                                <p><strong>⏰ Slot:</strong> {confirmedBooking.slot}</p>
                                <p><strong>👥 Party:</strong> {confirmedBooking.guests} Guests</p>
                                <p><strong>🔖 Pass ID:</strong> #{confirmedBooking.bookingId}</p>
                            </div>
                        </div>

                        <div className="modal-buttons">
                            <button
                                className="modal-preorder-btn"
                                onClick={() => {
                                    setConfirmedBooking(null);
                                    navigate('/menu');
                                }}
                            >
                                <Utensils size={16} /> Pre-Order Food (Optional)
                            </button>
                            <button
                                className="modal-done-btn"
                                onClick={() => {
                                    setConfirmedBooking(null);
                                    setShowMyBookings(true);
                                }}
                            >
                                View My Bookings
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ height: 30 }} />
        </div>
    );
};

export default HomeBooking;
