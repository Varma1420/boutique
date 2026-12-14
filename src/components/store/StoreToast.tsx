import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import '@/styles/store-drawers.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export function StoreToast() {
  const { feedback, dismissFeedback, openWishlist, openBag } = useBoutiqueStore();
  const shouldReduceMotion = useReducedMotion();

  const handleAction = () => {
    if (!feedback?.targetDrawer) return;
    if (feedback.targetDrawer === 'wishlist') {
      openWishlist();
    } else {
      openBag();
    }
    dismissFeedback();
  };

  return (
    <AnimatePresence>
      {feedback && (
        <motion.div
          className="aotms-store-toast"
          role="status"
          aria-live="polite"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
          transition={{ duration: 0.25, ease: SILK_EASE }}
        >
          <span className="aotms-store-toast__text">{feedback.text}</span>
          {feedback.actionLabel && feedback.targetDrawer && (
            <button
              type="button"
              className="aotms-store-toast__btn"
              onClick={handleAction}
            >
              {feedback.actionLabel}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
