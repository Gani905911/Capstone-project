import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MENU_ITEMS, { CATEGORIES } from '../data/menu';
import ProductCard from '../components/ProductCard';
import { Search, X, ArrowLeft } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import './Menu.css';

const Menu = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const [menuItems, setMenuItems] = useState([]);

    const [activeCategory, setActiveCategory] = useState(
        searchParams.get('category') || CATEGORIES[0].id
    );
    const [searchQuery, setSearchQuery] = useState(
        searchParams.get('search') || ''
    );

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "menu"));
                if (querySnapshot.empty) {
                    console.log("Seeding menu collection to Firestore...");
                    for (const item of MENU_ITEMS) {
                        await addDoc(collection(db, "menu"), item);
                    }
                    setMenuItems(MENU_ITEMS);
                } else {
                    const items = querySnapshot.docs.map(doc => ({
                        firebaseId: doc.id,
                        ...doc.data()
                    }));
                    setMenuItems(items);
                }
            } catch (err) {
                console.error("Error fetching Firestore menu, falling back to static:", err);
                setMenuItems(MENU_ITEMS);
            }
        };
        fetchMenu();
    }, []);

    useEffect(() => {
        const cat = searchParams.get('category');
        const query = searchParams.get('search');
        if (cat) setActiveCategory(cat);
        if (query !== null) setSearchQuery(query);
    }, [searchParams]);

    const handleCategoryClick = (id) => {
        setActiveCategory(id);
        setSearchParams(prev => { prev.set('category', id); return prev; });
    };

    const handleSearchChange = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        setSearchParams(prev => {
            if (query) prev.set('search', query);
            else prev.delete('search');
            return prev;
        });
    };

    const clearSearch = () => {
        setSearchQuery('');
        setSearchParams(prev => { prev.delete('search'); return prev; });
    };

    const filteredItems = menuItems.filter(item => {
        if (searchQuery) {
            return (
                item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        return item.category === activeCategory;
    });

    const [placeholder, setPlaceholder] = useState("");

    useEffect(() => {
        const phrase = "Search dishes...";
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

    return (
        <div className="page menu-page animate-fade-in">

            {/* Top Header */}
            <div className="menu-top-bar">
                <button className="back-arrow-btn" onClick={() => navigate(localStorage.getItem('homeRoute') || '/home')}>
                    <ArrowLeft size={22} />
                </button>
                <h1 className="menu-page-title">Our Menu</h1>
            </div>

            {/* Search Bar */}
            <div className="menu-search-box">
                <Search size={18} color="#0EA5E9" />
                <input
                    type="text"
                    placeholder={placeholder}
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="menu-search-input"
                />
                {searchQuery && (
                    <X size={18} color="#BDBDBD" onClick={clearSearch} style={{ cursor: 'pointer' }} />
                )}
            </div>

            {/* Category Tabs */}
            <div className="menu-tabs-wrap">
                <div className="menu-tabs no-scrollbar">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            className={`menu-tab-btn ${activeCategory === cat.id ? 'active' : ''}`}
                            onClick={() => handleCategoryClick(cat.id)}
                        >
                            <span>{cat.icon}</span>
                            {cat.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Items Grid */}
            <div className="menu-items-grid">
                {filteredItems.length > 0 ? (
                    filteredItems.map((item, index) => (
                        <ProductCard key={item.id} product={item} index={index} />
                    ))
                ) : (
                    <div className="menu-no-results">
                        <p>No items found for "{searchQuery}"</p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default Menu;
