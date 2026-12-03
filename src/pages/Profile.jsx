import React from 'react';
import { User, Clock, Heart, LogOut, ChevronRight, Moon, Sun, Leaf, CreditCard, Bell, MessageSquare, Info, ArrowLeft, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';

const Section = ({ title, children }) => (
    <div className="profile-section">
        <h3 className="section-title">{title}</h3>
        <div className="section-card">
            {children}
        </div>
    </div>
);

const MenuItem = ({ icon, label, action, isToggle, toggleState, toggleAction, iconClass }) => (
    <div className="menu-item" onClick={action}>
        <div className="menu-left">
            <div className={`icon-box ${iconClass || ''}`}>{icon}</div>
            <span>{label}</span>
        </div>
        {isToggle ? (
            <div
                className={`toggle-switch ${toggleState ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); toggleAction(); }}
            >
                <div className="toggle-thumb"></div>
            </div>
        ) : (
            <ChevronRight size={16} className="arrow" />
        )}
    </div>
);

const Profile = () => {
    const navigate = useNavigate();
    const { vegOnly, toggleVegOnly } = useCart();
    const { isDarkMode, toggleTheme } = useTheme();
    const user = JSON.parse(localStorage.getItem('user')) || { name: 'Guest User', email: 'guest@example.com' };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="page profile-page animate-fade-in">
            <header className="page-header">
                <button
                    onClick={() => navigate(-1)}
                    className="back-btn"
                >
                    <ArrowLeft size={22} />
                </button>
                <h2 className="header-title">Profile</h2>
                <div style={{ width: 40 }} />
            </header>

            {/* User Info Section */}
            <div className="user-card" onClick={() => navigate('/edit-profile')}>
                <div className="user-avatar">
                    {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="user-details">
                    <div className="user-name-wrapper">
                        <h2>{user.name}</h2>
                        <span className="premium-badge">
                            <Award size={12} fill="currentColor" /> Pro
                        </span>
                    </div>
                    <span className="user-membership">Gold Foodie Member</span>
                    <p className="edit-profile-link">Edit Profile <ChevronRight size={14} /></p>
                </div>
            </div>

            {/* Preferences */}
            <Section title="Preferences">
                <MenuItem icon={<Heart size={20} />} label="Favorites" iconClass="icon-fav" />
                <MenuItem
                    icon={<Leaf size={20} />}
                    label="Veg Mode"
                    isToggle={true}
                    toggleState={vegOnly}
                    toggleAction={toggleVegOnly}
                    iconClass="icon-veg"
                />
                <MenuItem
                    icon={isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                    label={isDarkMode ? "Dark Mode" : "Light Mode"}
                    isToggle={true}
                    toggleState={isDarkMode}
                    toggleAction={toggleTheme}
                    iconClass={isDarkMode ? "icon-dark" : "icon-light"}
                />
            </Section>



            <Section title="Food Delivery">
                <MenuItem icon={<Clock size={20} />} label="Your Orders" iconClass="icon-orders" action={() => navigate('/your-orders')} />
                <MenuItem icon={<CreditCard size={20} />} label="Payment Methods" iconClass="icon-payment" />
                <MenuItem icon={<Bell size={20} />} label="Notifications" iconClass="icon-notif" />
            </Section>

            {/* More */}
            <Section title="More">
                <MenuItem icon={<MessageSquare size={20} />} label="Your Feedback" iconClass="icon-feedback" action={() => navigate('/about')} />
                <MenuItem icon={<Info size={20} />} label="About & Ratings" iconClass="icon-about" action={() => navigate('/about')} />
                <div className="menu-item logout" onClick={handleLogout}>
                    <div className="menu-left">
                        <div className="icon-box"><LogOut size={20} /></div>
                        <span>Log Out</span>
                    </div>
                </div>
            </Section>

            <div className="spacer-bottom"></div>
        </div>
    );
};

export default Profile;
