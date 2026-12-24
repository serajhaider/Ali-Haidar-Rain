import React, { useEffect, useRef, useState, forwardRef } from 'react';

interface AssistantMascotProps {
  size?: number;
  className?: string;
  onClick?: () => void;
  'aria-label'?: string;
  showGreeting?: boolean;
  greetingText?: string;
  onGreetingDismiss?: () => void;
  reducedMotion?: boolean;
}

export const AssistantMascot = forwardRef<HTMLButtonElement, AssistantMascotProps>(
  ({
    size = 68,
    className = '',
    onClick,
    'aria-label': ariaLabel = 'Open health assistant',
    showGreeting = false,
    greetingText = 'Hi there! 👋',
    onGreetingDismiss,
    reducedMotion = false,
  }, forwardedRef) => {
  const isInteractive = typeof onClick === 'function';
  const [greetingVisible, setGreetingVisible] = useState(showGreeting);
  const [waveAnimation, setWaveAnimation] = useState(false);
  const [floatAnimation, setFloatAnimation] = useState(false);
  const greetingTimeoutRef = useRef<number | null>(null);
  const waveTimeoutRef = useRef<number | null>(null);
  const floatTimeoutRef = useRef<number | null>(null);
  const mascotRef = useRef<SVGSVGElement>(null);
  const greetingRef = useRef<HTMLDivElement>(null);

  // Handle reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => {
      setFloatAnimation(!e.matches);
    };
    setFloatAnimation(!mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Initialize greeting animation
  useEffect(() => {
    if (showGreeting && !reducedMotion) {
      setGreetingVisible(true);
      // Start floating animation
      floatTimeoutRef.current = window.setTimeout(() => {
        setFloatAnimation(true);
      }, 100);

      // Start wave animation after a brief delay
      waveTimeoutRef.current = window.setTimeout(() => {
        setWaveAnimation(true);
      }, 500);

      // Auto-dismiss after 4 seconds
      greetingTimeoutRef.current = window.setTimeout(() => {
        dismissGreeting();
      }, 4000);
    } else if (showGreeting && reducedMotion) {
      setGreetingVisible(true);
      greetingTimeoutRef.current = window.setTimeout(() => {
        dismissGreeting();
      }, 4000);
    }

    return () => {
      if (greetingTimeoutRef.current) window.clearTimeout(greetingTimeoutRef.current);
      if (waveTimeoutRef.current) window.clearTimeout(waveTimeoutRef.current);
      if (floatTimeoutRef.current) window.clearTimeout(floatTimeoutRef.current);
    };
  }, [showGreeting, reducedMotion]);

  const dismissGreeting = () => {
    setGreetingVisible(false);
    setWaveAnimation(false);
    setFloatAnimation(false);
    onGreetingDismiss?.();
  };

  const handleClick = (e: React.MouseEvent) => {
    if (greetingVisible) {
      e.stopPropagation();
      dismissGreeting();
      onClick?.();
    } else {
      onClick?.();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && greetingVisible) {
      dismissGreeting();
    } else if ((e.key === 'Enter' || e.key === ' ') && !greetingVisible) {
      e.preventDefault();
      onClick?.();
    }
  };

  const renderContent = () => (
    <>
      {/* Greeting Bubble */}
      {greetingVisible && (
        <div
          ref={greetingRef}
          className="assistant-greeting-bubble"
          role="status"
          aria-live="polite"
        >
          <span className="assistant-greeting-text">{greetingText}</span>
          <span className="assistant-greeting-tail" aria-hidden="true" />
        </div>
      )}

      {/* Robot Mascot */}
      <svg
        ref={mascotRef}
        className={`assistant-mascot-svg ${floatAnimation ? 'assistant-float' : ''} ${waveAnimation ? 'assistant-wave' : ''} ${reducedMotion ? 'assistant-reduced-motion' : ''}`}
        viewBox="0 0 240 240"
        width={size}
        height={size}
        role="img"
        aria-labelledby="aaTitle"
        aria-hidden={true}
        style={{ width: size, height: size, display: 'block', pointerEvents: 'none' }}
      >
        <title id="aaTitle">Dr. Ali's assistant with two blinking cyan eyes</title>
        <style>{`
          @keyframes aliBlink {
            0%,10%,13.3%,62%,65.3%,100% {transform:scale(1)}
            11.3%,63.3% {transform:scale(1.08,.095)}
          }
          @keyframes aliGlance {
            0%,9%,72%,100% {transform:translate(0,0)}
            15%,65% {transform:translate(-5px,-3px)}
          }
          @keyframes aliFloat {
            0%,100% {transform:translateY(0)}
            50% {transform:translateY(-3px)}
          }
          @keyframes aliWave {
            0%,100% {transform:rotate(0deg)}
            25% {transform:rotate(15deg)}
            75% {transform:rotate(-15deg)}
          }
          @media (prefers-reduced-motion:no-preference) {
            .aliLids { transform-box:fill-box; transform-origin:center; animation:aliBlink 7.2s ease-in-out infinite }
            .aliEyes { animation:aliGlance 7.2s ease-in-out infinite }
          }
          .assistant-float .aliEyes { animation: aliGlance 7.2s ease-in-out infinite, aliFloat 3s ease-in-out infinite; }
          .assistant-wave .aliWave { animation: aliWave 0.8s ease-in-out 2; transform-origin: bottom center; }
        `}</style>
        <defs>
          <radialGradient id="aaPearl" cx="34%" cy="19%" r="85%">
            <stop stop-color="#fff"/><stop offset=".44" stop-color="#f9fdff"/><stop offset=".72" stop-color="#e7eef8"/><stop offset=".88" stop-color="#bfcee4"/><stop offset=".96" stop-color="#a2b5d0"/><stop offset="1" stop-color="#dceaff"/>
          </radialGradient>
          <linearGradient id="aaEdge" x2=".26" y2="1">
            <stop stop-color="#fff"/><stop offset=".7" stop-color="#dce6f3"/><stop offset="1" stop-color="#879dbe"/>
          </linearGradient>
          <linearGradient id="aaTrim" x2=".33" y2="1">
            <stop stop-color="#92a4bd"/><stop offset=".18" stop-color="#dce8f4"/><stop offset=".52" stop-color="#afc2da"/><stop offset=".8" stop-color="#f8fdff"/><stop offset="1" stop-color="#fff"/>
          </linearGradient>
          <linearGradient id="aaRim" x1="0" y1="0" x2=".25" y2="1">
            <stop stop-color="#061026"/><stop offset=".46" stop-color="#101f33"/><stop offset=".83" stop-color="#344a68"/><stop offset="1" stop-color="#142944"/>
          </linearGradient>
          <radialGradient id="aaGlass" cx=".43" cy=".23" r=".75">
            <stop stop-color="#174265"/><stop offset=".4" stop-color="#0a2845"/><stop offset=".8" stop-color="#061528"/><stop offset="1" stop-color="#020917"/>
          </radialGradient>
          <linearGradient id="aaReflection" x1=".2" y1="0" x2=".45" y2=".9">
            <stop stop-color="#e3f9ff" stop-opacity=".47"/><stop offset=".5" stop-color="#abdff8" stop-opacity=".13"/><stop offset="1" stop-color="#97dcff" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="aaIce" x1=".34" y1="0" x2=".56" y2="1">
            <stop stop-color="#9fffff"/><stop offset=".26" stop-color="#3ffaff"/><stop offset=".74" stop-color="#07ceff"/><stop offset="1" stop-color="#009fff"/>
          </linearGradient>
          <linearGradient id="aaGold" x1="0" y1="0" x2=".54" y2=".93">
            <stop stop-color="#915119"/><stop offset=".32" stop-color="#f1c66f"/><stop offset=".63" stop-color="#ffebaf"/><stop offset="1" stop-color="#ba7924"/>
          </linearGradient>
          <linearGradient id="aaSide" x1=".1" y1="0" x2=".9" y2=".6">
            <stop stop-color="#3e67a3"/><stop offset=".6" stop-color="#19395f"/><stop offset="1" stop-color="#0a1d40"/>
          </linearGradient>
          <filter id="aaGlow" x="-80%" y="-80%" width="260%" height="260%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="7"/></filter>
          <filter id="aaSoft" x="-30%" y="-40%" width="160%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
          <path id="aaScreen" d="M22 114C20 154 53 178 105 177C157 176 191 151 190 104C189 57 158 30 110 29C60 28 24 62 22 114Z"/>
        </defs>
        <g transform="rotate(9 120 120)">
          <circle cx="120" cy="120" r="109" fill="url(#aaPearl)" stroke="url(#aaEdge)" stroke-width="2"/>
          <path d="M28 68C49 29 88 12 129 14C168 16 191 31 207 57C185 33 145 23 113 24C77 24 47 43 28 68Z" fill="#fff" opacity=".92"/>
          <path d="M68 201C99 219 145 222 187 192C168 215 115 239 68 201Z" fill="#fff" opacity=".48"/>
          <use href="#aaScreen" transform="translate(1 4)" stroke="#839cba" stroke-width="10" opacity=".5" filter="url(#aaSoft)"/>
          <use href="#aaScreen" fill="url(#aaRim)" stroke="url(#aaTrim)" stroke-width="9"/>
          <use href="#aaScreen" fill="url(#aaRim)" stroke="#0f2039" stroke-width="1"/>
          <use href="#aaScreen" transform="translate(5 5) scale(.953)" fill="url(#aaGlass)" stroke="#030c1b" stroke-width="2"/>
          <path d="M31 103C41 53 77 33 114 35C155 37 176 60 182 87C149 60 99 66 66 83C44 94 30 129 31 103Z" fill="url(#aaReflection)"/>
          <path d="M49 70Q75 35 121 39" stroke="url(#aaReflection)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
          <path d="M177 91Q189 139 147 157Q173 129 177 91Z" fill="#66c2f4" opacity=".1"/>
          <g className="aliEyes">
            <g className="aliLids">
              <g filter="url(#aaGlow)" fill="#00cdff" opacity=".72">
                <rect x="56" y="79" width="25" height="51" rx="12.5"/>
                <rect x="114" y="79" width="25" height="51" rx="12.5"/>
              </g>
              <g fill="url(#aaIce)">
                <rect x="56" y="79" width="25" height="51" rx="12.5"/>
                <rect x="114" y="79" width="25" height="51" rx="12.5"/>
              </g>
            </g>
          </g>
          <g className="aliWave" transform="rotate(-1 213 118)">
            <ellipse cx="213" cy="119" rx="19" ry="32" fill="#748fb2" opacity=".6" filter="url(#aaSoft)"/>
            <ellipse cx="213" cy="115" rx="19" ry="31" fill="url(#aaTrim)" stroke="#f8fcff" stroke-width="1.5"/>
            <ellipse cx="217" cy="115" rx="16.8" ry="28" fill="url(#aaGold)"/>
            <ellipse cx="218" cy="115" rx="15" ry="25.4" fill="url(#aaSide)"/>
            <path d="M218 104V126M211 115H225" stroke="#f1f9ff" stroke-width="5" stroke-linecap="round"/>
          </g>
        </g>
      </svg>
    </>
  );

  return (
    <>
      {isInteractive ? (
        <button
          ref={forwardedRef}
          className={`assistant-mascot-wrapper ${className}`}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          aria-label={ariaLabel}
          aria-expanded={showGreeting}
          type="button"
        >
          {renderContent()}
        </button>
      ) : (
        <div
          ref={forwardedRef as React.RefObject<HTMLDivElement>}
          className={`assistant-mascot-wrapper ${className}`}
          aria-hidden="true"
        >
          {renderContent()}
        </div>
      )}
    </>
  );
});

export default AssistantMascot;