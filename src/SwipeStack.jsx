import {
  AnimatePresence,
  useMotionValue,
  useTransform,
} from "framer-motion";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import ConfettiBurst from "./ConfettiBurst";
import PaperTear from "./PaperTear";
import Shatter from "./Shatter";
import SparkleDissolve from "./SparkleDissolve";
import SwipeCard from "./SwipeCard";
import "./styles.css";

const DEFAULT_EMPTY = (
  <div className="swipe-empty-state">
    <p>No cards available.</p>
    <small>Try adding data or update the component props.</small>
  </div>
);

/**
 * Supported exit animations per direction:
 *   left:  "paperTear" (default) | "none"
 *   right: "confetti" (default) | "none"
 *   up:    "sparkle" (default) | "paperTear" | "none"
 *   down:  "shatter" (default) | "none"
 */
const DEFAULT_ANIMATIONS = {
  left: "paperTear",
  right: "confetti",
  up: "sparkle",
  down: "shatter",
};

const SwipeStack = forwardRef(function SwipeStack(
  {
    data = [],
    renderCard,
    renderIndicator,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onStackEmpty,
    onSwipeProgress,
    animations = {},
    config = {
      swipeThreshold: 100,
      velocityThreshold: 500,
      tearDuration: 700,
      physics: { stiffness: 300, damping: 30, mass: 0.8 },
    },
    theme = {
      maxVisible: 3,
      stackGap: 12,
      stackScale: 0.05,
      perspective: true,
      rotateIntensity: 0.08,
    },
    emptyState,
    indicators = {},
  },
  ref
) {
  const resolvedAnimations = { ...DEFAULT_ANIMATIONS, ...animations };
  const [cards, setCards] = useState(() =>
    data.map((item, index) => ({
      id: item.id ?? item.key ?? index,
      payload: item,
    }))
  );
  const [history, setHistory] = useState([]);
  const [exitDirection, setExitDirection] = useState("right");
  const [tearConfig, setTearConfig] = useState(null);
  const [confettiConfig, setConfettiConfig] = useState(null);
  const [shatterConfig, setShatterConfig] = useState(null);
  const [sparkleConfig, setSparkleConfig] = useState(null);
  const confettiTimerRef = useRef(null);
  const shatterTimerRef = useRef(null);
  const sparkleTimerRef = useRef(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Dynamic rotation based on theme
  const rotate = useTransform(
    x,
    [-400, 400],
    [-400 * theme.rotateIntensity, 400 * theme.rotateIntensity]
  );

  const renderCardRef = useRef(renderCard);
  renderCardRef.current = renderCard;

  const tearTimerRef = useRef(null);

  useEffect(() => {
    setCards(
      data.map((item, index) => ({
        id: item.id ?? item.key ?? index,
        payload: item,
      }))
    );
    setHistory([]);
  }, [data]);

  const onSwipeProgressRef = useRef(onSwipeProgress);
  onSwipeProgressRef.current = onSwipeProgress;

  // Expose progress to parent for custom animations
  useEffect(() => {
    return x.on("change", (latestX) => {
      onSwipeProgressRef.current?.({ x: latestX, y: y.get() });
    });
  }, [x, y]); // No longer depends on onSwipeProgress function reference

  useEffect(() => {
    if (cards.length === 0 && onStackEmpty) {
      onStackEmpty();
    }
  }, [cards.length, onStackEmpty]);

  useEffect(() => () => {
    clearTimeout(tearTimerRef.current);
    clearTimeout(confettiTimerRef.current);
    clearTimeout(shatterTimerRef.current);
    clearTimeout(sparkleTimerRef.current);
  }, []);

  const visibleCards = useMemo(
    () => cards.slice(0, Math.max(0, theme.maxVisible)),
    [cards, theme.maxVisible]
  );

  const removeTopCard = useCallback(
    (direction, card) => {
      setHistory((h) => [card, ...h]);
      setCards((prev) => prev.slice(1));
      x.set(0);
      y.set(0);

      const snapshot = renderCardRef.current(card.payload);
      setExitDirection(direction);

      if (direction === "left") {
        const anim = resolvedAnimations.left;
        if (anim === "paperTear") {
          clearTimeout(tearTimerRef.current);
          setTearConfig({ content: snapshot, direction: "horizontal" });
          tearTimerRef.current = setTimeout(
            () => setTearConfig(null),
            config.tearDuration
          );
        }
        onSwipeLeft?.(card.payload);
      } else if (direction === "up") {
        const anim = resolvedAnimations.up;
        if (anim === "paperTear") {
          clearTimeout(tearTimerRef.current);
          setTearConfig({ content: snapshot, direction: "vertical" });
          tearTimerRef.current = setTimeout(
            () => setTearConfig(null),
            config.tearDuration
          );
        } else if (anim === "sparkle") {
          clearTimeout(sparkleTimerRef.current);
          setSparkleConfig({ content: snapshot });
          sparkleTimerRef.current = setTimeout(
            () => setSparkleConfig(null),
            config.tearDuration + 200
          );
        }
        onSwipeUp?.(card.payload);
      } else if (direction === "right") {
        const anim = resolvedAnimations.right;
        if (anim === "confetti") {
          clearTimeout(confettiTimerRef.current);
          setConfettiConfig({ content: snapshot });
          confettiTimerRef.current = setTimeout(
            () => setConfettiConfig(null),
            config.tearDuration + 300
          );
        }
        onSwipeRight?.(card.payload);
      } else if (direction === "down") {
        const anim = resolvedAnimations.down;
        if (anim === "shatter") {
          clearTimeout(shatterTimerRef.current);
          setShatterConfig({ content: snapshot });
          shatterTimerRef.current = setTimeout(
            () => setShatterConfig(null),
            config.tearDuration + 100
          );
        }
        onSwipeDown?.(card.payload);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [x, y, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, config.tearDuration, resolvedAnimations.left, resolvedAnimations.right, resolvedAnimations.up, resolvedAnimations.down]
  );

  const handleDragEnd = useCallback(
    (info, card) => {
      const { offset, velocity } = info;
      const isHorizontal = Math.abs(offset.x) > Math.abs(offset.y);

      if (isHorizontal) {
        const aboveOffset = Math.abs(offset.x) >= config.swipeThreshold;
        const aboveVelocity = Math.abs(velocity.x) >= config.velocityThreshold;
        if (aboveOffset || aboveVelocity) {
          removeTopCard(offset.x > 0 ? "right" : "left", card);
        }
      } else {
        const aboveOffset = Math.abs(offset.y) >= config.swipeThreshold;
        const aboveVelocity = Math.abs(velocity.y) >= config.velocityThreshold;
        if (aboveOffset || aboveVelocity) {
          removeTopCard(offset.y > 0 ? "down" : "up", card);
        }
      }
    },
    [config.swipeThreshold, config.velocityThreshold, removeTopCard]
  );

  useImperativeHandle(
    ref,
    () => ({
      swipeLeft() {
        if (!cards.length) return;
        removeTopCard("left", cards[0]);
      },
      swipeRight() {
        if (!cards.length) return;
        removeTopCard("right", cards[0]);
      },
      swipeUp() {
        if (!cards.length) return;
        removeTopCard("up", cards[0]);
      },
      swipeDown() {
        if (!cards.length) return;
        removeTopCard("down", cards[0]);
      },
      restoreCard() {
        if (!history.length) return;
        const [last, ...rest] = history;
        setHistory(rest);
        setCards((prev) => [last, ...prev]);
        x.set(0);
        y.set(0);
      },
      reset(newData = []) {
        setCards(
          newData.map((item, index) => ({
            id: item.id ?? item.key ?? index,
            payload: item,
          }))
        );
        setHistory([]);
        x.set(0);
        y.set(0);
      },
    }),
    [cards, history, removeTopCard, x, y]
  );

  if (!cards.length) return emptyState || DEFAULT_EMPTY;

  const stackCards = [...visibleCards].reverse();

  return (
    <div
      className={`swipe-stack-container ${theme.perspective ? "swipe-stack-3d" : ""}`}
    >
      <div className="swipe-stack">
        <AnimatePresence>
          {stackCards.map((card, reverseIndex) => {
            const index = visibleCards.length - reverseIndex - 1;
            const isTop = index === 0;

            const stackOffset = index * theme.stackGap;
            const scale = 1 - index * theme.stackScale;

            const rotateX = theme.perspective ? index * -4 : 0;
            const translateZ = theme.perspective ? index * -30 : 0;

            return (
              <SwipeCard
                key={card.id}
                isTop={isTop}
                dragX={isTop ? x : undefined}
                dragY={isTop ? y : undefined}
                indicators={indicators}
                renderIndicator={renderIndicator}
                perspective={theme.perspective}
                className={isTop ? "swipe-card-top" : "swipe-card-back"}
                style={{
                  zIndex: 20 - index,
                  x: isTop ? x : 0,
                  y: isTop ? y : stackOffset,
                  rotate: isTop ? rotate : 0,
                  rotateX: isTop ? 0 : rotateX,
                  z: isTop ? 0 : translateZ,
                  scale: isTop ? 1 : scale,
                }}
                drag={isTop ? true : false}
                dragConstraints={isTop ? { left: 0, right: 0, top: 0, bottom: 0 } : undefined}
                dragElastic={isTop ? 0.12 : undefined}
                onDragEnd={
                  isTop ? (_, info) => handleDragEnd(info, card) : undefined
                }
                whileTap={isTop ? { scale: 1.02 } : undefined}
                initial={{
                  opacity: 0,
                  scale: scale - 0.05,
                  y: stackOffset + 14,
                }}
                animate={{
                  opacity: 1,
                  y: isTop ? 0 : stackOffset,
                  scale: isTop ? 1 : scale,
                  rotateX: isTop ? 0 : rotateX,
                  z: isTop ? 0 : translateZ,
                }}
                exit={
                  isTop
                    ? exitDirection === "right"
                      ? { x: 520, opacity: 0, rotate: 28 }
                      : exitDirection === "down"
                        ? { y: 600, opacity: 0, scale: 0.9 }
                        : { opacity: 0, transition: { duration: 0 } }
                    : undefined
                }
                transition={config.physics}
              >
                {renderCard(card.payload)}
              </SwipeCard>
            );
          })}
        </AnimatePresence>

        {tearConfig && (
          <div className="swipe-stack-tear-overlay">
            <PaperTear
              direction={tearConfig.direction}
              onComplete={() => setTearConfig(null)}
            >
              {tearConfig.content}
            </PaperTear>
          </div>
        )}

        {confettiConfig && (
          <div className="swipe-stack-tear-overlay">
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
              {confettiConfig.content}
            </div>
            <ConfettiBurst onComplete={() => setConfettiConfig(null)} />
          </div>
        )}

        {shatterConfig && (
          <div className="swipe-stack-tear-overlay">
            <Shatter onComplete={() => setShatterConfig(null)}>
              {shatterConfig.content}
            </Shatter>
          </div>
        )}

        {sparkleConfig && (
          <div className="swipe-stack-tear-overlay">
            <SparkleDissolve onComplete={() => setSparkleConfig(null)}>
              {sparkleConfig.content}
            </SparkleDissolve>
          </div>
        )}
      </div>
    </div>
  );
});

export default SwipeStack;
