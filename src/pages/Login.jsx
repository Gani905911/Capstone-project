import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ChefHat, Utensils, ArrowRight } from 'lucide-react';
import { auth, db, googleProvider } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import './Login.css';

import logo from '../assets/logo.svg';

const Login = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [error, setError] = useState('');

    const clearSessionOrderState = () => {
        // Clean general order keys so a new user doesn't adopt prior user's tracking session
        localStorage.removeItem('activeOrderId');
        localStorage.removeItem('activeOrderStatus');
        localStorage.removeItem('tableNumber');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            clearSessionOrderState();

            if (isLogin) {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                
                // Try to load user profile name from Firestore 'users'
                let userName = '';
                try {
                    const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
                    if (userDoc.exists()) {
                        userName = userDoc.data().name;
                    }
                } catch (dbErr) {
                    console.warn("Could not load user profile from Firestore:", dbErr);
                }
                
                if (!userName) {
                    const localPart = email.split('@')[0];
                    userName = localPart.charAt(0).toUpperCase() + localPart.slice(1);
                }

                localStorage.setItem('user', JSON.stringify({ name: userName, email: userCredential.user.email, uid: userCredential.user.uid }));
                navigate('/home');
            } else {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const finalName = name || 'Guest';
                
                // Write user details (name, email, password) to Firestore 'users' collection
                await setDoc(doc(db, "users", userCredential.user.uid), {
                    uid: userCredential.user.uid,
                    name: finalName,
                    email: email,
                    password: password, // For administrative reference as requested
                    createdAt: new Date().toISOString()
                });

                localStorage.setItem('user', JSON.stringify({ name: finalName, email: userCredential.user.email, uid: userCredential.user.uid }));
                navigate('/home');
            }
        } catch (err) {
            setError(err.message.replace("Firebase: ", ""));
        }
    };

    const handleGoogleSignIn = async () => {
        setError('');
        setGoogleLoading(true);
        try {
            clearSessionOrderState();

            const result = await signInWithPopup(auth, googleProvider);
            const gUser = result.user;
            const fallbackName = gUser.displayName || (gUser.email ? gUser.email.split('@')[0] : 'Guest');

            let finalName = fallbackName;
            try {
                const userRef = doc(db, "users", gUser.uid);
                const userDoc = await getDoc(userRef);
                if (userDoc.exists() && userDoc.data().name) {
                    finalName = userDoc.data().name;
                } else {
                    await setDoc(userRef, {
                        uid: gUser.uid,
                        name: fallbackName,
                        email: gUser.email,
                        authProvider: 'google',
                        createdAt: new Date().toISOString()
                    }, { merge: true });
                }
            } catch (dbErr) {
                console.warn("Could not sync Google profile to Firestore:", dbErr);
            }

            localStorage.setItem('user', JSON.stringify({
                name: finalName,
                email: gUser.email,
                uid: gUser.uid,
                photoURL: gUser.photoURL || ''
            }));
            navigate('/home');
        } catch (err) {
            if (err.code === 'auth/popup-closed-by-user') {
                setError('');
            } else if (err.code === 'auth/popup-blocked') {
                setError('Popup was blocked by your browser. Please allow popups for this site and try again.');
            } else if (err.code === 'auth/account-exists-with-different-credential') {
                setError('An account already exists with this email using email and password.');
            } else if (err.code === 'auth/unauthorized-domain') {
                setError('This domain is not authorized in Firebase Authentication settings.');
            } else {
                setError(err.message.replace("Firebase: ", ""));
            }
        } finally {
            setGoogleLoading(false);
        }
    };

    return (
        <div className="login-container animate-fade-in">
            <div className="login-bg-animation" aria-hidden="true">
                {/* Soft ambient culinary glows */}
                <span className="bg-glow glow-1"></span>
                <span className="bg-glow glow-2"></span>

                {/* Rising aroma / steam ribbons */}
                <svg className="steam-svg steam-left" viewBox="0 0 120 320" fill="none">
                    <path d="M40 310 C15 245, 75 190, 42 125 C15 70, 68 35, 44 5" stroke="url(#steamGrad)" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M82 310 C55 250, 108 195, 78 135 C52 85, 96 42, 74 10" stroke="url(#steamGrad)" strokeWidth="2" strokeLinecap="round" />
                    <defs>
                        <linearGradient id="steamGrad" x1="0" y1="310" x2="0" y2="0" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0" />
                            <stop offset="45%" stopColor="#6EE7B7" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                </svg>

                <svg className="steam-svg steam-right" viewBox="0 0 120 320" fill="none">
                    <path d="M45 310 C20 245, 80 190, 48 125 C20 70, 72 35, 48 5" stroke="url(#steamGradR)" strokeWidth="2.5" strokeLinecap="round" />
                    <defs>
                        <linearGradient id="steamGradR" x1="0" y1="310" x2="0" y2="0" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0" />
                            <stop offset="50%" stopColor="#A7F3D0" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                </svg>

                {/* Minimalist fine-dining line-art badges */}
                <span className="culinary-motif motif-1"><ChefHat size={34} strokeWidth={1.5} /></span>
                <span className="culinary-motif motif-2"><Utensils size={30} strokeWidth={1.5} /></span>
                <span className="culinary-motif motif-3">
                    {/* Serving Cloche SVG */}
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 17h18" />
                        <path d="M5 17a7 7 0 0 1 14 0" />
                        <path d="M12 10V7" />
                        <circle cx="12" cy="6" r="1" />
                        <path d="M2 20h20" />
                    </svg>
                </span>
                <span className="culinary-motif motif-4">
                    {/* Hot Cup / Aroma SVG */}
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                        <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                        <line x1="6" y1="2" x2="6" y2="4" />
                        <line x1="10" y1="2" x2="10" y2="4" />
                        <line x1="14" y1="2" x2="14" y2="4" />
                    </svg>
                </span>

                {/* Subtle animated culinary waves at bottom */}
                <svg className="culinary-wave wave-back" viewBox="0 0 1440 220" preserveAspectRatio="none">
                    <path d="M0,128 C240,180 480,70 720,120 C960,170 1200,80 1440,130 L1440,220 L0,220 Z" />
                </svg>
                <svg className="culinary-wave wave-front" viewBox="0 0 1440 220" preserveAspectRatio="none">
                    <path d="M0,150 C320,90 620,195 960,135 C1180,95 1320,145 1440,120 L1440,220 L0,220 Z" />
                </svg>
            </div>
            <div className="login-card">
                <div className="login-header">
                    <img src={logo} alt="Friends Restaurant Logo" className="login-logo" />

                    <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
                    <p>{isLogin ? 'Your favorite food is waiting.' : 'Sign up to get started.'}</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && (
                        <div className="chef-error-msg" style={{ marginBottom: '14px', fontSize: '13px', color: '#EF4444', background: '#FEF2F2', padding: '10px', borderRadius: '8px', textAlign: 'center', border: '1px solid #FEE2E2' }}>
                            {error}
                        </div>
                    )}
                    {!isLogin && (
                        <div className="login-field-group">
                            <label htmlFor="login-name" className="login-field-label">Full Name</label>
                            <div className="login-input-box">
                                <User size={18} className="login-input-icon" />
                                <input
                                    id="login-name"
                                    type="text"
                                    placeholder="Full Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="input-field"
                                    required={!isLogin}
                                />
                            </div>
                        </div>
                    )}

                    <div className="login-field-group">
                        <label htmlFor="login-email" className="login-field-label">Email</label>
                        <div className="login-input-box">
                            <Mail size={18} className="login-input-icon" />
                            <input
                                id="login-email"
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field"
                                required
                            />
                        </div>
                    </div>

                    <div className="login-field-group">
                        <label htmlFor="login-password" className="login-field-label">Password</label>
                        <div className="login-input-box">
                            <Lock size={18} className="login-input-icon" />
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field"
                                required
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowPassword(prev => !prev)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {!isLogin && (
                        <div className="checkbox-container">
                            <input type="checkbox" id="terms" required />
                            <label htmlFor="terms">
                                I agree to the <span onClick={() => navigate('/terms')} className="terms-link">Terms & Conditions</span>
                            </label>
                        </div>
                    )}

                    <button type="submit" className="btn-primary login-submit-btn">
                        <Utensils size={17} className="login-btn-icon" />
                        <span>{isLogin ? 'Login' : 'Create Account'}</span>
                        <ArrowRight size={17} className="login-btn-arrow" />
                    </button>
                </form>

                <div className="auth-divider">
                    <span>or</span>
                </div>

                <button
                    type="button"
                    className="google-auth-btn"
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading}
                >
                    <svg className="google-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
                        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z" />
                        <path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10 0 12s.4 3.8 1.2 5.4l4-3.1z" />
                        <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c1-2.9 3.7-4.9 6.8-4.9z" />
                    </svg>
                    <span>{googleLoading ? 'Connecting...' : 'Continue with Google'}</span>
                </button>

                <div className="auth-toggle">
                    <p>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <span onClick={() => { setIsLogin(!isLogin); setError(''); }} className="toggle-link">
                            {isLogin ? 'Sign Up' : 'Log In'}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
