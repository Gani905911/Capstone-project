import React, { useState, useRef } from 'react';
import { useCart } from '../contexts/CartContext';
import { isSpiceCustomizable, SPICE_LEVELS } from '../utils/spiceHelper';
import { ONE_HOUR_SLOTS, getAvailableDates, getDefaultBooking } from '../data/bookingSlots';
import { Minus, Plus, Trash2, ArrowLeft, Hash, CreditCard, ShoppingBag, Calendar, Clock, Utensils, Sparkles, Flame } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Cart.css';

const Cart = () => {
    const { cart, updateQuantity, updateSpiceLevel, removeFromCart, totalAmount } = useCart();
    const navigate = useNavigate();

    const availableDates = getAvailableDates();
    const initialBooking = getDefaultBooking();

    const [tableNumber, setTableNumber] = useState('');
    const [tableError, setTableError] = useState('');
    const tableInputRef = useRef(null);

    const handleTableChange = (e) => {
        const val = e.target.value;
        if (val === '' || (Number(val) >= 1 && Number(val) <= 100)) {
            setTableNumber(val);
            if (tableError) setTableError('');
        }
    };

    const handlePlaceOrder = () => {
        if (cart.length === 0) return;
        if (!tableNumber || !tableNumber.trim()) {
            setTableError('Please enter your table number');
            tableInputRef.current?.focus();
            return;
        }

        const bookingData = {
            table: tableNumber,
            bookingType: 'Dine In Order'
        };

        localStorage.setItem('homeBookingDetails', JSON.stringify(bookingData));
        localStorage.setItem('tableNumber', tableNumber);

        navigate('/payment');
    };

    if (cart.length === 0) {
        return (
            <div className="page cart-page animate-fade-in">
                <div className="cart-header-row">
                    <div className="header-left">
                        <button className="back-arrow-btn" onClick={() => navigate(-1)}>
                            <ArrowLeft size={22} />
                        </button>
                        <div className="header-text-group">
                            <h2>Your Cart</h2>
                        </div>
                    </div>
                </div>
                <div className="empty-content">
                    <div className="empty-illustration">
                        <ShoppingBag size={96} color="#E0E0E0" strokeWidth={1} />
                        <div className="empty-circle"></div>
                    </div>
                    <h2>Your Cart is Empty</h2>
                    <p>Good food is always just a few clicks away!</p>
                    <button className="browse-menu-btn" onClick={() => navigate('/menu')}>Browse the Menu</button>
                </div>
            </div>
        );
    }

    return (
        <div className="page cart-page animate-fade-in">
            <div className="cart-header-row">
                <div className="header-left">
                    <button className="back-arrow-btn" onClick={() => navigate(-1)}>
                        <ArrowLeft size={24} />
                    </button>
                    <div className="header-text-group">
                        <h2>Your Cart</h2>
                        <span className="items-count-badge">
                            {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
                        </span>
                    </div>
                </div>
            </div>

            {/* Cart Items List */}
            <div className="cart-items">
                {cart.map((item, index) => {
                    const showSpiceSelector = isSpiceCustomizable(item);
                    const currentSpice = item.spiceLevel || 'Medium';

                    return (
                        <div key={item.id} className={`cart-item cart-item-color-${index % 4}`}>
                            <img src={item.image} alt={item.name} className="cart-img" />
                            <div className="item-details">
                                <h4>{item.name}</h4>
                                <div className="price-qty-row">
                                    <p className="price">₹{item.price * item.quantity}</p>
                                    <div className="qty-controls">
                                        <button onClick={() => updateQuantity(item.id, -1)} className="qty-btn"><Minus size={14} strokeWidth={2.5} /></button>
                                        <span className="qty-val">{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.id, 1)} className="qty-btn"><Plus size={14} strokeWidth={2.5} /></button>
                                    </div>
                                </div>

                                {showSpiceSelector && (
                                    <div className="spice-selector-row">
                                        <span className="spice-label">
                                            <Flame size={13} />
                                            Spice
                                        </span>
                                        <div className="spice-pill-group" role="group" aria-label={`Spice level for ${item.name}`}>
                                            {SPICE_LEVELS.map((level) => {
                                                const isActive = currentSpice === level.id;
                                                return (
                                                    <button
                                                        key={level.id}
                                                        type="button"
                                                        onClick={() => updateSpiceLevel(item.id, level.id)}
                                                        className={`spice-pill-btn ${level.id.toLowerCase()} ${isActive ? 'active' : ''}`}
                                                    >
                                                        <span className="spice-emoji">{level.icon}</span>
                                                        <span>{level.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                                <Trash2 size={18} color="#FF5252" />
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Bill Details */}
            <div className="bill-summary-box">
                <div className="bill-header">
                    <h3>Bill Details</h3>
                </div>
                <div className="bill-body">
                    <div className="bill-row"><span>Item Total</span><span>₹{totalAmount}</span></div>
                    <div className="bill-row tax-row"><span>CGST (2.5%)</span><span>₹{(totalAmount * 0.025).toFixed(2)}</span></div>
                    <div className="bill-row tax-row"><span>SGST (2.5%)</span><span>₹{(totalAmount * 0.025).toFixed(2)}</span></div>
                    <div className="bill-row tax-row"><span>Service Tax (5%)</span><span>₹{(totalAmount * 0.05).toFixed(2)}</span></div>
                </div>
                <div className="bill-footer">
                    <div className="bill-row total">
                        <span>Grand Total</span>
                        <span>₹{(totalAmount * 1.10).toFixed(0)}</span>
                    </div>
                </div>
            </div>

            {/* Ultra-Premium Table Selection Card */}
            <div className={`premium-table-card ${tableError ? 'has-error' : ''}`} style={{ margin: '0 20px 24px' }}>
                <div className="premium-table-left">
                    <div className="premium-table-icon">
                        <Utensils size={20} color="#FFFFFF" strokeWidth={2.5} />
                    </div>
                    <div className="premium-table-info">
                        <span className="premium-table-label">Select Table</span>
                        <span style={{ fontSize: '12px', color: tableError ? '#DC2626' : '#64748B', fontWeight: '600' }}>
                            {tableError || 'Enter your table number'}
                        </span>
                    </div>
                </div>
                <div className="premium-table-right">
                    <input
                        ref={tableInputRef}
                        type="number"
                        min="1"
                        max="100"
                        placeholder="--"
                        aria-label="Enter table number"
                        value={tableNumber}
                        onChange={handleTableChange}
                        className="premium-table-input"
                    />
                </div>
            </div>

            {/* Sticky Checkout Bar */}
            <div className="checkout-sticky">
                <button className="checkout-btn" onClick={handlePlaceOrder}>
                    <CreditCard size={18} style={{ marginRight: '10px' }} />
                    {tableNumber ? `Proceed to Pay (Table ${tableNumber})` : 'Proceed to Pay'}
                </button>
            </div>
            <div className="spacer-bottom"></div>
        </div>
    );
};

export default Cart;
