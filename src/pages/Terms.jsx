import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ScrollText, ShieldCheck, AlertCircle } from 'lucide-react';
import './Terms.css';

const Terms = () => {
    const navigate = useNavigate();

    return (
        <div className="page-container terms-page animate-fade-in">
            <header className="terms-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    <ArrowLeft size={24} />
                </button>
                <h2>Terms & Conditions</h2>
            </header>

            <div className="terms-content">
                <div className="terms-intro">
                    <ShieldCheck size={48} className="intro-icon" />
                    <p>Welcome to our QR-based digital food ordering system. By using this service, you agree to the following terms and conditions. Please read them carefully.</p>
                </div>

                <div className="terms-section">
                    <h3>1️⃣ Service Usage</h3>
                    <ul>
                        <li>This platform is designed for ordering food within the restaurant by scanning the table QR code.</li>
                        <li>Users must provide accurate information while signing up or placing orders.</li>
                        <li>Misuse of the system or providing false details is not allowed.</li>
                    </ul>
                </div>

                <div className="terms-section">
                    <h3>2️⃣ Orders</h3>
                    <ul>
                        <li>Once an order is placed, it will be sent directly to the kitchen for preparation.</li>
                        <li>Orders cannot be cancelled after preparation has started.</li>
                        <li>Availability of menu items may change without notice.</li>
                    </ul>
                </div>

                <div className="terms-section">
                    <h3>3️⃣ Pricing & Payment</h3>
                    <ul>
                        <li>All prices displayed are inclusive of applicable charges unless mentioned otherwise.</li>
                        <li>Payment must be completed through the available payment options or as instructed by the restaurant.</li>
                        <li>The restaurant reserves the right to modify prices at any time.</li>
                    </ul>
                </div>

                <div className="terms-section">
                    <h3>4️⃣ Table Responsibility</h3>
                    <ul>
                        <li>Orders are associated with the table number scanned through the QR code.</li>
                        <li>Customers must ensure they are ordering from the correct table.</li>
                    </ul>
                </div>

                <div className="terms-section">
                    <h3>5️⃣ User Conduct</h3>
                    <p>Users agree not to:</p>
                    <ul>
                        <li>Place fake or prank orders</li>
                        <li>Attempt to disrupt or damage the system</li>
                        <li>Use the platform for any illegal activity</li>
                    </ul>
                </div>

                <div className="terms-section">
                    <h3>6️⃣ Allergies & Food Information</h3>
                    <div className="warning-box">
                        <AlertCircle size={20} />
                        <p>Customers are responsible for checking ingredients and informing staff about allergies. The restaurant is not responsible for reactions caused by undisclosed allergies.</p>
                    </div>
                </div>

                <div className="terms-section">
                    <h3>7️⃣ Service Availability</h3>
                    <ul>
                        <li>The system may be temporarily unavailable due to maintenance or technical issues.</li>
                        <li>The restaurant is not responsible for delays caused by technical failures.</li>
                    </ul>
                </div>

                <div className="terms-section">
                    <h3>8️⃣ Privacy</h3>
                    <ul>
                        <li>Basic user information (name, email, phone number) is collected only for order processing and service improvement.</li>
                        <li>Personal information will not be shared with third parties without consent.</li>
                    </ul>
                </div>

                <div className="terms-section">
                    <h3>9️⃣ Changes to Terms</h3>
                    <ul>
                        <li>These terms may be updated at any time.</li>
                        <li>Continued use of the service means you accept the updated terms.</li>
                    </ul>
                </div>

                <div className="terms-section last-section">
                    <h3>🔟 Contact</h3>
                    <p>For any issues or questions, please contact the restaurant staff directly.</p>
                </div>

                <button className="btn-primary full-width accept-btn" onClick={() => navigate(-1)}>
                    I Understand
                </button>
            </div>
        </div>
    );
};

export default Terms;
