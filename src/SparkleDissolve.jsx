import { motion } from "framer-motion";
import { useMemo } from "react";

const SPARKLE_COLORS = [
  "#818cf8", "#a78bfa", "#c084fc",
  "#e879f9", "#f0abfc", "#ffffff",
  "#38bdf8", "#7dd3fc",
];

function generateSparkles(count = 48) {
  return Array.from({ length: count }, (_, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const baseX = (col / 7) * 100;
    const baseY = (row / 5) * 100;

    return {
      id: i,
      color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
      startX: baseX,
      startY: baseY,
      driftX: (Math.random() - 0.5) * 80,
      driftY: -40 - Math.random() * 120,
      size: 4 + Math.random() * 8,
      delay: Math.random() * 0.25,
      duration: 0.4 + Math.random() * 0.35,
      isLast: i === count - 1,
    };
  });
}

function SparkleParticle({ color, size }) {
  // Star shape using CSS clip-path
  return (
    <div
      style={{
        width: size,
        height: size,
        background: color,
        clipPath:
          "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
        filter: `drop-shadow(0 0 ${size / 2}px ${color})`,
      }}
    />
  );
}

function SparkleDissolve({ children, onComplete }) {
  const sparkles = useMemo(() => generateSparkles(48), []);

  return (
    <>
      {/* The card itself fades and scales down */}
      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          minHeight: 480,
          borderRadius: 24,
          background: "#ffffff",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        initial={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        animate={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
        transition={{ duration: 0.45, ease: [0.4, 0, 1, 1] }}
      >
        {children}
      </motion.div>

      {/* Sparkle particles layered on top */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 10,
          overflow: "hidden",
          borderRadius: 24,
        }}
      >
        {sparkles.map((s) => (
          <motion.div
            key={s.id}
            style={{
              position: "absolute",
              left: `${s.startX}%`,
              top: `${s.startY}%`,
              translateX: "-50%",
              translateY: "-50%",
            }}
            initial={{ opacity: 0, x: 0, y: 0, scale: 0, rotate: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              x: s.driftX,
              y: s.driftY,
              scale: [0, 1.4, 1, 0],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: s.duration,
              delay: s.delay,
              ease: [0.2, 0.8, 0.4, 1],
            }}
            onAnimationComplete={s.isLast ? onComplete : undefined}
          >
            <SparkleParticle color={s.color} size={s.size} />
          </motion.div>
        ))}
      </div>
    </>
  );
}

export default SparkleDissolve;
