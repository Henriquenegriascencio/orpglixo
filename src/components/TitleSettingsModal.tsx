import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FF6ConfigPanel } from './FF6ConfigPanel';

interface TitleSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasSave: boolean;
  onDeleteSave: (slotId?: number) => void;
  randomEncountersEnabled?: boolean;
  onToggleRandomEncounters?: (enabled: boolean) => void;
}

export const TitleSettingsModal: React.FC<TitleSettingsModalProps> = ({
  isOpen,
  onClose,
  hasSave,
  onDeleteSave,
  randomEncountersEnabled,
  onToggleRandomEncounters,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-center bg-black/80 backdrop-blur-sm px-2.5 pt-6 pb-3 sm:p-6 overflow-y-auto custom-scrollbar select-none font-mono">
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="w-full max-w-3xl my-auto"
        >
          <FF6ConfigPanel
            mode="title"
            onClose={onClose}
            hasSave={hasSave}
            onDeleteSave={onDeleteSave}
            randomEncountersEnabled={randomEncountersEnabled}
            onToggleRandomEncounters={onToggleRandomEncounters}
          />
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
