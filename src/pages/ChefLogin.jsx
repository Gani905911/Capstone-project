import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat, Lock, User, ArrowRight } from 'lucide-react';
import './ChefLogin.css';

const ChefLogin = () => {
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState({ id: '', password: '' });
    const [error, setError] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        // Simple demo login
        if (credentials.id === 'CHEF01' && credentials.password === 'kitchen123') {
            navigate('/chef-dashboard');
        } else {
            setError('Invalid Culinary Credentials. Access Denied.');
        }
    };

    return (
        <div className="chef-login-page">
            <div className="chef-login-overlay"></div>
            <div className="chef-login-container animate-fade-in">
                <div className="chef-login-card">
                    <div className="chef-brand-section">
                        <div className="chef-logo-glow">
                            <ChefHat size={48} color="#FF7043" />
                        </div>
                        <h1>Culinary Portal</h1>
                        <p>FIE Administrative Access</p>
                    </div>

                    <form className="chef-login-form" onSubmit={handleLogin}>
                        <div className="chef-input-group">
                            <label>Chef ID</label>
                            <div className="chef-input-wrapper">
                                <User size={18} />
                                <input
                                    type="text"
                                    placeholder="Enter Chef Identity"
                                    value={credentials.id}
                                    onChange={(e) => setCredentials({ ...credentials, id: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="chef-input-group">
                            <label>Passcode</label>
                            <div className="chef-input-wrapper">
                                <Lock size={18} />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={credentials.password}
                                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        {error && <div className="chef-error-msg">{error}</div>}

                        <button type="submit" className="chef-auth-btn">
                            Initialize Session <ArrowRight size={18} />
                        </button>
                    </form>

                    <div className="chef-login-footer">
                        <p>© 2026 FIE Kitchen Management System</p>
                        <span className="secure-tag">SES - High Security Area</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChefLogin;
