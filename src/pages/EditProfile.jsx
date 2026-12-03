import React, { useState } from 'react';
import { ArrowLeft, User, Mail, Calendar, Smartphone, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './EditProfile.css';

const EditProfile = () => {
    const navigate = useNavigate();
    // In a real app, this would come from an API/Context
    const [userData, setUserData] = useState(
        JSON.parse(localStorage.getItem('user')) || {
            name: 'Guest User',
            email: 'guest@example.com',
            mobile: '+91 9876543210',
            dob: '2000-01-01',
            gender: 'Male'
        }
    );

    const [showPhotoOptions, setShowPhotoOptions] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        // Save logic here (e.g., API call)
        localStorage.setItem('user', JSON.stringify(userData));
        navigate(-1); // Go back
    };

    return (
        <div className="page-container edit-profile-page animate-fade-in">
            <header className="page-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    <ArrowLeft size={22} />
                </button>
                <h2 className="header-title">Edit Profile</h2>
                <div style={{ width: 40 }} />
            </header>

            <div className="profile-photo-section">
                <div className="large-avatar">
                    {userData.name.charAt(0).toUpperCase()}
                </div>
                <button
                    className="change-photo-btn"
                    onClick={() => setShowPhotoOptions(true)}
                >
                    Change Photo
                </button>
            </div>

            {/* Photo Action Sheet Overlay */}
            {showPhotoOptions && (
                <div className="photo-options-overlay animate-fade-in" onClick={() => setShowPhotoOptions(false)}>
                    <div className="photo-options-sheet slide-up" onClick={e => e.stopPropagation()}>
                        <h3>Change Profile Photo</h3>
                        <button className="option-btn">
                            Choose from Gallery
                        </button>
                        <button className="option-btn">
                            Take Photo
                        </button>
                        <button className="option-btn cancel" onClick={() => setShowPhotoOptions(false)}>
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            <form className="edit-form" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                <div className="form-group">
                    <label>Full Name</label>
                    <div className="input-wrapper">
                        <User size={20} className="input-icon icon-name" />
                        <input
                            type="text"
                            name="name"
                            value={userData.name}
                            onChange={handleChange}
                            className="form-input"
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label>Email</label>
                    <div className="input-wrapper">
                        <Mail size={20} className="input-icon icon-email" />
                        <input
                            type="email"
                            name="email"
                            value={userData.email}
                            onChange={handleChange}
                            className="form-input"
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label>Mobile Number</label>
                    <div className="input-wrapper">
                        <Smartphone size={20} className="input-icon icon-mobile" />
                        <input
                            type="tel"
                            name="mobile"
                            value={userData.mobile}
                            onChange={handleChange}
                            className="form-input"
                        />
                    </div>
                </div>

                <div className="row-group">
                    <div className="form-group half">
                        <label>Date of Birth</label>
                        <div className="input-wrapper">
                            <Calendar size={20} className="input-icon icon-dob" />
                            <input
                                type="date"
                                name="dob"
                                value={userData.dob}
                                onChange={handleChange}
                                className="form-input"
                            />
                        </div>
                    </div>
                    <div className="form-group half">
                        <label>Gender</label>
                        <div className="input-wrapper select-wrapper">
                            <select
                                name="gender"
                                value={userData.gender}
                                onChange={handleChange}
                                className="form-input"
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>
                </div>

                <button type="submit" className="btn-primary full-width update-btn">
                    Update Profile
                </button>
            </form>
        </div>
    );
};

export default EditProfile;
