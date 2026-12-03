import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Send, Plus, Star } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { getChatbotReply } from '../utils/chatbotEngine';
import './FoodChatbot.css';

const AnimatedBotIcon = ({ size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="bot-svg-face"
    aria-hidden="true"
  >
    {/* Antenna */}
    <line x1="32" y1="14" x2="32" y2="7" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
    <circle cx="32" cy="6" r="3.5" fill="#7DD3FC" className="bot-antenna-tip" />

    {/* Side Ears */}
    <rect x="7" y="27" width="5" height="14" rx="2.5" fill="#BAE6FD" />
    <rect x="52" y="27" width="5" height="14" rx="2.5" fill="#BAE6FD" />

    {/* Head Shell */}
    <rect x="12" y="14" width="40" height="36" rx="14" fill="#FFFFFF" />
    <rect x="12" y="14" width="40" height="36" rx="14" stroke="#BAE6FD" strokeWidth="2" />

    {/* Dark Glossy Visor */}
    <rect x="17" y="21" width="30" height="19" rx="8" fill="#0F172A" />

    {/* Animated Blinking + Rotating Eyes */}
    <g className="bot-eyes-blink">
      {/* Left Eye Socket & Rotating Pupil */}
      <circle cx="25.5" cy="30.5" r="4.6" fill="#0284C7" fillOpacity="0.35" />
      <g className="bot-eye-orbit">
        <circle cx="25.5" cy="30.5" r="3.2" fill="#38BDF8" />
        <circle cx="26.5" cy="29.4" r="1.15" fill="#FFFFFF" />
      </g>

      {/* Right Eye Socket & Rotating Pupil */}
      <circle cx="38.5" cy="30.5" r="4.6" fill="#0284C7" fillOpacity="0.35" />
      <g className="bot-eye-orbit">
        <circle cx="38.5" cy="30.5" r="3.2" fill="#38BDF8" />
        <circle cx="39.5" cy="29.4" r="1.15" fill="#FFFFFF" />
      </g>
    </g>

    {/* Friendly Smile */}
    <path d="M26 44.5C28.5 46.8 35.5 46.8 38 44.5" stroke="#0077F6" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const ALLOWED_ROUTES = [
  '/home',
  '/homebooking',
  '/home-booking',
  '/menu',
  '/cart',
  '/profile',
  '/product',
  '/your-orders',
  '/about'
];

const FLOATING_CART_HIDDEN_ROUTES = ['/cart', '/tracking', '/', '/splash', '/login', '/terms'];

const STARTER_CHIPS = [
  'Most delicious food?',
  'Best tiffin items',
  'I have ₹400, what can I get?',
  'Veg items under ₹200',
  'Spicy recommendations'
];

const INITIAL_MESSAGES = [
  {
    id: 'welcome-msg',
    sender: 'bot',
    text: "Hi! 👋 I'm your **Friends Kitchen Assistant**.\nAsk me for our **most delicious dishes**, **tiffin favorites**, or tell me your **budget** (like *\"I have only ₹400\"*)!",
    items: [],
    suggestions: STARTER_CHIPS
  }
];

const FoodChatbot = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { addToCart, totalItems, vegOnly } = useCart();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const messagesEndRef = useRef(null);

  const isVisibleOnRoute = ALLOWED_ROUTES.some((route) => pathname.startsWith(route));
  const isFloatingCartVisible = totalItems > 0 && !FLOATING_CART_HIDDEN_ROUTES.includes(pathname);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isVisibleOnRoute) return null;

  const sendMessage = (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query
    };

    const reply = getChatbotReply(query, vegOnly);
    const botMsg = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      items: reply.items || [],
      suggestions: reply.suggestions || []
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (textToSend === undefined) {
      setInput('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const renderFormattedText = (text) => {
    // Simple bold (**text**) and italic (*text*) safe React rendering without dangerouslySetInnerHTML
    return text.split('\n').map((line, lineIdx) => {
      const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
      return (
        <p key={lineIdx} className="bot-text-line">
          {parts.map((part, idx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={idx}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('*') && part.endsWith('*')) {
              return <em key={idx}>{part.slice(1, -1)}</em>;
            }
            return <span key={idx}>{part}</span>;
          })}
        </p>
      );
    });
  };

  return (
    <div className="chatbot-portal">
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          className={`chatbot-fab ${isFloatingCartVisible ? 'above-cart' : ''}`}
          onClick={() => setIsOpen(true)}
          aria-label="Open Food Assistant Chat"
        >
          <span className="chatbot-fab-pulse" />
          <AnimatedBotIcon size={36} />
        </button>
      )}

      {/* Slide-Up Chat Window */}
      {isOpen && (
        <div className="chatbot-backdrop" onClick={() => setIsOpen(false)}>
          <div
            className="chatbot-window"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Friends Kitchen Food Assistant"
          >
            {/* Header */}
            <div className="chatbot-header">
              <div className="chatbot-header-left">
                <div className="chatbot-avatar">
                  <AnimatedBotIcon size={28} />
                </div>
                <div>
                  <h3>Menu Assistant</h3>
                  <span className="chatbot-status">
                    <span className="chatbot-online-dot" />
                    Instant Dish & Budget Guide
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="chatbot-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="chatbot-messages">
              {messages.map((msg) => (
                <div key={msg.id} className={`chat-bubble-wrap ${msg.sender}`}>
                  <div className={`chat-bubble ${msg.sender}`}>
                    {renderFormattedText(msg.text)}
                  </div>

                  {/* Recommended Dish Cards */}
                  {msg.items && msg.items.length > 0 && (
                    <div className="chat-items-list">
                      {msg.items.map((item) => (
                        <div
                          key={item.id}
                          className="chat-dish-card"
                          onClick={() => {
                            setIsOpen(false);
                            navigate(`/product/${item.id}`);
                          }}
                        >
                          <img src={item.image} alt={item.name} className="chat-dish-img" />
                          <div className="chat-dish-info">
                            <div className="chat-dish-title-row">
                              <span className={`chat-veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
                              <h4>{item.name}</h4>
                            </div>
                            <div className="chat-dish-meta">
                              <span className="chat-dish-price">₹{item.price}</span>
                              <span className="chat-dish-rating">
                                <Star size={11} fill="#F59E0B" color="#F59E0B" />
                                {item.rating}
                              </span>
                              <span className="chat-dish-time">{item.time}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="chat-add-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item);
                            }}
                            aria-label={`Add ${item.name} to cart`}
                          >
                            <Plus size={14} />
                            <span>Add</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick Prompt Suggestions */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="chat-suggestions-row">
                      {msg.suggestions.map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="chat-suggestion-chip"
                          onClick={() => sendMessage(chip)}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form className="chatbot-input-bar" onSubmit={handleSubmit}>
              <input
                type="text"
                className="chatbot-input"
                placeholder="Ask e.g. 'I have 400rs' or 'Most tasty tiffin'..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button
                type="submit"
                className="chatbot-send-btn"
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodChatbot;
