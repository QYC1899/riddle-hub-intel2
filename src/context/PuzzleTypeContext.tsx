import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type PuzzleType = 'riddles' | 'sudoku';

interface PuzzleTypeContextValue {
  puzzleType: PuzzleType;
  setPuzzleType: (type: PuzzleType) => void;
  togglePuzzleType: () => void;
  isRiddles: boolean;
  isSudoku: boolean;
}

const STORAGE_KEY = 'puzzle-type';

const PuzzleTypeContext = createContext<PuzzleTypeContextValue | null>(null);

export function PuzzleTypeProvider({ children }: { children: ReactNode }) {
  const [puzzleType, setPuzzleTypeState] = useState<PuzzleType>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'sudoku' || saved === 'riddles') return saved;
    }
    return 'riddles';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, puzzleType);
  }, [puzzleType]);

  const setPuzzleType = (type: PuzzleType) => setPuzzleTypeState(type);
  const togglePuzzleType = () =>
    setPuzzleTypeState(prev => (prev === 'riddles' ? 'sudoku' : 'riddles'));

  return (
    <PuzzleTypeContext.Provider
      value={{
        puzzleType,
        setPuzzleType,
        togglePuzzleType,
        isRiddles: puzzleType === 'riddles',
        isSudoku: puzzleType === 'sudoku',
      }}
    >
      {children}
    </PuzzleTypeContext.Provider>
  );
}

export function usePuzzleType() {
  const context = useContext(PuzzleTypeContext);
  if (!context) throw new Error('usePuzzleType must be used within a PuzzleTypeProvider');
  return context;
}
