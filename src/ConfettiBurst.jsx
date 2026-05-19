import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

const COLORS = [
  "#22c55e", "#16a34a", "#4ade80",
  "#86efac", "#bbf7d0", "#ffffff",
  "#facc15", "#fbbf24",
];

const SHAPES = ["circle", "rect", "triangle"];

function randomBetween(a, b) {
  return a + Math.random() * (b - a);
}

function generateParticles(count = 60) {
  return Array.from({ length: count }, (_, i) => {
    const angle = randomBetween(0, 360);
    const speed = randomBetween(80, 280);
    const rad = (angle * Math.PI) / 180;
    return {
      id: i,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      x: Math.cos(rad) * speed,
      y: Math.sin(rad) * speed - randomBetween(40, 160), // bias upward
      rotate: randomBetween(-360, 360),
      scale: randomBetween(0.4, 1.2),
      size: randomBetween(6, 14),
      delay: randomBetween(0, 0.12),
      duration: randomBetween(0.55, 0.9),
    };
  });
}

function ParticleShape({ shape, size, color }) {
  if (shape === "circle") {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: color,
        }}
      />
    );
  }
  if (shape === "triangle") {
    return (
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: `${size / 2}px solid transparent`,
          borderRight: `${size / 2}px solid transparent`,
          borderBottom: `${size}px solid ${color}`,
        }}
      />
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size * 0.55,
        borderRadius: 2,
        background: color,
      }}
    />
  );
}

function ConfettiBurst({ onComplete }) {
  const particles = useRef(generateParticles(65));
  const completedRef = useRef(0);

  const handleComplete = () => {
    completedRef.current += 1;
    if (completedRef.current >= particles.current.length) {
      onComplete?.();
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 50,
        overflow: "hidden",
        borderRadius: "inherit",
      }}
    >
      {particles.current.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: "absolute",
            left: "50%",
            top: "45%",
            translateX: "-50%",
            translateY: "-50%",
          }}
          initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
          animate={{
            x: p.x,
            y: p.y,
            rotate: p.rotate,
            scale: [1, p.scale, 0],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.2, 0.8, 0.4, 1],
          }}
          onAnimationComplete={p.id === 0 ? handleComplete : undefined}
        >
          <ParticleShape shape={p.shape} size={p.size} color={p.color} />
        </motion.div>
      ))}
    </div>
  );
}

export default ConfettiBurst;
