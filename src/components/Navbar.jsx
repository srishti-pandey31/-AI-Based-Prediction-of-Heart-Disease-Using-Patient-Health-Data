import React, { useState, useEffect } from 'react';
import { Activity } from 'lucide-react';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <a href="/" className="logo">
          <Activity size={28} color="#00d4b8" />
          Cardio<span>AI</span>
        </a>
        <div className="nav-links">
          <a href="#about" className="nav-link">About</a>
          <a href="#technology" className="nav-link">Technology</a>
          <a href="#how-it-works" className="nav-link">Process</a>
          <button className="nav-btn" onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })}>
            Try Analysis
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
