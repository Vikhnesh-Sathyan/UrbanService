import React, { lazy, Suspense, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaCheckCircle } from "react-icons/fa";

import "../../styles/Hero.css";

// Three.js is heavy, so it loads after the text has already rendered
const HeroScene = lazy(() => import("./HeroScene"));

function Hero() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);

  // Subtle 3D tilt of the text block that follows the cursor
  const handleMove = useCallback((e) => {
    const section = sectionRef.current;
    const content = contentRef.current;
    if (!section || !content) return;

    const rect = section.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    content.style.setProperty("--rx", `${(-ny * 4).toFixed(2)}deg`);
    content.style.setProperty("--ry", `${(nx * 6).toFixed(2)}deg`);
  }, []);

  const handleLeave = useCallback(() => {
    const content = contentRef.current;
    if (!content) return;
    content.style.setProperty("--rx", "0deg");
    content.style.setProperty("--ry", "0deg");
  }, []);

  return (
    <section
      className="hero-section"
      ref={sectionRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* Full-section 3D background */}
      <div className="hero-3d-bg" aria-hidden="true">
        <Suspense fallback={null}>
          <HeroScene eventSource={sectionRef} />
        </Suspense>
      </div>

      <div className="hero-container">
        {/* Left Content */}
        <div className="hero-content" ref={contentRef}>
          <div className="hero-badge">
            <FaCheckCircle />
            Trusted Local Services
          </div>

          <h1>
            Trusted Services.
            <br />
            <span>Right at Your Doorstep.</span>
          </h1>

          <p>
            Find reliable local professionals for your everyday needs.
            From plumbing and electrical work to beauty and home services,
            UrbanServices makes booking simple.
          </p>

          <div className="hero-buttons">
            <Link to="/user/services" className="hero-primary-btn">
              Explore Services
              <FaArrowRight />
            </Link>

            <Link to="/register" className="hero-secondary-btn">
              Become a Provider
            </Link>
          </div>

          <div className="hero-features">
            <div>
              <FaCheckCircle />
              Verified Professionals
            </div>
            <div>
              <FaCheckCircle />
              Easy Booking
            </div>
            <div>
              <FaCheckCircle />
              Secure Payment
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;