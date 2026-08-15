import React, { useEffect } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import SmoothScroll from './components/SmoothScroll';
import Header from './components/Header';
import Hero from './components/Hero';
import Manifesto from './components/Manifesto';
import Marquee from './components/Marquee';
import BookingSystem from './components/BookingSystem';
import Pricing from './components/Pricing';
import Gallery from './components/Gallery';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AuthCallback from './pages/AuthCallback';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.withCredentials = true;

const Home = () => {
  useEffect(() => {
    axios.get(`${API}/`).catch(() => {});
  }, []);

  return (
    <>
      <Header />
      <main className="bg-black text-white">
        <Hero />
        <Marquee />
        <Manifesto />
        <BookingSystem />
        <Pricing />
        <Gallery />
        <Testimonials />
        <Contact />
        <Footer />
      </main>
    </>
  );
};

function AppRouter() {
  const location = useLocation();
  // Auth callback detection — hash-based, synchronous
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/admin"
        element={
          <>
            <Header />
            <AdminDashboard />
          </>
        }
      />
      <Route path="/admin/login" element={<AdminLogin />} />
    </Routes>
  );
}

function App() {
  return (
    <SmoothScroll>
      <div className="App">
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </div>
    </SmoothScroll>
  );
}

export default App;
