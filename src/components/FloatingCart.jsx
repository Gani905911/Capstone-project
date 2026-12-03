import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './FloatingCart.css';

const FloatingCart = () => {
    const { totalItems } = useCart();
    const navigate = useNavigate();
    const location = useLocation();

    // Don't show on these pages
    const hideOnPages = ['/cart', '/tracking', '/', '/splash', '/login', '/terms'];
    if (hideOnPages.includes(location.pathname) || totalItems === 0) return null;

    return (
        <div className="floating-cart-container animate-slide-up" onClick={() => navigate('/cart')}>
            <div className="floating-cart-bar">
                <div className="cart-summary">
                    <span className="item-count">{totalItems} {totalItems === 1 ? 'Item' : 'Items'}</span>
                </div>
                <div className="view-cart-action">
                    <span>View Cart</span>
                    <ArrowRight size={18} />
                </div>
            </div>
        </div>
    );
};

export default FloatingCart;
