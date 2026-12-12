import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const BIDIRECTIONAL_VIEWPORT = {
  once: false,
  amount: 'some' as const,
  margin: '-40px 0px -40px 0px',
};

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#9A7B4F] via-[#C9A978] to-[#9A7B4F]"
    />
  );
};

export const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.985 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={BIDIRECTIONAL_VIEWPORT}
    transition={{ duration: 1.05, delay, ease: LUXURY_EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerGrid: React.FC<{
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}> = ({ children, className = '', staggerDelay = 0.16 }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={BIDIRECTIONAL_VIEWPORT}
    variants={{
      hidden: { opacity: 0.1 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: staggerDelay,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 28, scale: 0.98 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.95, ease: LUXURY_EASE },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);
