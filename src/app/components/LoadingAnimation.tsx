import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";

const logo = new URL(
  "../../imports/knightgraphicslogo!.png",
  import.meta.url
).href;

export function LoadingAnimation() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2600);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="relative">

            {/* Logo Glow */}
            <motion.div
              className="absolute inset-0 rounded-full bg-red-500/20 blur-[60px]"
              animate={{
                opacity: [0, 0.5, 0.25],
                scale: [0.8, 1.15, 1],
              }}
              transition={{
                duration: 1.8,
                ease: "easeInOut",
              }}
            />

            {/* Logo */}
            <motion.img
              src={logo}
              alt="Knight Graphics"
              className="relative z-10 w-48 md:w-64 lg:w-72 drop-shadow-[0_0_40px_rgba(255,0,0,.45)]"
              initial={{
                opacity: 0,
                scale: 0.2,
                rotate: -25,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                rotate: 0,
              }}
              transition={{
                duration: 1,
                ease: [0.22, 1, 0.36, 1],
              }}
            />

            {/* Shine Effect */}
            <motion.div
              className="absolute inset-0 overflow-hidden rounded-full"
            >
              <motion.div
                className="absolute top-0 left-[-150%] w-[60%] h-full bg-gradient-to-r from-transparent via-white/50 to-transparent rotate-12"
                animate={{
                  left: ["-150%", "180%"],
                }}
                transition={{
                  delay: 0.8,
                  duration: 0.9,
                  ease: "easeInOut",
                }}
              />
            </motion.div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}