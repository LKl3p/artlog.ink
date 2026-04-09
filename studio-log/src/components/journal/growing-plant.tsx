import { AnimatePresence, motion } from "framer-motion";

export function GrowingPlant({ progress }: { progress: number }) {
  const maxStemHeight = 56;
  const stemHeight = maxStemHeight * progress;
  const stemY2 = 78 - stemHeight;

  const showLeafLeft1 = progress > 0.18;
  const showLeafRight1 = progress > 0.36;
  const showLeafLeft2 = progress > 0.54;
  const showLeafRight2 = progress > 0.72;
  const showFlower = progress >= 1;

  return (
    <svg width="72" height="100" viewBox="0 0 72 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Pot */}
      <path d="M22 88 L26 78 L46 78 L50 88 Z" fill="#C9956B" />
      <ellipse cx="36" cy="88" rx="14" ry="5" fill="#B8845C" />
      <ellipse cx="36" cy="78" rx="10" ry="3.5" fill="#D4A574" />
      <ellipse cx="36" cy="78" rx="10" ry="3.5" fill="#A0785A" opacity="0.5" />

      {/* Stem */}
      <motion.line
        x1="36" y1="78"
        x2="36"
        animate={{ y2: stemY2 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        stroke="#5A9E5A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Left leaf 1 */}
      <AnimatePresence>
        {showLeafLeft1 && (
          <motion.path
            d="M36 68 Q24 63 26 55 Q34 60 36 68"
            fill="#6BBF6B"
            initial={{ scale: 0, originX: "36px", originY: "68px" }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.35, ease: "backOut" }}
          />
        )}
      </AnimatePresence>

      {/* Right leaf 1 */}
      <AnimatePresence>
        {showLeafRight1 && (
          <motion.path
            d="M36 58 Q48 53 46 45 Q38 50 36 58"
            fill="#7BC97B"
            initial={{ scale: 0, originX: "36px", originY: "58px" }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.35, ease: "backOut" }}
          />
        )}
      </AnimatePresence>

      {/* Left leaf 2 */}
      <AnimatePresence>
        {showLeafLeft2 && (
          <motion.path
            d="M36 48 Q24 43 26 35 Q34 40 36 48"
            fill="#6BBF6B"
            initial={{ scale: 0, originX: "36px", originY: "48px" }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.35, ease: "backOut" }}
          />
        )}
      </AnimatePresence>

      {/* Right leaf 2 */}
      <AnimatePresence>
        {showLeafRight2 && (
          <motion.path
            d="M36 38 Q48 33 46 25 Q38 30 36 38"
            fill="#7BC97B"
            initial={{ scale: 0, originX: "36px", originY: "38px" }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.35, ease: "backOut" }}
          />
        )}
      </AnimatePresence>

      {/* Flower */}
      <AnimatePresence>
        {showFlower && (
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "backOut" }}
          >
            <circle cx="36" cy="20" r="5" fill="#F59E42" opacity="0.8" />
            <circle cx="29" cy="18" r="3.5" fill="#F9C55A" opacity="0.8" />
            <circle cx="43" cy="18" r="3.5" fill="#F9C55A" opacity="0.8" />
            <circle cx="31" cy="12" r="3.5" fill="#F9C55A" opacity="0.8" />
            <circle cx="41" cy="12" r="3.5" fill="#F9C55A" opacity="0.8" />
            <circle cx="36" cy="11" r="3.5" fill="#F9C55A" opacity="0.8" />
            <circle cx="36" cy="18" r="4.5" fill="#F59E42" />
            <circle cx="36" cy="18" r="2.5" fill="#FBBF24" />
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}
