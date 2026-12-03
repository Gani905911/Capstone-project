import React, { useState, useEffect } from 'react';
import { CheckCircle, Circle, ArrowLeft, Utensils } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import './Tracking.css';

const Tracking = () => {
    const navigate = useNavigate();
    const getIndexForStatus = (status) => {
        if (status === 'Accepted') return 1;
        if (status === 'Preparing') return 1;
        if (status === 'Prepared' || status === 'Serving') return 2;
        if (status === 'Served') return 3;
        return 0; // 'Order Placed'
    };

    const [statusIndex, setStatusIndex] = useState(() => {
        const activeOrderId = localStorage.getItem('activeOrderId');
        if (!activeOrderId || activeOrderId.startsWith('#')) {
            const initialStatus = localStorage.getItem('activeOrderStatus') || 'Order Placed';
            return getIndexForStatus(initialStatus);
        }
        return 0;
    });
    const steps = ['Order Placed', 'Accepted', 'Prepared', 'Served'];

    useEffect(() => {
        const activeOrderId = localStorage.getItem('activeOrderId');
        if (!activeOrderId || activeOrderId.startsWith('#')) {
            const interval = setInterval(() => {
                const currentStatus = localStorage.getItem('activeOrderStatus') || 'Order Placed';
                setStatusIndex(getIndexForStatus(currentStatus));
            }, 1000);

            return () => clearInterval(interval);
        }

        // Subscribe to real-time updates from Firestore for this specific order!
        const unsubscribe = onSnapshot(doc(db, "orders", activeOrderId), (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setStatusIndex(getIndexForStatus(data.status));
            }
        }, (err) => {
            console.error("Error listening to tracking status in Firestore:", err);
            
            // Fallback interval if Firestore listener fails during active order tracking
            const interval = setInterval(() => {
                const currentStatus = localStorage.getItem('activeOrderStatus') || 'Order Placed';
                setStatusIndex(getIndexForStatus(currentStatus));
            }, 1000);
            return () => clearInterval(interval);
        });

        return () => unsubscribe();
    }, []);

    const activeOrderId = localStorage.getItem('activeOrderId') || '';
    const displayId = activeOrderId.startsWith('#') ? activeOrderId : (activeOrderId ? `#${activeOrderId.substring(0, 8).toUpperCase()}` : '');

    return (
        <div className="page-container tracking-page animate-fade-in">
            <header className="tracking-header">
                <button onClick={() => navigate(localStorage.getItem('homeRoute') || '/home')} className="back-btn">
                    <ArrowLeft size={22} />
                </button>
                <h2>{displayId ? `Order ${displayId}` : 'Order Tracking'}</h2>
                <div style={{ width: 40 }} />
            </header>

            <div className="status-timeline">
                {steps.map((step, index) => (
                    <div key={index} className={`step-item ${index <= statusIndex ? 'active' : ''}`}>
                        <div className="step-line"></div>
                        <div className="step-icon">
                            {index <= statusIndex ? <CheckCircle size={20} style={{ color: '#10B981' }} /> : <Circle size={20} />}
                        </div>
                        <div className="step-content">
                            <h4>{step}</h4>
                            <p className="status-text">
                                {index <= statusIndex ? 'Completed' : 'Pending'}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="order-details-card">
                <div className="icon-bg"><Utensils size={32} /></div>
                <h3>Cooking with Love ❤️</h3>
                <p className="time-est">Estimated time: 12 mins</p>
                <p className="note">Our chefs are working on your delicious meal.</p>
                <button className="help-btn">Need Assistance?</button>
            </div>

            {statusIndex === steps.length - 1 && (
                <button className="btn-primary full-width" onClick={() => navigate(localStorage.getItem('homeRoute') || '/home')}>Order More</button>
            )}
        </div>
    );
};

export default Tracking;
