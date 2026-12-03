import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Navbar from './components/Navbar';
import FoodChatbot from './components/FoodChatbot';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Tracking from './pages/Tracking';
import ProductDetail from './pages/ProductDetail';
import Splash from './pages/Splash';
import Terms from './pages/Terms';
import EditProfile from './pages/EditProfile';
import Payment from './pages/Payment';
import ChefLogin from './pages/ChefLogin';
import ChefDashboard from './pages/ChefDashboard';
import YourOrders from './pages/YourOrders';
import HomeBooking from './pages/HomeBooking';
import About from './pages/About';
import './index.css';

const NAV_PAGES = ['/home', '/homebooking', '/home-booking', '/menu', '/cart', '/profile', '/product', '/edit-profile', '/your-orders', '/about'];

function AppShell() {
  const { pathname } = useLocation();
  const showNav = NAV_PAGES.some(p => pathname.startsWith(p));

  return (
    <>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/splash" element={<Splash />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/homebooking" element={<HomeBooking />} />
        <Route path="/home-booking" element={<HomeBooking />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/tracking" element={<Tracking />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/payments" element={<Payment />} />
        <Route path="/cheflogin" element={<ChefLogin />} />
        <Route path="/chef-dashboard" element={<ChefDashboard />} />
        <Route path="/your-orders" element={<YourOrders />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <FoodChatbot />
      {showNav && <Navbar />}
    </>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
