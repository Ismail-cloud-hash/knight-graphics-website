import { motion } from 'motion/react';
import { Button } from "./ui/button";

interface ForProvidersProps {
  onNavigate: (section: string) => void;
}

export function ForProviders({ onNavigate }: ForProvidersProps) {
  return (
    <div className="bg-black min-h-screen flex items-center justify-center">
      <motion.div
        className="text-center max-w-2xl mx-auto px-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-5xl font-bold text-white mb-6">
          Page <span className="text-red-500">Coming Soon</span>
        </h1>
        <p className="text-xl text-gray-300 mb-8">
          This section is under construction. Check back soon!
        </p>
        <Button
          onClick={() => onNavigate('home')}
          className="bg-red-500 hover:bg-red-600 text-white"
        >
          Back to Home
        </Button>
      </motion.div>
    </div>
  );
}
