import { create } from 'zustand';

/* ---------- Helpers ---------- */

// Fisher–Yates shuffle (real randomness, no nonsense)
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Shuffle options while preserving correctIndex
const shuffleOptions = (question) => {
  const mapped = question.options.map((opt, idx) => ({
    text: opt,
    isCorrect: idx === question.correctIndex,
  }));

  const shuffled = shuffleArray(mapped);

  return {
    ...question,
    options: shuffled.map(o => o.text),
    correctIndex: shuffled.findIndex(o => o.isCorrect),
  };
};

/* ---------- Store ---------- */

export const useGameStore = create((set) => ({
  // STATE
  gameState: 'IDLE',
  userAlias: '',
  difficulty: 'medium',
  questions: [],
  currentQuestionIndex: 0,
  score: 0,

  // ACTIONS
  setGameState: (state) => set({ gameState: state }),

  setUserAlias: (alias) => set({ userAlias: alias }),

  setDifficulty: (level) => set({ difficulty: level }),

  // 🎯 MAIN GOAL:
  // Accept AI questions → shuffle once → push to UI
  setQuestions: (aiQuestions) => {
    const preparedQuestions = shuffleArray(
      aiQuestions.map(shuffleOptions)
    );

    set({
      questions: preparedQuestions,
      gameState: 'PLAYING',
      currentQuestionIndex: 0,
      score: 0,
    });
  },

  answerQuestion: (isCorrect) =>
    set((state) => {
      const nextIndex = state.currentQuestionIndex + 1;
      const isFinished = nextIndex >= state.questions.length;

      return {
        score: isCorrect ? state.score + 1 : state.score,
        currentQuestionIndex: nextIndex,
        gameState: isFinished ? 'FINISHED' : 'PLAYING',
      };
    }),

  resetGame: () =>
    set({
      gameState: 'IDLE',
      userAlias: '',
      difficulty: 'medium',
      questions: [],
      currentQuestionIndex: 0,
      score: 0,
    }),
}));
