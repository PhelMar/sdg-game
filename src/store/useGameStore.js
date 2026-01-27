import { create } from 'zustand';

export const useGameStore = create((set) => ({
  gameState: 'IDLE',
  userAlias: '',
  difficulty: 'medium',
  questions: [],
  currentQuestionIndex: 0,
  score: 0,

  // 2. ACTIONS (Logic to change state)
  setGameState: (state) => set({ gameState: state }),
  
  setUserAlias: (alias) => set({ userAlias: alias }),
  
  setDifficulty: (level) => set({ difficulty: level }),
  
  setQuestions: (newQuestions) => set({ 
    questions: newQuestions,
    gameState: 'PLAYING',
    currentQuestionIndex: 0,
    score: 0
  }),

  answerQuestion: (isCorrect) => set((state) => {
    const nextIndex = state.currentQuestionIndex + 1;
    const isFinished = nextIndex >= state.questions.length;
    
    return {
      score: isCorrect ? state.score + 1 : state.score,
      currentQuestionIndex: nextIndex,
      gameState: isFinished ? 'FINISHED' : 'PLAYING'
    };
  }),

  resetGame: () => set({
    gameState: 'IDLE',
    questions: [],
    currentQuestionIndex: 0,
    score: 0,
    userAlias: ''
  })
}));