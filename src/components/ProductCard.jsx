import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Heart } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import './ProductCard.css';

const ProductCard = ({ product, index }) => {
    const { addToCart } = useCart();
    const navigate = useNavigate();
    const [isFavorite, setIsFavorite] = useState(false);

    return (
        <div className={`product-card product-card-color-${index !== undefined ? index % 4 : 0}`} onClick={() => navigate(`/product/${product.id}`)}>
            <div className="product-image-container">
                <img src={product.image} alt={product.name} loading="lazy" />
                <button
                    className={`fav-btn ${isFavorite ? 'active' : ''}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsFavorite(!isFavorite);
                    }}
                >
                    <Heart size={16} fill={isFavorite ? "#FF5252" : "none"} color={isFavorite ? "#FF5252" : "black"} />
                </button>
                <div className="rating-badge">
                    <span>★</span> {product.rating}
                </div>
            </div>
            <div className="product-info">
                <h3>{product.name}</h3>
                <p className="description">{product.description}</p>
                <div className="price-row">
                    <span className="price">₹{product.price}</span>
                    <button className="add-btn" onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                    }}>
                        <Plus size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
