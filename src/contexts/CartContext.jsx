import { createContext, useContext, useState } from 'react';
import { isSpiceCustomizable } from '../utils/spiceHelper';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [vegOnly, setVegOnly] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '' });

    const toggleVegOnly = () => setVegOnly(prev => !prev);

    const showMessage = (message) => {
        setToast({ show: true, message });
        setTimeout(() => setToast({ show: false, message: '' }), 2000);
    };

    const addToCart = (product, quantity = 1) => {
        const spiceDefault = isSpiceCustomizable(product) ? (product.spiceLevel || 'Medium') : undefined;
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
                );
            }
            return [
                ...prev,
                {
                    ...product,
                    quantity,
                    ...(spiceDefault ? { spiceLevel: spiceDefault } : {})
                }
            ];
        });
        showMessage(`${product.name} added to cart!`);
    };

    const updateSpiceLevel = (id, spiceLevel) => {
        setCart(prev => prev.map(item =>
            item.id === id ? { ...item, spiceLevel } : item
        ));
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const updateQuantity = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(0, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const clearCart = () => setCart([]);

    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, updateSpiceLevel, clearCart, totalAmount, totalItems, vegOnly, toggleVegOnly, showMessage }}>
            {children}
            {toast.show && (
                <div className="cart-toast animate-slide-up">
                    <div className="toast-content">
                        <span className="toast-icon">✅</span>
                        <span>{toast.message}</span>
                    </div>
                </div>
            )}
        </CartContext.Provider>
    );
};
