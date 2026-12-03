import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    ClipboardList,
    Clock,
    CheckCircle2,
    Bell,
    LogOut,
    Search,
    Flame
} from 'lucide-react';
import { db } from '../firebase';
import { collection, query, onSnapshot, doc, updateDoc, orderBy } from 'firebase/firestore';
import './ChefDashboard.css';

const ANALYTICS_DATA = [
    { name: 'Mutton Biryani', count: 184, percentage: 95, tier: 'mostly-ordered', color: '#EF4444', label: 'Mostly Ordered 🔥' },
    { name: 'Masala Dosa', count: 142, percentage: 78, tier: 'high-demand', color: '#0EA5E9', label: 'High Demand 🌟' },
    { name: 'Idli', count: 128, percentage: 70, tier: 'high-demand', color: '#0EA5E9', label: 'High Demand 🌟' },
    { name: 'Tomato Pickle', count: 96, percentage: 52, tier: 'steady-demand', color: '#10B981', label: 'Steady Sellers 👍' },
    { name: 'Kesari', count: 64, percentage: 35, tier: 'moderate', color: '#6366F1', label: 'Moderate Demand 📈' },
    { name: 'Rasmalai', count: 48, percentage: 26, tier: 'moderate', color: '#6366F1', label: 'Moderate Demand 📈' }
];

const getTableThemeClass = (table) => {
    if (!table) return 'theme-coral';
    const num = parseInt(String(table).replace(/\D/g, ''), 10) || 1;
    const themes = ['theme-coral', 'theme-cyan', 'theme-emerald', 'theme-amber', 'theme-purple', 'theme-rose'];
    return themes[num % themes.length];
};

const formatOrderId = (id) => {
    if (!id) return 'A7X9K';
    const clean = id.replace(/[^a-zA-Z0-9]/g, '');
    if (clean.length >= 5) {
        return clean.slice(0, 5).toUpperCase();
    }
    const pad = '9X7K2';
    return (clean + pad).slice(0, 5).toUpperCase();
};

const renderSpiceTag = (spiceLevel) => {
    if (!spiceLevel) return null;
    const isSpicy = spiceLevel.toLowerCase() === 'spicy';
    return (
        <span className={`chef-spice-tag ${isSpicy ? 'spicy' : 'medium'}`}>
            {isSpicy ? '🔥 Spicy' : '🌶️ Medium'}
        </span>
    );
};

const ChefDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [placeholder, setPlaceholder] = useState("");
    const [activeTab, setActiveTab] = useState('dashboard');
    const [servedOrders, setServedOrders] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredOrders = orders.filter(order => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        return (
            order.id.toLowerCase().includes(query) ||
            order.table.toLowerCase().includes(query) ||
            `table ${order.table}`.toLowerCase().includes(query) ||
            order.items.some(item => item.name.toLowerCase().includes(query))
        );
    });

    useEffect(() => {
        const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map(doc => ({
                id: doc.id,
                docId: doc.id,
                ...doc.data()
            }));

            const active = list.filter(o => o.status !== 'Served');
            const served = list.filter(o => o.status === 'Served');

            if (list.length === 0) {
                const offline = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
                const activeOffline = offline.filter(o => o.status !== 'Served');
                const servedOffline = offline.filter(o => o.status === 'Served');
                setOrders(activeOffline);
                setServedOrders(servedOffline);
            } else {
                setOrders(active);
                setServedOrders(served);
            }
        }, (error) => {
            console.warn("Firestore snapshot listener failed, using offline fallback:", error);
            const offline = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
            const activeOffline = offline.filter(o => o.status !== 'Served');
            const servedOffline = offline.filter(o => o.status === 'Served');
            setOrders(activeOffline);
            setServedOrders(servedOffline);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const phrase = "Search orders, tables, or items...";
        let currentIdx = 0;
        let isDeleting = false;
        let timer;

        const handleType = () => {
            if (!isDeleting) {
                if (currentIdx < phrase.length) {
                    currentIdx++;
                    setPlaceholder(phrase.substring(0, currentIdx));
                    timer = setTimeout(handleType, 100);
                } else {
                    isDeleting = true;
                    timer = setTimeout(handleType, 1500);
                }
            } else {
                if (currentIdx > 0) {
                    currentIdx--;
                    setPlaceholder(phrase.substring(0, currentIdx));
                    timer = setTimeout(handleType, 50);
                } else {
                    isDeleting = false;
                    timer = setTimeout(handleType, 500);
                }
            }
        };

        handleType();
        return () => clearTimeout(timer);
    }, []);

    const handleOrderAction = async (docId, currentStatus) => {
        // Fallback for static mock data cards or offline orders
        if (!docId || docId.startsWith('#')) {
            const offline = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
            let matchedOffline = false;

            const updatedOffline = offline.map(order => {
                if (order.id === docId) {
                    matchedOffline = true;
                    let nextStatus = order.status;
                    if (currentStatus === 'Order Placed') {
                        nextStatus = 'Accepted';
                        localStorage.setItem('activeOrderStatus', 'Accepted');
                    } else if (currentStatus === 'Accepted') {
                        nextStatus = 'Serving';
                        localStorage.setItem('activeOrderStatus', 'Prepared');
                    } else if (currentStatus === 'Serving') {
                        nextStatus = 'Served';
                        localStorage.setItem('activeOrderStatus', 'Served');
                    }
                    return { 
                        ...order, 
                        status: nextStatus,
                        servedAt: nextStatus === 'Served' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined
                    };
                }
                return order;
            });

            if (matchedOffline) {
                localStorage.setItem('offlineOrders', JSON.stringify(updatedOffline));
                const activeOffline = updatedOffline.filter(o => o.status !== 'Served');
                const servedOffline = updatedOffline.filter(o => o.status === 'Served');
                setOrders(activeOffline);
                setServedOrders(servedOffline);
                return;
            }
        }

        try {
            const orderDocRef = doc(db, "orders", docId);
            if (currentStatus === 'Order Placed') {
                await updateDoc(orderDocRef, { status: 'Accepted' });
                localStorage.setItem('activeOrderStatus', 'Accepted');
            } else if (currentStatus === 'Accepted') {
                await updateDoc(orderDocRef, { status: 'Serving' });
                localStorage.setItem('activeOrderStatus', 'Prepared');
            } else if (currentStatus === 'Serving') {
                await updateDoc(orderDocRef, { 
                    status: 'Served', 
                    servedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                });
                localStorage.setItem('activeOrderStatus', 'Served');
            }
        } catch (err) {
            console.error("Firestore action update error:", err);
        }
    };

    return (
        <div className="chef-dashboard">
            {/* Sidebar */}
            <aside className="chef-sidebar">
                <div className="sidebar-brand">
                    <Flame color="#FF7043" size={32} />
                    <span>FIE KITCHEN</span>
                </div>

                <nav className="sidebar-nav">
                    <button 
                        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <LayoutDashboard size={20} /> Dashboard
                    </button>
                    <button 
                        className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
                        onClick={() => setActiveTab('history')}
                    >
                        <ClipboardList size={20} /> Order History
                    </button>
                    <button 
                        className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
                        onClick={() => setActiveTab('analytics')}
                    >
                        <Clock size={20} /> Analytics
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <button className="logout-btn" onClick={() => window.location.href = '/cheflogin'}>
                        <LogOut size={20} /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="chef-main">
                <header className="chef-header">
                    <div className="header-left-title">
                        <h2>Kitchen Console</h2>
                    </div>
                    <div className="header-search">
                        <Search size={20} color="#0EA5E9" />
                        <input 
                            type="text" 
                            placeholder={placeholder} 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="header-actions">
                        <button className="notification-btn">
                            <Bell size={20} />
                            <span className="badge">3</span>
                        </button>
                        <div className="chef-profile-mini">
                            <div className="chef-avatar">ES</div>
                            <div className="chef-info-text">
                                <strong>Chef Vikram</strong>
                                <span>Head Chef</span>
                            </div>
                        </div>
                    </div>
                </header>

                <section className="dashboard-content">
                    {activeTab === 'dashboard' && (
                        <>
                            <div className="content-intro">
                                <h2>Order Station</h2>
                                <p>Real-time kitchen performance and active tables</p>
                            </div>

                            <div className="stats-grid">
                                <div className="stat-card stat-card-active">
                                    <span className="stat-label">Pending Orders</span>
                                    <span className="stat-value">
                                        {String(orders.filter(o => o.status === 'Order Placed').length).padStart(2, '0')}
                                    </span>
                                </div>
                                <div className="stat-card stat-card-preparing">
                                    <span className="stat-label">Accepted Orders</span>
                                    <span className="stat-value">
                                        {String(orders.filter(o => o.status === 'Accepted' || o.status === 'Preparing').length).padStart(2, '0')}
                                    </span>
                                </div>
                                <div className="stat-card stat-card-serving">
                                    <span className="stat-label">Serving Orders</span>
                                    <span className="stat-value">
                                        {String(orders.filter(o => o.status === 'Serving').length).padStart(2, '0')}
                                    </span>
                                </div>
                            </div>

                            <div className="orders-container">
                                <h3>Kitchen Board</h3>
                                <div className="kitchen-board">
                                    {/* Column 1: Pending (Order Placed) */}
                                    <div className="board-column">
                                        <div className="column-title-bar tag-accepted">
                                            <span>Pending Orders ({filteredOrders.filter(o => o.status === 'Order Placed').length})</span>
                                        </div>
                                        <div className="board-tickets">
                                            {filteredOrders.filter(o => o.status === 'Order Placed').map(order => (
                                                <div key={order.id} className={`order-ticket ${order.priority}`}>
                                                    <div className="ticket-header">
                                                        <div className="ticket-header-left">
                                                            <strong className="order-code-badge" title={order.id}>#{formatOrderId(order.id)}</strong>
                                                        </div>
                                                        <div className="ticket-header-center">
                                                            <div className={`pro-table-badge ${getTableThemeClass(order.table)}`}>
                                                                <span className="table-live-ring"></span>
                                                                <span className="table-prefix">TBL</span>
                                                                <span className="table-number-val">{order.table}</span>
                                                            </div>
                                                        </div>
                                                        <div className="ticket-header-right">
                                                            <div className="pro-time-badge">
                                                                <Clock size={12} className="time-clock-icon" />
                                                                <span className="time-text-val">{order.time}</span>
                                                                <span className="time-live-glow-dot"></span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="ticket-items">
                                                        {order.items.map((item, idx) => (
                                                            <div key={idx} className="ticket-item">
                                                                <span className="item-qty">{item.qty}x</span>
                                                                <span className="item-name">{item.name}</span>
                                                                {renderSpiceTag(item.spiceLevel)}
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <div className="ticket-footer">
                                                        <div className="ticket-status">
                                                            <div className="pulse-dot"></div> {order.status}
                                                        </div>
                                                         <button className="ready-btn" onClick={() => handleOrderAction(order.docId || order.id, 'Order Placed')}>
                                                            <CheckCircle2 size={18} /> Accept
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            {filteredOrders.filter(o => o.status === 'Order Placed').length === 0 && (
                                                <div className="empty-column-state">No pending orders</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Column 2: Preparing (Accepted) */}
                                    <div className="board-column">
                                        <div className="column-title-bar tag-preparing">
                                            <span>Accepted Orders ({filteredOrders.filter(o => o.status === 'Accepted' || o.status === 'Preparing').length})</span>
                                        </div>
                                        <div className="board-tickets">
                                            {filteredOrders.filter(o => o.status === 'Accepted' || o.status === 'Preparing').map(order => (
                                                <div key={order.id} className={`order-ticket ${order.priority}`}>
                                                    <div className="ticket-header">
                                                        <div className="ticket-header-left">
                                                            <strong className="order-code-badge" title={order.id}>#{formatOrderId(order.id)}</strong>
                                                        </div>
                                                        <div className="ticket-header-center">
                                                            <div className={`pro-table-badge ${getTableThemeClass(order.table)}`}>
                                                                <span className="table-live-ring"></span>
                                                                <span className="table-prefix">TBL</span>
                                                                <span className="table-number-val">{order.table}</span>
                                                            </div>
                                                        </div>
                                                        <div className="ticket-header-right">
                                                            <div className="pro-time-badge">
                                                                <Clock size={12} className="time-clock-icon" />
                                                                <span className="time-text-val">{order.time}</span>
                                                                <span className="time-live-glow-dot"></span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="ticket-items">
                                                        {order.items.map((item, idx) => (
                                                            <div key={idx} className="ticket-item">
                                                                <span className="item-qty">{item.qty}x</span>
                                                                <span className="item-name">{item.name}</span>
                                                                {renderSpiceTag(item.spiceLevel)}
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <div className="ticket-footer">
                                                        <div className="ticket-status">
                                                            <div className="pulse-dot active-preparing"></div> {order.status}
                                                        </div>
                                                         <button className="ready-btn preparing-btn" onClick={() => handleOrderAction(order.docId || order.id, 'Accepted')}>
                                                            <CheckCircle2 size={18} /> Prepared
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            {filteredOrders.filter(o => o.status === 'Accepted' || o.status === 'Preparing').length === 0 && (
                                                <div className="empty-column-state">No orders cooking</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Column 3: Serving */}
                                    <div className="board-column">
                                        <div className="column-title-bar tag-serving">
                                            <span>Serving Orders ({filteredOrders.filter(o => o.status === 'Serving').length})</span>
                                        </div>
                                        <div className="board-tickets">
                                            {filteredOrders.filter(o => o.status === 'Serving').map(order => (
                                                <div key={order.id} className={`order-ticket ${order.priority}`}>
                                                    <div className="ticket-header">
                                                        <div className="ticket-header-left">
                                                            <strong className="order-code-badge" title={order.id}>#{formatOrderId(order.id)}</strong>
                                                        </div>
                                                        <div className="ticket-header-center">
                                                            <div className={`pro-table-badge ${getTableThemeClass(order.table)}`}>
                                                                <span className="table-live-ring"></span>
                                                                <span className="table-prefix">TBL</span>
                                                                <span className="table-number-val">{order.table}</span>
                                                            </div>
                                                        </div>
                                                        <div className="ticket-header-right">
                                                            <div className="pro-time-badge">
                                                                <Clock size={12} className="time-clock-icon" />
                                                                <span className="time-text-val">{order.time}</span>
                                                                <span className="time-live-glow-dot"></span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="ticket-items">
                                                        {order.items.map((item, idx) => (
                                                            <div key={idx} className="ticket-item">
                                                                <span className="item-qty">{item.qty}x</span>
                                                                <span className="item-name">{item.name}</span>
                                                                {renderSpiceTag(item.spiceLevel)}
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <div className="ticket-footer">
                                                        <div className="ticket-status">
                                                            <div className="pulse-dot active-serving"></div> {order.status}
                                                        </div>
                                                         <button className="ready-btn serving-btn" onClick={() => handleOrderAction(order.docId || order.id, 'Serving')}>
                                                            <CheckCircle2 size={18} /> Served
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            {filteredOrders.filter(o => o.status === 'Serving').length === 0 && (
                                                <div className="empty-column-state">No orders to serve</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'history' && (
                        <div className="orders-container history-container">
                            <div className="history-header">
                                <h2>Served Order History</h2>
                                <p>Review completed tables and dispatched culinary items</p>
                            </div>
                            <div className="history-grid">
                                {servedOrders.map(order => {
                                    const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);
                                    return (
                                        <div key={order.id} className="history-ticket-card">
                                            <div className="history-card-header">
                                                <div className="ticket-header-left">
                                                    <strong className="order-code-badge" title={order.id}>#{formatOrderId(order.id)}</strong>
                                                </div>
                                                <div className="ticket-header-center">
                                                    <div className={`pro-table-badge ${getTableThemeClass(order.table)} history-table-badge`}>
                                                        <span className="table-live-ring"></span>
                                                        <span className="table-prefix">TBL</span>
                                                        <span className="table-number-val">{order.table}</span>
                                                    </div>
                                                </div>
                                                <div className="ticket-header-right">
                                                    <div className="pro-time-badge history-served-time">
                                                        <Clock size={12} className="time-clock-icon" />
                                                        <span className="time-text-val">{order.servedAt || order.time || 'Just Now'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="history-card-body">
                                                <div className="total-items-heading">
                                                    <span>Dispatched Items ({totalQty})</span>
                                                </div>
                                                <div className="history-item-list">
                                                    {order.items.map((item, idx) => (
                                                        <div key={idx} className="history-item-row">
                                                            <span className="qty-dot">{item.qty}x</span>
                                                            <span className="name-text">{item.name}</span>
                                                            {renderSpiceTag(item.spiceLevel)}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="history-card-footer">
                                                <div className="served-status-hero">
                                                    <CheckCircle2 size={20} />
                                                    <span>DELIVERED & SERVED</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {servedOrders.length === 0 && (
                                    <div className="empty-column-state">No orders served yet in this session</div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'analytics' && (
                        <div className="orders-container analytics-container">
                            <div className="analytics-header">
                                <h2>Popularity Analytics</h2>
                                <p>Real-time insights on the kitchen's most popular ordered food items</p>
                            </div>
                            <div className="analytics-card">
                                <div className="analytics-grid-list">
                                    {ANALYTICS_DATA.map((item, idx) => (
                                        <div key={idx} className="analytics-item-card">
                                            <div className="analytics-item-info">
                                                <span className="analytics-item-name">{item.name}</span>
                                                <span className="analytics-badge" style={{ backgroundColor: item.color + '12', color: item.color, border: `1.5px solid ${item.color}33` }}>
                                                    {item.label}
                                                </span>
                                            </div>
                                            <div className="analytics-item-progress-row">
                                                <div className="progress-bar-bg">
                                                    <div className="progress-bar-fill" style={{ width: `${item.percentage}%`, backgroundColor: item.color }}></div>
                                                </div>
                                                <span className="analytics-order-count"><strong>{item.count}</strong> orders</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default ChefDashboard;
