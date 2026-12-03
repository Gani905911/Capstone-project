import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MENU_ITEMS from '../data/menu';
import { useCart } from '../contexts/CartContext';
import { ArrowLeft, Minus, Plus, Heart } from 'lucide-react';
import './ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const product = MENU_ITEMS.find(p => p.id == id);
    const [qty, setQty] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);

    if (!product) return <div>Product not found</div>;

    const handleAddToCart = () => {
        setIsAdding(true);
        addToCart(product, qty);

        // Show success state for 1 second before navigating back
        setTimeout(() => {
            navigate(-1);
        }, 1000);
    };

    return (
        <div className="product-detail-page animate-fade-in">
            <div className="detail-header">
                <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft /></button>
                <div className="detail-title-sm">{product.name}</div>
                <div style={{ width: 40 }}></div> {/* Spacer for balance */}
            </div>

            <div className="image-wrapper">
                <img src={product.image} alt={product.name} className="detail-img" />
                <button
                    className={`fav-btn-overlay ${isFavorite ? 'active' : ''}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsFavorite(!isFavorite);
                    }}
                >
                    <Heart size={20} fill={isFavorite ? "#FF5252" : "none"} color={isFavorite ? "#FF5252" : "black"} />
                </button>
            </div>

            <div className="detail-content">
                <div className="detail-title-row">
                    <h2>{product.name}</h2>
                    <span className="price-tag">₹{product.price}</span>
                </div>
                <div className="rating-row">
                    <span>⭐ {product.rating}</span>
                    <span>•</span>
                    <span>{product.time}</span>
                    <span>•</span>
                    <span>{product.isVeg ? 'Veg' : 'Non-Veg'}</span>
                </div>

                <p className="detail-desc">{product.description}</p>

                <div className="section ingredients-section">
                    <div className="section-header-row">
                        <h4>Ingredients</h4>
                        <div className="qty-mini-control">
                            <button className="q-mini-btn" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} /></button>
                            <span className="q-mini-val q-animate" key={qty}>{qty}</span>
                            <button className="q-mini-btn" onClick={() => setQty(qty + 1)}><Plus size={14} /></button>
                        </div>
                    </div>
                    <p className="text-sm">Freshly sourced ingredients, spices, and love.</p>
                </div>

                <div className="button-section">
                    <button
                        className={`add-to-cart-lg ${isAdding ? 'adding' : ''}`}
                        onClick={handleAddToCart}
                        disabled={isAdding}
                    >
                        {isAdding ? 'Added to Cart! ✅' : `Add to Cart - ₹${product.price * qty}`}
                    </button>
                </div>
            </div>
        </div>
    );
};
export default ProductDetail;
