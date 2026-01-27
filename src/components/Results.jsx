import { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { db } from '../services/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

export default function Results() {
  const { score, questions, userAlias, difficulty, resetGame } = useGameStore();
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [topScores, setTopScores] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  const totalQuestions = questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  // Load filtered leaderboard after saving
  const loadLeaderboard = async () => {
    setLoadingLeaderboard(true);
    try {
      const q = query(
        collection(db, "leaderboard"),
        where("difficulty", "==", difficulty), // Filter by difficulty
        orderBy("score", "desc"),
        limit(5)
      );
      
      const querySnapshot = await getDocs(q);
      const scores = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setTopScores(scores);
    } catch (error) {
      console.error("Error loading leaderboard:", error);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  const handleSaveScore = async () => {
    if (hasSaved) return;
    
    setIsSaving(true);
    
    try {
      await addDoc(collection(db, "leaderboard"), {
        alias: userAlias,
        score: score,
        totalQuestions: totalQuestions,
        percentage: percentage,
        difficulty: difficulty,
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString()
      });
      
      setHasSaved(true);
      setShowSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
      
      // Load filtered leaderboard
      await loadLeaderboard();
      
    } catch (error) {
      console.error("Error saving score:", error);
      alert("Failed to save score. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const getGrade = () => {
    if (percentage >= 90) return { emoji: "🏆", text: "CHAMPION", color: "text-yellow-400" };
    if (percentage >= 70) return { emoji: "🥈", text: "EXCELLENT", color: "text-gray-300" };
    if (percentage >= 50) return { emoji: "🥉", text: "GOOD JOB", color: "text-orange-400" };
    return { emoji: "💪", text: "KEEP LEARNING", color: "text-blue-400" };
  };

  const grade = getGrade();

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 sm:p-6 flex items-center justify-center">
      <div className="w-full max-w-4xl">
        
        {/* Success Animation Overlay */}
        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 animate-in fade-in duration-300">
            <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-8 sm:p-12 rounded-3xl shadow-2xl text-center animate-in zoom-in-95 duration-500">
              <div className="text-7xl sm:text-9xl mb-4 animate-bounce">🎉</div>
              <h2 className="text-3xl sm:text-5xl font-black mb-2">SAVED!</h2>
              <p className="text-lg sm:text-2xl text-green-100">Your score is on the leaderboard!</p>
            </div>
          </div>
        )}

        {/* Main Results Card */}
        <div className="bg-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl border border-slate-700">
          
          {/* Score Section */}
          <div className="text-center mb-8">
            <div className="text-6xl sm:text-8xl mb-4">{grade.emoji}</div>
            <h1 className={`text-3xl sm:text-4xl font-black mb-2 ${grade.color}`}>{grade.text}</h1>
            <p className="text-slate-400 text-lg sm:text-xl mb-6">{userAlias}</p>

            <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 mb-6">
              <div className="text-5xl sm:text-6xl font-black mb-2">
                {score} / {totalQuestions}
              </div>
              <div className="text-2xl sm:text-3xl text-blue-400 font-bold">
                {percentage}% Correct
              </div>
              <div className="text-slate-500 mt-2 uppercase tracking-wide text-sm sm:text-base">
                Difficulty: {difficulty}
              </div>
            </div>

            {/* Action Buttons */}
            {!hasSaved ? (
              <button 
                onClick={handleSaveScore}
                disabled={isSaving}
                className="w-full py-4 sm:py-5 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl text-lg sm:text-xl font-bold transition-all active:scale-95 mb-4"
              >
                {isSaving ? "SAVING..." : "💾 SAVE TO LEADERBOARD"}
              </button>
            ) : (
              <div className="mb-4 bg-green-900/30 border border-green-700 p-4 rounded-2xl text-green-400 font-bold text-sm sm:text-base">
                ✅ Score saved successfully!
              </div>
            )}

            <button 
              onClick={resetGame}
              className="w-full py-4 sm:py-5 bg-blue-600 hover:bg-blue-500 rounded-2xl text-lg sm:text-xl font-bold transition-all active:scale-95"
            >
              🏠 BACK TO HOME
            </button>
          </div>

          {/* Filtered Leaderboard (Shows after saving) */}
          {hasSaved && (
            <div className="mt-8 pt-8 border-t border-slate-700 animate-in slide-in-from-bottom duration-700">
              <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-center">
                🏆 TOP 5 - {difficulty.toUpperCase()} MODE
              </h2>
              
              {loadingLeaderboard ? (
                <div className="text-center text-slate-500 py-8">
                  Loading leaderboard...
                </div>
              ) : topScores.length === 0 ? (
                <div className="text-center text-slate-500 py-8">
                  You're the first! 🎯
                </div>
              ) : (
                <div className="space-y-3">
                  {topScores.map((user, index) => {
                    const isCurrentUser = user.alias === userAlias && user.score === score;
                    
                    return (
                      <div 
                        key={user.id} 
                        className={`flex justify-between items-center p-4 rounded-xl transition-all ${
                          isCurrentUser 
                            ? 'bg-blue-600/20 border-2 border-blue-500 scale-105' 
                            : 'bg-slate-700/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-xl sm:text-2xl font-bold ${
                            index === 0 ? 'text-yellow-400' : 
                            index === 1 ? 'text-gray-300' : 
                            index === 2 ? 'text-orange-400' : 
                            'text-blue-400'
                          }`}>
                            #{index + 1}
                          </span>
                          <div>
                            <div className="font-bold text-base sm:text-lg flex items-center gap-2">
                              {user.alias}
                              {isCurrentUser && <span className="text-xs bg-blue-500 px-2 py-1 rounded">YOU</span>}
                            </div>
                            <div className="text-xs text-slate-400">
                              {user.percentage}% • {user.score}/{user.totalQuestions}
                            </div>
                          </div>
                        </div>
                        <span className="text-xl sm:text-2xl font-mono text-yellow-400 font-black">
                          {user.score}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}