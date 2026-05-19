import { motion } from "framer-motion";

const HORIZONTAL_TEAR_POINTS = [
  [0, 50], [5, 47], [10, 53], [15, 49], [20, 54], [25, 48],
  [30, 52], [35, 46], [40, 53], [45, 50], [50, 47], [55, 54],
  [60, 49], [65, 52], [70, 47], [75, 53], [80, 50], [85, 46],
  [90, 53], [95, 49], [100, 51],
];

const VERTICAL_TEAR_POINTS = [
  [50, 0], [47, 5], [53, 10], [49, 15], [54, 20], [48, 25],
  [52, 30], [46, 35], [53, 40], [50, 45], [47, 50], [54, 55],
  [49, 60], [52, 65], [47, 70], [53, 75], [50, 80], [46, 85],
  [53, 90], [49, 95], [51, 100],
];

const pts = (arr) => arr.map(([x, y]) => `${x}% ${y}%`).join(", ");

const getClips = (direction) => {
  if (direction === "vertical") {
    return {
      first: `polygon(0% 0%, 0% 100%, ${pts([...VERTICAL_TEAR_POINTS].reverse())})`,
      second: `polygon(${pts(VERTICAL_TEAR_POINTS)}, 100% 100%, 100% 0%)`,
    };
  }
  return {
    first: `polygon(0% 0%, 100% 0%, ${pts([...HORIZONTAL_TEAR_POINTS].reverse())})`,
    second: `polygon(${pts(HORIZONTAL_TEAR_POINTS)}, 100% 100%, 0% 100%)`,
  };
};

const EASE = [0.2, 0.65, 0.35, 1];

function PaperTear({ children, onComplete, direction = "horizontal" }) {
  const clips = getClips(direction);
  const isVert = direction === "vertical";

  return (
    <>
      <motion.div
        className="paper-tear-piece"
        style={{ clipPath: clips.first }}
        initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
        animate={
          isVert
            ? { x: -120, y: -280, rotate: -12, opacity: 0 }
            : { x: -420, y: -75, rotate: -22, opacity: 0 }
        }
        transition={{ duration: 0.44, ease: EASE }}
      >
        <div className="swipe-card-snapshot">{children}</div>
      </motion.div>

      <motion.div
        className="paper-tear-piece"
        style={{ clipPath: clips.second }}
        initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
        animate={
          isVert
            ? { x: 120, y: 320, rotate: 12, opacity: 0 }
            : { x: -340, y: 72, rotate: 16, opacity: 0 }
        }
        transition={{ duration: 0.5, ease: EASE }}
        onAnimationComplete={onComplete}
      >
        <div className="swipe-card-snapshot">{children}</div>
      </motion.div>
    </>
  );
}

export default PaperTear;
