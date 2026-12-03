import React, { useState, useEffect } from 'react';
import MENU_ITEMS, { CATEGORIES, POPULAR_ITEMS } from '../data/menu';
import { useNavigate } from 'react-router-dom';
import { Plus, Star, Bell, Calendar, UtensilsCrossed, ClipboardList } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import './Home.css';

const Home = () => {
    const navigate = useNavigate();
    const { vegOnly, addToCart } = useCart();
    const [menuItems, setMenuItems] = useState([]);

    useEffect(() => {
        localStorage.setItem('homeRoute', '/home');
        localStorage.setItem('appMode', 'dinein');
        const fetchMenu = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "menu"));
                if (!querySnapshot.empty) {
                    const items = querySnapshot.docs.map(doc => doc.data());
                    setMenuItems(items);
                } else {
                    setMenuItems(MENU_ITEMS);
                }
            } catch {
                setMenuItems(MENU_ITEMS);
            }
        };
        fetchMenu();
    }, []);

    const displayedProducts = menuItems.filter(item => {
        if (vegOnly && !item.isVeg) return false;
        return POPULAR_ITEMS.includes(item.id);
    });

    const user = JSON.parse(localStorage.getItem('user')) || { name: 'Guest' };

    const steps = [
        { step: '01', emoji: '🍽️', title: 'Choose Dish', desc: 'Browse our full menu and pick your favourites' },
        { step: '02', emoji: '🛒', title: 'Place Order', desc: 'Add to cart and confirm your table order' },
        { step: '03', emoji: '✨', title: 'Enjoy Meal', desc: 'Sit back, relax and enjoy fresh hot food' },
    ];

    return (
        <div className="page home-page animate-fade-in">

            {/* ===== HEADER ===== */}
            <div className="home-header">
                <div className="home-header-left">
                    <p className="home-greeting">Hii, <span>{user.name}</span> 👋</p>
                    <h1 className="home-tagline">Order your favourite food</h1>
                </div>
                <div className="home-header-right">
                    <div className="home-icon-btn" onClick={() => navigate('/your-orders')} title="Your Orders">
                        <Bell size={20} color="#1A1A1A" strokeWidth={2.2} />
                        <span className="notification-dot"></span>
                    </div>
                </div>
            </div>

            {/* ===== QUICK ACTIONS ===== */}
            <div className="home-quick-section">
                <div className="quick-actions-grid">
                    <button type="button" className="quick-action-chip chip-menu" onClick={() => navigate('/menu')}>
                        <span className="chip-icon-wrap">
                            <UtensilsCrossed size={13} />
                        </span>
                        <span className="chip-title">Full Menu</span>
                    </button>
                    <button type="button" className="quick-action-chip chip-book" onClick={() => navigate('/homebooking')}>
                        <span className="chip-icon-wrap">
                            <Calendar size={13} />
                        </span>
                        <span className="chip-title">Book Table</span>
                    </button>
                    <button type="button" className="quick-action-chip chip-orders" onClick={() => navigate('/your-orders')}>
                        <span className="chip-icon-wrap">
                            <ClipboardList size={13} />
                        </span>
                        <span className="chip-title">Your Orders</span>
                    </button>
                </div>
            </div>

            {/* ===== PROMO BANNER ===== */}
            <div className="promo-banner" onClick={() => navigate('/menu')}>
                <div className="promo-left">
                    <span className="promo-badge">🔥 Today's Special</span>
                    <h2 className="promo-title">Tiffin Combo<br />Plate</h2>
                    <button className="promo-btn">Order Now →</button>
                </div>
                <div className="promo-right">
                    <img src="/images/south-indian-meals.jpg" alt="Special" className="promo-img" />
                </div>
            </div>

            {/* ===== CATEGORIES ===== */}
            <div className="home-section-header">
                <span className="home-section-title">Categories</span>
                <span className="home-section-link" onClick={() => navigate('/menu')}>See all</span>
            </div>
            <div className="categories-scroll no-scrollbar">
                {CATEGORIES.map((cat, index) => (
                    <div
                        key={cat.id}
                        className={`cat-item cat-item-color-${index % 4}`}
                        onClick={() => navigate(`/menu?category=${cat.id}`)}
                    >
                        <div className="cat-icon-circle">
                            <img
                                src={cat.image}
                                alt={cat.name}
                                className="cat-img"
                                loading="lazy"
                            />
                        </div>
                        <span className="cat-name">{cat.name}</span>
                    </div>
                ))}
            </div>

            {/* ===== POPULAR NOW ===== */}
            <div className="home-section-header">
                <span className="home-section-title">Popular Now 🔥</span>
            </div>
            <div className="popular-scroll no-scrollbar">
                {displayedProducts.map((product, index) => (
                    <div
                        key={product.id}
                        className={`pop-card pop-card-color-${index % 4}`}
                        onClick={() => navigate(`/product/${product.id}`)}
                    >
                        <div className="pop-img-wrap">
                            <img src={product.image} alt={product.name} className="pop-img" loading="lazy" />
                            <div className="pop-rating">
                                <Star size={10} fill="#F59E0B" color="#F59E0B" />
                                <span>{product.rating}</span>
                            </div>
                            {!product.isVeg && <div className="pop-nonveg-dot" />}
                        </div>
                        <div className="pop-info">
                            <p className="pop-name">{product.name}</p>
                            <div className="pop-footer">
                                <span className="pop-price">₹{product.price}</span>
                                <button
                                    className="pop-add"
                                    onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ===== HOW IT WORKS — 3 STEPS ===== */}
            <div className="home-section-header" style={{ marginTop: 8 }}>
                <span className="home-section-title">How It Works</span>
            </div>
            <div className="steps-container">
                {steps.map((s, i) => (
                    <div className={`step-card step-card-color-${i}`} key={i}>
                        <div className="step-emoji-wrap">{s.emoji}</div>
                        <div className="step-num">{s.step}</div>
                        <h3 className="step-title">{s.title}</h3>
                        <p className="step-desc">{s.desc}</p>
                    </div>
                ))}
            </div>

            <div style={{ height: 24 }} />
        </div>
    );
};

export default Home;
