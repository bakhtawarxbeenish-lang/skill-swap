import React from 'react';
import { motion } from 'motion/react';

interface AnimatedDotsMenuIconProps {
  isOpen?: boolean;
  className?: string;
}

interface DotSpec {
  id: string;
  xClosed: number;
  yClosed: number;
  xOpen: number;
  yOpen: number;
  delay: number;
}

const DOT_HALF = 1.75; // 3.5px dot radius offset inside 20x20 container

const DOTS: DotSpec[] = [
  { id: 'tl', xClosed: 4 - DOT_HALF, yClosed: 4 - DOT_HALF, xOpen: 4.5 - DOT_HALF, yOpen: 4.5 - DOT_HALF, delay: 0 },
  { id: 'tm', xClosed: 10 - DOT_HALF, yClosed: 4 - DOT_HALF, xOpen: 7.25 - DOT_HALF, yOpen: 7.25 - DOT_HALF, delay: 0.14 },
  { id: 'tr', xClosed: 16 - DOT_HALF, yClosed: 4 - DOT_HALF, xOpen: 15.5 - DOT_HALF, yOpen: 4.5 - DOT_HALF, delay: 0.28 },
  { id: 'ml', xClosed: 4 - DOT_HALF, yClosed: 10 - DOT_HALF, xOpen: 7.25 - DOT_HALF, yOpen: 12.75 - DOT_HALF, delay: 0.14 },
  { id: 'c', xClosed: 10 - DOT_HALF, yClosed: 10 - DOT_HALF, xOpen: 10 - DOT_HALF, yOpen: 10 - DOT_HALF, delay: 0.28 },
  { id: 'mr', xClosed: 16 - DOT_HALF, yClosed: 10 - DOT_HALF, xOpen: 12.75 - DOT_HALF, yOpen: 7.25 - DOT_HALF, delay: 0.42 },
  { id: 'bl', xClosed: 4 - DOT_HALF, yClosed: 16 - DOT_HALF, xOpen: 4.5 - DOT_HALF, yOpen: 15.5 - DOT_HALF, delay: 0.28 },
  { id: 'bm', xClosed: 10 - DOT_HALF, yClosed: 16 - DOT_HALF, xOpen: 12.75 - DOT_HALF, yOpen: 12.75 - DOT_HALF, delay: 0.42 },
  { id: 'br', xClosed: 16 - DOT_HALF, yClosed: 16 - DOT_HALF, xOpen: 15.5 - DOT_HALF, yOpen: 15.5 - DOT_HALF, delay: 0.56 },
];

export const AnimatedDotsMenuIcon: React.FC<AnimatedDotsMenuIconProps> = ({
  isOpen = false,
  className = 'w-5 h-5',
}) => {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-block ${className} transition-transform duration-300 group-hover:scale-105`}
    >
      {DOTS.map((dot) => (
        <motion.span
          key={dot.id}
          className="absolute top-0 left-0 w-[3.5px] h-[3.5px] rounded-full bg-current"
          initial={false}
          animate={
            isOpen
              ? {
                  x: dot.xOpen,
                  y: dot.yOpen,
                  scale: 1,
                  opacity: 1,
                }
              : {
                  x: dot.xClosed,
                  y: dot.yClosed,
                  scale: [1, 1.32, 1],
                  opacity: [0.68, 1, 0.68],
                }
          }
          transition={
            isOpen
              ? { type: 'spring', stiffness: 420, damping: 26 }
              : {
                  x: { type: 'spring', stiffness: 360, damping: 24 },
                  y: { type: 'spring', stiffness: 360, damping: 24 },
                  scale: {
                    duration: 2.1,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: dot.delay,
                  },
                  opacity: {
                    duration: 2.1,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: dot.delay,
                  },
                }
          }
        />
      ))}
    </span>
  );
};
