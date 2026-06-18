import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[var(--color-bg-base)] transition-colors duration-300"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
    >
      <motion.div 
        className="flex flex-col items-center gap-6"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10">
          {/* Subtle background track */}
          <motion.div
            className="absolute inset-0 rounded-full border-[2.5px] border-[var(--color-border)]"
          />
          {/* Spinning highlighted segment */}
          <motion.div
            className="absolute inset-0 rounded-full border-[2.5px] border-transparent"
            style={{ borderTopColor: '#3b82f6' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, ease: "linear", repeat: Infinity }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
