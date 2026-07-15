import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Layout } from './Layout';
import { Homepage } from './Homepage';
import { AboutUs } from './AboutUs';
import { Services } from './Services';
import { Portfolio } from './Portfolio';
import { ContactUs } from './ContactUs';
import { LoadingAnimation } from './LoadingAnimation';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -20 },
};
const pageTransition = { duration: 0.5, ease: [0.6, 0.05, 0.01, 0.9] as any };

export function PublicSite() {
  const [currentSection, setCurrentSection] = useState('home');

  const renderSection = () => {
    switch (currentSection) {
      case 'home':
        return (
          <motion.div key="home" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <Homepage onNavigate={setCurrentSection} />
          </motion.div>
        );
      case 'about':
        return (
          <motion.div key="about" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <AboutUs onNavigate={setCurrentSection} />
          </motion.div>
        );
      case 'services':
        return (
          <motion.div key="services" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <Services onNavigate={setCurrentSection} />
          </motion.div>
        );
      case 'portfolio':
        return (
          <motion.div key="portfolio" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <Portfolio onNavigate={setCurrentSection} />
          </motion.div>
        );
      case 'contact':
        return (
          <motion.div key="contact" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <ContactUs onNavigate={setCurrentSection} />
          </motion.div>
        );
      default:
        return (
          <motion.div key="home" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
            <Homepage onNavigate={setCurrentSection} />
          </motion.div>
        );
    }
  };

  return (
    <>
      <LoadingAnimation />
      <Layout currentSection={currentSection} onNavigate={setCurrentSection}>
        <AnimatePresence mode="wait">
          {renderSection()}
        </AnimatePresence>
      </Layout>
    </>
  );
}
