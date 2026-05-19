import { motion, useMotionValue, useTransform } from "framer-motion";
import "./styles.css";

function SwipeCard({
  className = "",
  children,
  dragX,
  dragY,
  isTop,
  indicators = {},
  renderIndicator,
  perspective = false,
  ...props
}) {
  const fallbackX = useMotionValue(0);
  const fallbackY = useMotionValue(0);

  const activeDragX = isTop && dragX ? dragX : fallbackX;
  const activeDragY = isTop && dragY ? dragY : fallbackY;

  const likeOpacity = useTransform(activeDragX, [20, 100], [0, 1]);
  const nopeOpacity = useTransform(activeDragX, [-20, -100], [0, 1]);
  const superOpacity = useTransform(activeDragY, [-20, -100], [0, 1]);
  const skipOpacity = useTransform(activeDragY, [20, 100], [0, 1]);

  const {
    like = "LIKE",
    nope = "NOPE",
    super: superLabel = "SUPER",
    skip = "SKIP",
  } = indicators;

  const renderIndicatorInternal = (direction, label, opacity) => {
    if (renderIndicator) {
      return renderIndicator({ direction, label, opacity });
    }

    return (
      <motion.div
        className={`swipe-indicator swipe-indicator-${direction}`}
        style={{ opacity }}
      >
        {label}
      </motion.div>
    );
  };

  return (
    <motion.div
      className={`swipe-card ${perspective ? "swipe-card-3d-back" : ""} ${className}`}
      {...props}
    >
      {isTop && (
        <>
          {renderIndicatorInternal("like", like, likeOpacity)}
          {renderIndicatorInternal("nope", nope, nopeOpacity)}
          {renderIndicatorInternal("super", superLabel, superOpacity)}
          {renderIndicatorInternal("skip", skip, skipOpacity)}
        </>
      )}
      {children}
    </motion.div>
  );
}

export default SwipeCard;
