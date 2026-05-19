import { motion } from "framer-motion";
import { useMemo } from "react";

const SHARD_COLS = 5;
const SHARD_ROWS = 7;

const EASE = [0.4, 0, 0.8, 1];

function generateShards() {
  const shards = [];
  for (let row = 0; row < SHARD_ROWS; row++) {
    for (let col = 0; col < SHARD_COLS; col++) {
      const cx = (col / SHARD_COLS) * 100 + 100 / SHARD_COLS / 2;
      const cy = (row / SHARD_ROWS) * 100 + 100 / SHARD_ROWS / 2;

      // Scatter direction: away from center-bottom
      const dx = (cx - 50) * (0.8 + Math.random() * 1.2);
      const dy = (cy - 80) * (0.5 + Math.random() * 1.5);

      // Irregular polygon clip for a jagged shard look
      const jitter = () => Math.round(Math.random() * 14 - 7);
      const x1 = (col / SHARD_COLS) * 100 + jitter();
      const y1 = (row / SHARD_ROWS) * 100 + jitter();
      const x2 = ((col + 1) / SHARD_COLS) * 100 + jitter();
      const y2 = y1;
      const x3 = x2 + jitter();
      const y3 = ((row + 1) / SHARD_ROWS) * 100 + jitter();
      const x4 = x1 + jitter();
      const y4 = y3;

      shards.push({
        id: `${row}-${col}`,
        clip: `polygon(${x1}% ${y1}%, ${x2}% ${y2}%, ${x3}% ${y3}%, ${x4}% ${y4}%)`,
        dx,
        dy,
        rotate: (Math.random() - 0.5) * 160,
        delay: 0.02 * (row + col) + Math.random() * 0.06,
        duration: 0.38 + Math.random() * 0.22,
        isLast: row === SHARD_ROWS - 1 && col === SHARD_COLS - 1,
      });
    }
  }
  return shards;
}

function Shatter({ children, onComplete }) {
  const shards = useMemo(() => generateShards(), []);

  return (
    <>
      {shards.map((s) => (
        <motion.div
          key={s.id}
          style={{
            position: "absolute",
            inset: 0,
            clipPath: s.clip,
            willChange: "transform, opacity",
          }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
          animate={{
            x: s.dx,
            y: s.dy,
            rotate: s.rotate,
            opacity: 0,
            scale: 0.6,
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            ease: EASE,
          }}
          onAnimationComplete={s.isLast ? onComplete : undefined}
        >
          <div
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
          >
            {children}
          </div>
        </motion.div>
      ))}
    </>
  );
}

export default Shatter;
