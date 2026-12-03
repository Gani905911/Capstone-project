import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { getDefaultBooking, isTodayBooking, getTodayDate } from '../data/bookingSlots';
import { ArrowLeft, CheckCircle2, Smartphone, Lock, Calendar, Clock, Utensils, Sparkles, ShieldCheck, Tag, X } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import './Payment.css';

const upiMethods = [
    { id: 'phonepe', name: 'PhonePe', icon: '🟣', image: '/images/phonepe.png', subtext: 'Pay via PhonePe' },
    { id: 'gpay', name: 'Google Pay', icon: '🔵', image: '/images/gpay.png', subtext: 'Pay via GPay' },
    { id: 'paytm', name: 'Paytm', icon: '🔹', image: '/images/paytm.jpg', subtext: 'Pay via Paytm' },
    { id: 'bhim', name: 'BHIM UPI', icon: '🇮🇳', image: '/images/bhimupi.jpg', subtext: 'Pay via BHIM' },
    { id: 'airtel', name: 'Airtel UPI', icon: '🔴', image: '/images/airtel.jpg', subtext: 'Pay via Airtel' },
    { id: 'amazon', name: 'Amazon Pay', icon: '🟠', image: '/images/amazon-pay.jpg', subtext: 'Pay via Amazon' },
];

const Payment = () => {
    const navigate = useNavigate();
    const { totalAmount, clearCart, cart } = useCart();
    const [selectedMethod, setSelectedMethod] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [couponInput, setCouponInput] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState('');
    const [couponError, setCouponError] = useState('');

    const basePayable = Math.round(totalAmount * 1.10);
    const discountAmount = appliedCoupon === 'FESTDEC' ? Math.round(basePayable * 0.10) : 0;
    const finalPayable = Math.max(0, basePayable - discountAmount);

    const handleApplyCoupon = (codeOverride) => {
        const code = (codeOverride ?? couponInput).trim().toUpperCase();
        setCouponError('');

        if (!code) {
            setCouponError('Please enter a coupon code.');
            return;
        }
        if (code !== 'FESTDEC') {
            setAppliedCoupon('');
            setCouponError('Invalid coupon. Only FESTDEC is valid for 10% off.');
            return;
        }

        setCouponInput('FESTDEC');
        setAppliedCoupon('FESTDEC');
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon('');
        setCouponInput('');
        setCouponError('');
    };

    const bookingDetails = getDefaultBooking();
    const todayObj = getTodayDate();
    const tableNum = localStorage.getItem('tableNumber') || bookingDetails.table || '02';
    const storedDate = localStorage.getItem('bookingDate');
    const bookingDate = isTodayBooking(storedDate) ? storedDate : todayObj.fullDate;
    const bookingSlot = localStorage.getItem('bookingSlot') || bookingDetails.slot;

    const playSuccessSound = () => {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            const audioCtx = new AudioContextClass();
            
            // E5 note
            const osc1 = audioCtx.createOscillator();
            const gain1 = audioCtx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(659.25, audioCtx.currentTime); 
            gain1.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            osc1.start(audioCtx.currentTime);
            osc1.stop(audioCtx.currentTime + 0.3);
            
            // G5 note after 0.1s
            setTimeout(() => {
                const osc2 = audioCtx.createOscillator();
                const gain2 = audioCtx.createGain();
                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(783.99, audioCtx.currentTime); 
                gain2.gain.setValueAtTime(0.1, audioCtx.currentTime);
                gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
                osc2.connect(gain2);
                gain2.connect(audioCtx.destination);
                osc2.start(audioCtx.currentTime);
                osc2.stop(audioCtx.currentTime + 0.3);
            }, 100);

            // C6 note after 0.2s
            setTimeout(() => {
                const osc3 = audioCtx.createOscillator();
                const gain3 = audioCtx.createGain();
                osc3.type = 'sine';
                osc3.frequency.setValueAtTime(1046.50, audioCtx.currentTime); 
                gain3.gain.setValueAtTime(0.15, audioCtx.currentTime);
                gain3.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
                osc3.connect(gain3);
                gain3.connect(audioCtx.destination);
                osc3.start(audioCtx.currentTime);
                osc3.stop(audioCtx.currentTime + 0.4);
            }, 200);
        } catch (e) {
            console.warn("Audio Context failed to play", e);
        }
    };

    const handlePayment = async () => {
        if (!selectedMethod) return;

        setIsProcessing(true);
        try {
            const formattedItems = cart.map(item => ({
                name: item.name,
                qty: item.quantity,
                ...(item.spiceLevel ? { spiceLevel: item.spiceLevel } : {})
            }));
            const userSession = JSON.parse(localStorage.getItem('user')) || {};
            const userEmail = userSession.email || 'Guest';

            const currentTimeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const orderDoc = await addDoc(collection(db, "orders"), {
                table: tableNum,
                bookingDate: bookingDate,
                bookingSlot: bookingSlot,
                bookingType: 'Home Advance Booking',
                items: formattedItems,
                time: currentTimeString,
                status: 'Order Placed',
                priority: 'High',
                userEmail: userEmail,
                couponCode: appliedCoupon || null,
                discountAmount,
                totalPaid: finalPayable,
                createdAt: serverTimestamp()
            });

            localStorage.setItem('activeOrderId', orderDoc.id);
            localStorage.setItem('activeOrderStatus', 'Order Placed');

            const orderIdsKey = `placedOrderIds_${userEmail}`;
            const placedIds = JSON.parse(localStorage.getItem(orderIdsKey) || '[]');
            placedIds.push(orderDoc.id);
            localStorage.setItem(orderIdsKey, JSON.stringify(placedIds));

            setIsProcessing(false);
            setIsSuccess(true);
            playSuccessSound();

            setTimeout(() => {
                clearCart();
                navigate('/tracking');
            }, 2000);
        } catch (e) {
            const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
            let randomAlphanumeric = '';
            for (let i = 0; i < 5; i++) {
                randomAlphanumeric += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            if (!/[A-Z]/.test(randomAlphanumeric)) randomAlphanumeric = 'A' + randomAlphanumeric.slice(1);
            if (!/[0-9]/.test(randomAlphanumeric)) randomAlphanumeric = randomAlphanumeric.slice(0, 4) + '7';
            const mockId = '#' + randomAlphanumeric;
            
            const userSession = JSON.parse(localStorage.getItem('user')) || {};
            const userEmail = userSession.email || 'Guest';

            const currentTimeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const offlineOrder = {
                id: mockId,
                table: tableNum,
                bookingDate: bookingDate,
                bookingSlot: bookingSlot,
                bookingType: 'Home Advance Booking',
                items: cart.map(item => ({
                    name: item.name,
                    qty: item.quantity,
                    ...(item.spiceLevel ? { spiceLevel: item.spiceLevel } : {})
                })),
                time: currentTimeString,
                status: 'Order Placed',
                priority: 'High',
                userEmail: userEmail,
                couponCode: appliedCoupon || null,
                discountAmount,
                totalPaid: finalPayable,
                createdAt: new Date().toISOString()
            };
            
            const existingOffline = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
            existingOffline.push(offlineOrder);
            localStorage.setItem('offlineOrders', JSON.stringify(existingOffline));
            
            localStorage.setItem('activeOrderId', mockId);
            localStorage.setItem('activeOrderStatus', 'Order Placed');

            const orderIdsKey = `placedOrderIds_${userEmail}`;
            const placedIds = JSON.parse(localStorage.getItem(orderIdsKey) || '[]');
            placedIds.push(mockId);
            localStorage.setItem(orderIdsKey, JSON.stringify(placedIds));

            setIsProcessing(false);
            setIsSuccess(true);
            playSuccessSound();

            setTimeout(() => {
                clearCart();
                navigate('/tracking');
            }, 2000);
        }
    };

    if (isSuccess) {
        return (
            <div className="payment-success-screen animate-fade-in">
                <div className="success-content">
                    <div className="success-lottie-placeholder">
                        <CheckCircle2 size={80} color="#4CAF50" />
                    </div>
                    <h2>Booking & Payment Successful!</h2>
                    <p>Your table is reserved & dishes sent to the kitchen.</p>
                    
                    <div className="success-booking-card">
                        <div className="success-booking-row">
                            <span>🪑 Selected Table:</span>
                            <strong>Table {tableNum}</strong>
                        </div>
                        <div className="success-booking-row">
                            <span>🍽️ Order Type:</span>
                            <strong>Dine-In</strong>
                        </div>
                    </div>

                    <div className="order-summary-mini" style={{ marginTop: 16 }}>
                        <span>Total Paid:</span>
                        <strong>₹{finalPayable}</strong>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container payment-page animate-fade-in">
            <div className="payment-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <ArrowLeft size={22} />
                </button>
                <h2>Complete Reservation</h2>
                <div style={{ width: 40 }} />
            </div>

            {/* Amount Card */}
            <div className="amount-card-compact animate-card-entry">
                <div className="amount-card-glow"></div>
                <div className="amount-card-inner">
                    <div className="amount-card-left">
                        <span className="amount-label-small">Total Amount to Pay</span>
                        <div className="amount-secure-badge">
                            <span className="secure-dot"></span>
                            <span>Secure Checkout</span>
                        </div>
                    </div>
                    <div className="amount-card-right">
                        {discountAmount > 0 && (
                            <span className="amount-original-strike">₹{basePayable}</span>
                        )}
                        <span className="amount-value-small">₹{finalPayable}</span>
                    </div>
                </div>
            </div>

            {/* Ultra-Premium Table Summary Card */}
            <div className="premium-table-card">
                <div className="premium-table-left">
                    <div className="premium-table-icon">
                        <Utensils size={20} color="#FFFFFF" strokeWidth={2.5} />
                    </div>
                    <div className="premium-table-info">
                        <span className="premium-table-label">Selected Table</span>
                        <strong className="premium-table-value">Table {tableNum}</strong>
                    </div>
                </div>
                <div className="premium-table-right">
                    <div className="premium-table-badge">
                        <CheckCircle2 size={13} strokeWidth={3} />
                        <span>Verified</span>
                    </div>
                </div>
            </div>

            {/* Coupons Section */}
            <div className="coupon-card">
                <div className="coupon-card-header">
                    <div className="coupon-title-wrap">
                        <span className="coupon-icon-badge">
                            <Tag size={15} />
                        </span>
                        <div>
                            <h4>Apply Coupon</h4>
                            <p>Get 10% instant discount on your order</p>
                        </div>
                    </div>
                    {!appliedCoupon && (
                        <button
                            type="button"
                            className="coupon-promo-pill"
                            onClick={() => handleApplyCoupon('FESTDEC')}
                        >
                            FESTDEC • 10% OFF
                        </button>
                    )}
                </div>

                {appliedCoupon ? (
                    <div className="coupon-applied-bar">
                        <div className="coupon-applied-info">
                            <CheckCircle2 size={16} />
                            <span>
                                <strong>{appliedCoupon}</strong> applied! You save <strong>₹{discountAmount}</strong> (10% off)
                            </span>
                        </div>
                        <button
                            type="button"
                            className="coupon-remove-btn"
                            onClick={handleRemoveCoupon}
                            aria-label="Remove coupon"
                        >
                            <X size={15} />
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="coupon-input-row">
                            <input
                                type="text"
                                className="coupon-input"
                                placeholder="Enter coupon code"
                                value={couponInput}
                                onChange={(e) => {
                                    setCouponInput(e.target.value.toUpperCase());
                                    if (couponError) setCouponError('');
                                }}
                            />
                            <button
                                type="button"
                                className="coupon-apply-btn"
                                onClick={() => handleApplyCoupon()}
                            >
                                Apply
                            </button>
                        </div>
                        {couponError && <p className="coupon-error-text">{couponError}</p>}
                    </>
                )}
            </div>

            {/* UPI Payment Methods */}
            <div className="payment-section">
                <h3 className="section-title">Select UPI Payment Method</h3>
                <div className="upi-grid">
                    {upiMethods.map((method) => (
                        <div
                            key={method.id}
                            className={`upi-item ${selectedMethod === method.id ? 'selected' : ''} ${method.id === 'amazon' ? 'is-amazon' : ''}`}
                            onClick={() => setSelectedMethod(method.id)}
                        >
                            <div className="upi-icon-box">
                                {method.image ? (
                                    <img src={method.image} alt={method.name} className="method-image" />
                                ) : (
                                    method.icon
                                )}
                            </div>
                            <div className="upi-info">
                                <span className="method-name">{method.name}</span>
                                <span className="method-sub">{method.subtext}</span>
                            </div>
                            <div className="radio-circle">
                                {selectedMethod === method.id && <div className="inner-dot" />}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="other-methods">
                <h3 className="section-title">Other Options</h3>
                <div className="other-item disabled">
                    <div className="icon-box"><Smartphone size={20} /></div>
                    <span>Credit / Debit Card</span>
                    <span className="tag">Coming Soon</span>
                </div>
                <div className="other-item disabled">
                    <div className="icon-box">💵</div>
                    <span>Cash on Delivery</span>
                    <span className="tag">Disabled for Advance Booking</span>
                </div>
            </div>

            <div className="payment-footer">
                <button
                    className={`pay-now-btn ${isProcessing ? 'loading' : ''} ${!selectedMethod ? 'disabled' : ''}`}
                    onClick={handlePayment}
                    disabled={!selectedMethod || isProcessing}
                >
                    {isProcessing ? (
                        <div className="spinner"></div>
                    ) : (
                        <>
                            <Lock size={16} />
                            <span>Confirm Booking & Pay ₹{finalPayable}</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default Payment;
