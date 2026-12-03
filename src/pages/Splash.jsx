import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Splash.css';

const Splash = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => navigate('/login'), 2500);
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="splash-screen">
            <div className="logo-container">
                <div className="logo-icon">🔥</div>
                <h1 className="brand-name">Welcome</h1>
                <p className="tagline">Scan • Order • Enjoy</p>
            </div>
            <div className="loader-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    );
};

export default Splash;
