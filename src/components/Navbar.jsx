import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './Navbar.css';

const HomeIcon = ({ active }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? 'var(--primary)' : '#BBBBBB'} strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
);

const MenuIcon = ({ active }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? 'var(--primary)' : '#BBBBBB'} strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
    </svg>
);

const CartIcon = ({ active }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? 'var(--primary)' : '#BBBBBB'} strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
);

const ProfileIcon = ({ active }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? 'var(--primary)' : '#BBBBBB'} strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);

const Navbar = () => {
    const { totalItems } = useCart();
    const location = useLocation();

    const isHomeBookingPath = location.pathname === '/homebooking' || location.pathname === '/home-booking';
    const isCustomerHomePath = location.pathname === '/home';
    const storedHome = localStorage.getItem('homeRoute');

    let homeTarget = '/home';
    if (isHomeBookingPath) {
        homeTarget = '/homebooking';
    } else if (isCustomerHomePath) {
        homeTarget = '/home';
    } else if (storedHome === '/homebooking' || storedHome === '/home-booking') {
        homeTarget = '/homebooking';
    } else {
        homeTarget = '/home';
    }

    const isHomeActive = isHomeBookingPath || isCustomerHomePath;

    return (
        <nav className="bottom-nav">

            <NavLink
                to={homeTarget}
                className={() => isHomeActive ? 'nav-tab active' : 'nav-tab'}
            >
                <div className="nav-icon-wrap">
                    <HomeIcon active={isHomeActive} />
                </div>
                <span className="nav-label">Home</span>
            </NavLink>

            <NavLink to="/menu" className={({ isActive }) => isActive ? 'nav-tab active' : 'nav-tab'}>
                {({ isActive }) => (
                    <>
                        <div className="nav-icon-wrap">
                            <MenuIcon active={isActive} />
                        </div>
                        <span className="nav-label">Menu</span>
                    </>
                )}
            </NavLink>

            <NavLink to="/cart" className={({ isActive }) => isActive ? 'nav-tab active' : 'nav-tab'}>
                {({ isActive }) => (
                    <>
                        <div className="nav-icon-wrap" style={{ position: 'relative' }}>
                            <CartIcon active={isActive} />
                            {totalItems > 0 && (
                                <span className="cart-badge">{totalItems}</span>
                            )}
                        </div>
                        <span className="nav-label">Cart</span>
                    </>
                )}
            </NavLink>

            <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-tab active' : 'nav-tab'}>
                {({ isActive }) => (
                    <>
                        <div className="nav-icon-wrap">
                            <ProfileIcon active={isActive} />
                        </div>
                        <span className="nav-label">Profile</span>
                    </>
                )}
            </NavLink>

        </nav>
    );
};

export default Navbar;
