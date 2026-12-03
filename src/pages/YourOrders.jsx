import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, ChevronRight } from 'lucide-react';
import { db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import './YourOrders.css';

const formatOrderId = (id) => {
    if (!id) return 'A7X9K';
    const clean = id.replace(/[^a-zA-Z0-9]/g, '');
    if (clean.length >= 5) {
        return clean.slice(0, 5).toUpperCase();
    }
    const pad = '9X7K2';
    return (clean + pad).slice(0, 5).toUpperCase();
};

const YourOrders = () => {
    const navigate = useNavigate();
    const [ordersList, setOrdersList] = useState([]);
    
    const userSession = JSON.parse(localStorage.getItem('user')) || {};
    const userEmail = userSession.email || 'Guest';
    const orderIdsKey = `placedOrderIds_${userEmail}`;

    const [loading, setLoading] = useState(() => {
        const placedIds = JSON.parse(localStorage.getItem(orderIdsKey) || '[]');
        return placedIds.length > 0;
    });

    useEffect(() => {
        const placedIds = JSON.parse(localStorage.getItem(orderIdsKey) || '[]');
        const offlineOrders = JSON.parse(localStorage.getItem('offlineOrders') || '[]');

        if (placedIds.length === 0) {
            return;
        }

        // Subscribe to all orders dynamically
        const q = collection(db, "orders");
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map(doc => ({
                id: doc.id,
                docId: doc.id,
                ...doc.data()
            }));

            // Filter down to only orders placed by this user email or locally tagged IDs
            const matchingFirestore = list.filter(order => order.userEmail === userEmail || placedIds.includes(order.docId));

            // Merge with local offline orders
            const matchingOffline = offlineOrders.filter(order => order.userEmail === userEmail || placedIds.includes(order.id));
            const merged = [...matchingFirestore, ...matchingOffline];

            // Filter duplicates by unique document ID
            const uniqueMap = {};
            const uniqueMerged = [];
            for (const o of merged) {
                const identifier = o.docId || o.id;
                if (!uniqueMap[identifier]) {
                    uniqueMap[identifier] = true;
                    uniqueMerged.push(o);
                }
            }

            // Sort by creation time
            uniqueMerged.sort((a, b) => {
                const timeA = a.createdAt ? new Date(a.createdAt.seconds * 1000 || a.createdAt).getTime() : 0;
                const timeB = b.createdAt ? new Date(b.createdAt.seconds * 1000 || b.createdAt).getTime() : 0;
                return timeB - timeA;
            });

            setOrdersList(uniqueMerged);
            setLoading(false);
        }, (error) => {
            console.warn("Firestore orders subscription failed inside YourOrders. Using offline lists:", error);
            const matchingOffline = offlineOrders.filter(order => order.userEmail === userEmail || placedIds.includes(order.id));
            setOrdersList(matchingOffline);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userEmail, orderIdsKey]);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Accepted':
                return { color: '#0EA5E9', bg: '#F0F9FF', border: '#BAE6FD', text: 'Order Accepted' };
            case 'Preparing':
                return { color: '#F59E0B', bg: '#FEF3C7', border: '#FDE68A', text: 'Preparing in Kitchen' };
            case 'Serving':
                return { color: '#6366F1', bg: '#EEF2FF', border: '#C7D2FE', text: 'Prepared & Serving' };
            case 'Served':
                return { color: '#10B981', bg: '#ECFDF5', border: '#A7F3D0', text: 'Delivered & Served' };
            default:
                return { color: '#64748B', bg: '#F1F5F9', border: '#E2E8F0', text: status };
        }
    };

    return (
        <div className="page your-orders-page animate-fade-in">
            <header className="page-header">
                <button onClick={() => navigate('/profile')} className="back-btn">
                    <ArrowLeft size={22} />
                </button>
                <h2 className="header-title">My Orders</h2>
                <div style={{ width: 40 }} />
            </header>

            <div className="your-orders-container">
                {loading ? (
                    <div className="orders-loader">
                        <div className="spinner"></div>
                        <p>Fetching your culinary orders...</p>
                    </div>
                ) : ordersList.length === 0 ? (
                    <div className="empty-orders-view">
                        <div className="empty-icon-wrapper">
                            <ShoppingBag size={48} />
                        </div>
                        <h3>No Orders Found</h3>
                        <p>Looks like you haven't placed any delicious orders yet.</p>
                        <button className="btn-primary" onClick={() => navigate('/menu')}>
                            Explore Menu
                        </button>
                    </div>
                ) : (
                    <div className="orders-timeline-list">
                        {ordersList.map((order, idx) => {
                            const status = getStatusStyle(order.status);

                            return (
                                <div key={idx} className="flipkart-order-card" onClick={() => {
                                    localStorage.setItem('activeOrderId', order.docId || order.id);
                                    localStorage.setItem('activeOrderStatus', order.status);
                                    navigate('/tracking');
                                }}>
                                    <div className="flipkart-card-header">
                                        <div className="header-left">
                                            <span className="order-id-label">Order ID: <strong>#{formatOrderId(order.docId || order.id)}</strong></span>
                                            <span className="table-badge-tag">Table {order.table}</span>
                                        </div>
                                        <ChevronRight size={18} className="chevron-arrow" />
                                    </div>
                                    <div className="flipkart-card-body">
                                        <div className="order-items-summary">
                                            {order.items.map((item, itemIdx) => (
                                                <div key={itemIdx} className="order-item-line">
                                                    <span className="item-qty-tag">{item.qty}x</span>
                                                    <span className="item-name-text">{item.name}</span>
                                                    {item.spiceLevel && (
                                                        <span className={`order-spice-pill ${item.spiceLevel.toLowerCase()}`}>
                                                            {item.spiceLevel.toLowerCase() === 'spicy' ? '🔥 Spicy' : '🌶️ Medium'}
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flipkart-card-footer">
                                        <div className="status-progress-indicator" style={{ color: status.color, background: status.bg, border: `1.5px solid ${status.border}` }}>
                                            <span className="status-dot-blink" style={{ backgroundColor: status.color }}></span>
                                            <span className="status-text-val">{status.text}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default YourOrders;
