import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Star,
    Clock,
    MapPin,
    Award,
    Sparkles,
    Send,
    CheckCircle2,
    UtensilsCrossed,
    ShieldCheck
} from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
import logo from '../assets/logo.svg';
import './About.css';

const RATING_LABELS = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent!'
};

const QUICK_TAGS = [
    'Food Taste',
    'Quick Service',
    'Fresh & Hot',
    'Cleanliness',
    'Value for Money'
];

const DEFAULT_REVIEWS = [
    {
        id: 'seed-1',
        name: 'Ananya R.',
        rating: 5,
        tags: ['Food Taste', 'Fresh & Hot'],
        comment: 'Crispy Masala Dosa and piping hot sambar! Super easy table ordering.',
        dateLabel: 'Recently'
    },
    {
        id: 'seed-2',
        name: 'Karthik M.',
        rating: 5,
        tags: ['Quick Service'],
        comment: 'Loved choosing Spicy level for the Chicken Biryani right from the cart.',
        dateLabel: 'Recently'
    }
];

const About = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user')) || { name: 'Guest', email: '' };

    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [selectedTags, setSelectedTags] = useState([]);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [reviews, setReviews] = useState(() => {
        const saved = JSON.parse(localStorage.getItem('restaurantReviews') || '[]');
        return saved.length > 0 ? saved : DEFAULT_REVIEWS;
    });

    useEffect(() => {
        const loadReviews = async () => {
            try {
                const q = query(collection(db, 'ratings'), orderBy('createdAtMs', 'desc'));
                const snap = await getDocs(q);
                if (!snap.empty) {
                    const cloudReviews = snap.docs.map(d => ({
                        id: d.id,
                        ...d.data()
                    }));
                    setReviews(cloudReviews);
                    localStorage.setItem('restaurantReviews', JSON.stringify(cloudReviews));
                }
            } catch {
                // Keep local/default reviews when offline
            }
        };
        loadReviews();
    }, []);

    const toggleTag = (tag) => {
        setSelectedTags(prev =>
            prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
        );
    };

    const handleSubmitRating = async (e) => {
        e.preventDefault();
        if (rating === 0 || submitting) return;

        setSubmitting(true);
        const newReview = {
            name: user.name || 'Guest',
            email: user.email || '',
            rating,
            tags: selectedTags,
            comment: comment.trim(),
            dateLabel: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            createdAtMs: Date.now()
        };

        try {
            const docRef = await addDoc(collection(db, 'ratings'), {
                ...newReview,
                createdAt: serverTimestamp()
            });
            newReview.id = docRef.id;
        } catch {
            newReview.id = `local-${Date.now()}`;
        }

        const updated = [newReview, ...reviews];
        setReviews(updated);
        localStorage.setItem('restaurantReviews', JSON.stringify(updated));

        setSubmitting(false);
        setSubmitted(true);
        setRating(0);
        setHoverRating(0);
        setSelectedTags([]);
        setComment('');

        setTimeout(() => setSubmitted(false), 3500);
    };

    const totalReviews = reviews.length;
    const avgRating = totalReviews > 0
        ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalReviews).toFixed(1)
        : '4.9';

    const activeDisplayRating = hoverRating || rating;

    return (
        <div className="page about-page animate-fade-in">
            <header className="page-header">
                <button onClick={() => navigate(-1)} className="back-btn" aria-label="Go back">
                    <ArrowLeft size={22} />
                </button>
                <h2 className="header-title">About & Ratings</h2>
                <div style={{ width: 40 }} />
            </header>

            {/* Brand Hero Card */}
            <div className="about-hero-card">
                <div className="about-logo-wrap">
                    <img src={logo} alt="Friends Restaurant Logo" className="about-logo-img" />
                </div>
                <div className="about-hero-badge">
                    <Sparkles size={12} />
                    <span>Scan • Order • Enjoy</span>
                </div>
                <h1 className="about-brand-title">Friends Restaurant</h1>
                <p className="about-brand-desc">
                    Serving authentic South Indian tiffins, signature Andhra meals, aromatic biryanis, and freshly crafted dishes straight to your table.
                </p>

                <div className="about-highlights-grid">
                    <div className="about-highlight-pill">
                        <UtensilsCrossed size={15} />
                        <span>Fresh Kitchen</span>
                    </div>
                    <div className="about-highlight-pill">
                        <Clock size={15} />
                        <span>7 AM – 11 PM</span>
                    </div>
                    <div className="about-highlight-pill">
                        <ShieldCheck size={15} />
                        <span>100% Hygienic</span>
                    </div>
                </div>

                <div className="about-meta-row">
                    <div className="about-meta-item">
                        <MapPin size={14} />
                        <span>Smart QR Table Dining & Instant Kitchen KDS</span>
                    </div>
                    <div className="about-rating-chip">
                        <Star size={14} fill="#F59E0B" color="#F59E0B" />
                        <span><strong>{avgRating}</strong> ({totalReviews} reviews)</span>
                    </div>
                </div>
            </div>

            {/* Interactive Rating Card */}
            <div className="rating-card">
                <div className="rating-card-header">
                    <div>
                        <h3>Rate Your Experience</h3>
                        <p>Your feedback helps our kitchen serve you better</p>
                    </div>
                    <div className="rating-award-icon">
                        <Award size={20} />
                    </div>
                </div>

                {submitted && (
                    <div className="rating-success-banner">
                        <CheckCircle2 size={18} />
                        <span>Thank you! Your rating has been submitted.</span>
                    </div>
                )}

                <form onSubmit={handleSubmitRating} className="rating-form">
                    <div className="stars-picker" role="radiogroup" aria-label="Select star rating">
                        {[1, 2, 3, 4, 5].map((starVal) => {
                            const isFilled = starVal <= activeDisplayRating;
                            return (
                                <button
                                    key={starVal}
                                    type="button"
                                    className={`star-btn ${isFilled ? 'filled' : ''}`}
                                    onMouseEnter={() => setHoverRating(starVal)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => setRating(starVal)}
                                    aria-label={`Rate ${starVal} out of 5`}
                                >
                                    <Star
                                        size={30}
                                        fill={isFilled ? '#F59E0B' : 'none'}
                                        color={isFilled ? '#F59E0B' : '#CBD5E1'}
                                        strokeWidth={2}
                                    />
                                </button>
                            );
                        })}
                    </div>

                    <div className="rating-mood-label">
                        {activeDisplayRating > 0
                            ? `${activeDisplayRating}/5 — ${RATING_LABELS[activeDisplayRating]}`
                            : 'Tap a star to rate'}
                    </div>

                    <div className="rating-tags-wrap">
                        {QUICK_TAGS.map((tag) => {
                            const active = selectedTags.includes(tag);
                            return (
                                <button
                                    key={tag}
                                    type="button"
                                    className={`rating-tag-chip ${active ? 'active' : ''}`}
                                    onClick={() => toggleTag(tag)}
                                >
                                    {tag}
                                </button>
                            );
                        })}
                    </div>

                    <textarea
                        className="rating-textarea"
                        rows="3"
                        placeholder="Share what you liked (optional)..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />

                    <button
                        type="submit"
                        className="rating-submit-btn"
                        disabled={rating === 0 || submitting}
                    >
                        <Send size={16} />
                        <span>{submitting ? 'Submitting...' : 'Submit Rating'}</span>
                    </button>
                </form>
            </div>

            {/* Recent Reviews List */}
            <div className="reviews-section">
                <div className="reviews-header">
                    <h3>Guest Reviews</h3>
                    <span>{totalReviews} total</span>
                </div>

                <div className="reviews-list">
                    {reviews.slice(0, 6).map((rev, idx) => (
                        <div key={rev.id || idx} className="review-item-card">
                            <div className="review-top">
                                <div className="review-user">
                                    <span className="review-avatar">
                                        {(rev.name || 'G').charAt(0).toUpperCase()}
                                    </span>
                                    <div>
                                        <strong>{rev.name || 'Guest'}</strong>
                                        <span className="review-date">{rev.dateLabel || 'Recently'}</span>
                                    </div>
                                </div>
                                <div className="review-stars-badge">
                                    <Star size={12} fill="#F59E0B" color="#F59E0B" />
                                    <span>{rev.rating}.0</span>
                                </div>
                            </div>

                            {rev.tags && rev.tags.length > 0 && (
                                <div className="review-tags-row">
                                    {rev.tags.map((t, i) => (
                                        <span key={i} className="review-mini-tag">{t}</span>
                                    ))}
                                </div>
                            )}

                            {rev.comment && <p className="review-comment">{rev.comment}</p>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default About;
