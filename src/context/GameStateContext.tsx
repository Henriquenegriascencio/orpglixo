import React, { createContext, useContext, useMemo } from 'react';
import { GamePhase } from '../types';

export interface GameStateContextValue {
  phase: GamePhase;
  subPhase?: string;
  isTitle: boolean;
  isExploring: boolean;
  isInDialogue: boolean;
  isInMenu: boolean;
  isInShop: boolean;
  isInCombat: boolean;
  canMove: boolean;
  setPhase?: (phase: GamePhase, subPhase?: string) => void;
}

const GameStateContext = createContext<GameStateContextValue>({
  phase: 'LOADING',
  isTitle: false,
  isExploring: false,
  isInDialogue: false,
  isInMenu: false,
  isInShop: false,
  isInCombat: false,
  canMove: false,
});

export interface GameStateProviderProps {
  phase: GamePhase;
  subPhase?: string;
  canMove?: boolean;
  children: React.ReactNode;
  onSetPhase?: (phase: GamePhase, subPhase?: string) => void;
}

export const GameStateProvider: React.FC<GameStateProviderProps> = ({
  phase,
  subPhase,
  canMove: customCanMove,
  children,
  onSetPhase,
}) => {
  const isTitle = phase === 'TITLE_SCREEN';
  const isExploring = phase === 'EXPLORATION';
  const isInDialogue = phase === 'DIALOGUE';
  const isInMenu = phase === 'MENU';
  const isInShop = phase === 'SHOP';
  const isInCombat = phase === 'COMBAT';

  // Movement is only allowed during free exploration with no modal or dialog active
  const canMove = customCanMove !== undefined ? customCanMove : isExploring;

  const value = useMemo<GameStateContextValue>(() => ({
    phase,
    subPhase,
    isTitle,
    isExploring,
    isInDialogue,
    isInMenu,
    isInShop,
    isInCombat,
    canMove,
    setPhase: onSetPhase,
  }), [phase, subPhase, isTitle, isExploring, isInDialogue, isInMenu, isInShop, isInCombat, canMove, onSetPhase]);

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
};

export const useGameState = (): GameStateContextValue => {
  const context = useContext(GameStateContext);
  if (!context) {
    throw new Error('useGameState deve ser utilizado dentro de um GameStateProvider');
  }
  return context;
};
