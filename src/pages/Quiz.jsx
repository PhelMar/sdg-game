import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import Results from '../components/Results';

export default function Quiz() {
  const { 
    questions, 
    currentQuestionIndex, 
    answerQuestion, 
    score,
    gameState 
  } = useGameStore();

  const [timeLeft, setTimeLeft] = useState(15);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Show Results screen when game is finished
  if (gameState === 'FINISHED') {
    return <Results />;
  }

  const currentQuestion = questions[currentQuestionIndex];

  // Timer: Only runs if the user hasn't answered yet
  useEffect(() => {
    if (isAnswered) return; 

    if (timeLeft <= 0) {
      handleSelect(-1); // Auto-select "None" if time runs out
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isAnswered]);

  const handleSelect = (index) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
  };

  const handleNext = () => {
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    answerQuestion(isCorrect); 

    // Reset local state for the next question
    setSelectedOption(null);
    setIsAnswered(false);
    setTimeLeft(15);
  };

  if (!currentQuestion) return null;

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center">
      
      {/* Progress Bar */}
      <div className="w-full max-w-5xl mb-4">
        <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-blue-500 to-green-500 h-full transition-all duration-500 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Info Header */}
      <div className="w-full max-w-5xl flex flex-wrap justify-between items-center mb-4 sm:mb-6 gap-3 font-mono text-sm sm:text-base">
        <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
          <span className="text-blue-400">📝</span>
          <span className="text-slate-300">Question <span className="text-blue-400 font-bold">{currentQuestionIndex + 1}</span> / {questions.length}</span>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
          <span className="text-green-400">⭐</span>
          <span className="text-slate-300">Score: <span className="text-green-400 font-bold">{score}</span> / {currentQuestionIndex + (isAnswered ? 1 : 0)}</span>
        </div>
        
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
          timeLeft < 5 
            ? 'bg-red-900/50 border-red-500 animate-pulse' 
            : 'bg-slate-800 border-slate-700'
        }`}>
          <span className={timeLeft < 5 ? "text-red-400" : "text-blue-400"}>⏱️</span>
          <span className={timeLeft < 5 ? "text-red-400 font-bold" : "text-slate-300"}>
            Time: <span className="font-bold">{timeLeft}s</span>
          </span>
        </div>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-5xl bg-slate-800 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl border-2 border-slate-700">
        
        {/* Question Text */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold leading-snug text-slate-100">
            {currentQuestion.question}
          </h2>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-6">
          {currentQuestion.options.map((option, idx) => {
            const isCorrect = idx === currentQuestion.correctIndex;
            const isWrong = selectedOption === idx && !isCorrect;
            const isSelected = selectedOption === idx;
            
            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={`p-4 sm:p-5 lg:p-6 rounded-2xl text-left text-base sm:text-lg lg:text-xl font-medium transition-all transform ${
                  !isAnswered 
                    ? 'bg-slate-700 hover:bg-slate-600 hover:scale-105 hover:shadow-xl border-2 border-transparent active:scale-95' 
                    : 'cursor-default'
                }
                  ${isAnswered && isCorrect ? 'bg-gradient-to-br from-green-600 to-green-700 border-2 border-green-400 shadow-lg shadow-green-900/50 scale-105' : ''}
                  ${isAnswered && isWrong ? 'bg-gradient-to-br from-red-600 to-red-700 border-2 border-red-400 shadow-lg shadow-red-900/50' : ''}
                  ${isAnswered && !isCorrect && !isWrong ? 'opacity-40 bg-slate-700' : ''}
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm sm:text-base font-bold flex-shrink-0 ${
                    !isAnswered ? 'bg-slate-600' : ''
                  } ${isAnswered && isCorrect ? 'bg-green-500' : ''} ${isAnswered && isWrong ? 'bg-red-500' : ''}`}>
                    {isAnswered && isCorrect ? '✓' : isAnswered && isWrong ? '✗' : String.fromCharCode(65 + idx)}
                  </div>
                  <span className="flex-1">{option}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation & Button (Shows after answering) */}
        {isAnswered && (
          <div className="animate-in slide-in-from-bottom duration-500">
            <div className="bg-gradient-to-br from-blue-900/40 to-purple-900/40 p-5 sm:p-6 rounded-2xl mb-6 border border-blue-700/50 backdrop-blur">
              <div className="flex items-start gap-3">
                <span className="text-2xl sm:text-3xl">💡</span>
                <div>
                  <h4 className="text-blue-300 font-bold mb-2 text-sm sm:text-base">DID YOU KNOW?</h4>
                  <p className="text-slate-200 leading-relaxed text-sm sm:text-base lg:text-lg">
                    {currentQuestion.explanation}
                  </p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleNext}
              className="w-full py-4 sm:py-5 lg:py-6 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-2xl font-black text-lg sm:text-xl lg:text-2xl transition-all active:scale-95 shadow-lg hover:shadow-blue-500/50"
            >
              {currentQuestionIndex + 1 === questions.length ? "🎉 FINISH & SEE RESULTS" : "NEXT QUESTION →"}
            </button>
          </div>
        )}
      </div>

      {/* Fun Motivational Message */}
      {!isAnswered && timeLeft > 10 && (
        <div className="mt-4 text-slate-500 text-sm sm:text-base animate-pulse">
          💭 Take your time... you got this!
        </div>
      )}
    </div>
  );
}