import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { FF6ActionIcon } from './FF6Icons';
import { useLanguage } from '../utils/languageSettings';
import { translateText } from '../i18n/translator';

interface TreasureModalProps {
  title?: string;
  message: string;
  onClose: () => void;
}

export const TreasureModal: React.FC<TreasureModalProps> = ({ message, onClose }) => {
  const [language] = useLanguage();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape' || e.key.toLowerCase() === 'e' || e.key.toLowerCase() === 'z') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Auto dismiss after 4 seconds if not pressed
    const timer = setTimeout(() => {
      onCloseRef.current();
    }, 4000);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div 
      onClick={onClose}
      className="absolute inset-0 z-[125] flex items-start justify-center pt-12 sm:pt-8 md:pt-10 px-3 sm:px-4 pointer-events-auto select-none cursor-pointer bg-transparent"
    >
      <motion.div 
        initial={{ opacity: 0, y: -20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -15, scale: 0.96 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="w-full max-w-3xl md:max-w-4xl py-3 px-4 sm:py-4 sm:px-6 md:py-5 md:px-10 rounded-[6px] border-[3px] border-white flex items-center justify-center gap-3 sm:gap-4 text-center"
        style={{
          background: 'linear-gradient(to bottom, #3b53c7 0%, #283ba6 30%, #1c2b7d 65%, #0f184e 100%)',
          boxShadow: 'inset 0 0 0 2px #070d2b, inset 0 0 0 3px #94a3b8, inset 0 0 0 4px #070d2b, 0 10px 30px rgba(0,0,0,0.85)'
        }}
      >
        <div className="shrink-0 p-1.5 rounded bg-amber-950/70 border border-yellow-400/70 shadow-[0_0_12px_rgba(250,204,21,0.45)]">
          <FF6ActionIcon type="chest" size={28} />
        </div>
        <p className="text-[24px] leading-[22px] sm:text-xl md:text-3xl text-white font-normal tracking-wide sm:leading-snug [text-shadow:_2px_2px_0_#000000,_1px_1px_0_#000000]">
          {translateText(message, language)}
        </p>
      </motion.div>
    </div>
  );
};

