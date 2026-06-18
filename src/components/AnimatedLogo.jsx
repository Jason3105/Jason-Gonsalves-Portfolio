import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RING_COLORS = [
  "#ec4899", // pink
  "#10b981", // emerald
  "#f59e0b", // amber
  "#84cc16", // lime green
  "#ef4444", // red
  "#f97316", // orange
  "#8b5cf6", // violet
  "#3b82f6", // blue
  "#06b6d4", // cyan
  "#a855f7", // purple
  "#14b8a6", // teal
];

// Helper to get random particles for the pop effect
const generateParticles = (color) => {
  return Array.from({ length: 12 }).map((_, i) => {
    const angle = (i / 12) * 360 + (Math.random() * 20 - 10);
    const distance = 30 + Math.random() * 30; // how far they fly
    const size = 3 + Math.random() * 5; // size of particles
    return {
      id: Math.random().toString(),
      angle,
      distance,
      size,
      color,
      shape: Math.random() > 0.4 ? 'circle' : 'star'
    };
  });
};

// SVG for a small star particle
const Star = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
  </svg>
);

export default function AnimatedLogo() {
  const [colorIndex, setColorIndex] = useState(0);
  const [particles, setParticles] = useState([]);
  const [isHovered, setIsHovered] = useState(false);
  const [ringActive, setRingActive] = useState(false);

  const handleClick = useCallback(() => {
    const nextIndex = (colorIndex + 1) % RING_COLORS.length;
    setColorIndex(nextIndex);

    // Keep ring active for mobile taps
    setRingActive(true);

    // Fire confetti particles
    const color = RING_COLORS[nextIndex];
    setParticles(generateParticles(color));

    // Clear particles and reset click-ring after delay
    setTimeout(() => {
      setParticles([]);
      setRingActive(false);
    }, 800);
  }, [colorIndex]);

  const currentRingColor = RING_COLORS[colorIndex];

  return (
    <div
      className="animated-logo-container"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setIsHovered(false)}
      onTouchCancel={() => setIsHovered(false)}
    >
      {/* Particles Layer */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{
              x: '-50%',
              y: '-50%',
              scale: 0,
              opacity: 1,
              rotate: 0
            }}
            animate={{
              x: `calc(-50% + ${Math.cos(p.angle * Math.PI / 180) * p.distance}px)`,
              y: `calc(-50% + ${Math.sin(p.angle * Math.PI / 180) * p.distance}px)`,
              scale: 1.2,
              opacity: 0,
              rotate: 180
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              pointerEvents: 'none',
              zIndex: 10
            }}
          >
            {p.shape === 'star' ? (
              <Star size={p.size} color={p.color} />
            ) : (
              <div
                style={{
                  width: p.size,
                  height: p.size,
                  borderRadius: '50%',
                  backgroundColor: p.color
                }}
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Ring — sits on container, NOT inside button, so it's not clipped */}
      <motion.div
        className="animated-logo-ring"
        style={{ '--ring-color': currentRingColor }}
        initial={false}
        animate={{ opacity: isHovered || ringActive ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      />

      {/* Main Logo Button — overflow:hidden clips image to circle */}
      <button
        className="animated-logo-btn"
        onClick={handleClick}
        aria-label="Interactive logo"
      >
        <motion.img
          src="/profile.png"
          alt="Profile Logo"
          className="animated-logo-img"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9, rotate: -8 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
        />
      </button>
    </div>
  );
}
