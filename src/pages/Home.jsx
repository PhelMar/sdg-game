import { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';

export default function Home({ onStart }) {
  const [topScores, setTopScores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState('Easy');

  useEffect(() => {
    setIsLoading(true);
    
    const q = query(
      collection(db, "leaderboard"),
      where("difficulty", "==", selectedDifficulty), // Filter by difficulty
      orderBy("score", "desc"),
      limit(5)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const scores = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTopScores(scores);
      setIsLoading(false);
    }, (error) => {
      console.error("Leaderboard error:", error);
      setIsLoading(false);
    });
    
    return () => unsubscribe();
  }, [selectedDifficulty]);

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 sm:p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        
        {/* LEFT: Game Start */}
        <div className="flex flex-col justify-center items-center space-y-6 bg-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 text-center">
            SDG CHAMPIONS
          </h1>
          <p className="text-gray-400 text-center text-base sm:text-lg lg:text-xl">
            Master the Sustainable Development Goals and claim your spot on the leaderboard.
          </p>
          <button 
            onClick={onStart}
            className="w-full py-5 sm:py-6 bg-blue-600 hover:bg-blue-500 rounded-2xl text-xl sm:text-2xl font-bold transition-all transform active:scale-95 shadow-lg hover:shadow-blue-500/50"
          >
            READY TO PLAY?
          </button>
        </div>

        {/* RIGHT: Top 5 Leaderboard */}
        <div className="bg-slate-800/50 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-slate-700">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 flex items-center justify-center">
            🏆 TOP 5 LEADERS
          </h2>
          
          {/* Difficulty Filter Tabs */}
          <div className="flex gap-2 mb-6">
            {['Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`flex-1 py-3 rounded-xl font-bold text-sm sm:text-base transition-all ${
                  selectedDifficulty === diff
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
          
          {isLoading ? (
            <div className="text-center text-slate-500 py-10">
              <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              Loading...
            </div>
          ) : topScores.length === 0 ? (
            <div className="text-center text-slate-500 py-10">
              <div className="text-5xl mb-4">🎯</div>
              <p>No scores yet in {selectedDifficulty} mode.</p>
              <p className="text-sm mt-2">Be the first!</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {topScores.map((user, index) => (
                <div 
                  key={user.id} 
                  className="flex justify-between items-center p-3 sm:p-4 bg-slate-700/50 rounded-xl hover:bg-slate-700 transition-all"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className={`text-xl sm:text-2xl font-bold ${
                      index === 0 ? 'text-yellow-400' : 
                      index === 1 ? 'text-gray-300' : 
                      index === 2 ? 'text-orange-400' : 
                      'text-blue-400'
                    }`}>
                      #{index + 1}
                    </span>
                    <div>
                      <div className="font-bold text-base sm:text-lg">{user.alias}</div>
                      <div className="text-xs text-slate-400">
                        {user.percentage}% • {user.score}/{user.totalQuestions}
                      </div>
                    </div>
                  </div>
                  <span className="text-xl sm:text-2xl font-mono text-yellow-400 font-black">
                    {user.score}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}