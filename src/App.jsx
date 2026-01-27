import { useGameStore } from './store/useGameStore';
import Home from './pages/Home';
import DifficultySelector from './components/DifficultySelector';
import LoadingScreen from './components/LoadingScreen';
import Quiz from './pages/Quiz';
import Results from './components/Results';

function App() {
  const gameState = useGameStore((state) => state.gameState);
  const setGameState = useGameStore((state) => state.setGameState);
  const userAlias = useGameStore((state) => state.userAlias);
  const setUserAlias = useGameStore((state) => state.setUserAlias);

  return (
    <main className="min-h-screen bg-slate-900 text-white font-sans selection:bg-blue-500/30">
      {gameState === 'DIFFICULTY' && <DifficultySelector />}
      {gameState === 'LOADING' && <LoadingScreen />}
      {gameState === 'PLAYING' && <Quiz />}
      {gameState === 'FINISHED' && <Results />}
      
      {/* 🏠 STATE: IDLE (Home Screen) */}
      {gameState === 'IDLE' && (
        <Home onStart={() => setGameState('PRIVACY')} />
      )}
      
      {/* 🔒 STATE: PRIVACY (DPA Compliance) */}
      {gameState === 'PRIVACY' && (
        <div className="flex items-center justify-center min-h-screen p-6 animate-in fade-in duration-700">
          <div className="max-w-2xl bg-slate-800 border border-slate-700 p-10 rounded-[2rem] shadow-2xl text-center">
            <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🛡️</span>
            </div>
            <h2 className="text-3xl font-black mb-4">Privacy Agreement</h2>
            <p className="text-slate-400 leading-relaxed mb-8">
              To keep your data safe under the <span className="text-blue-400 font-bold">Data Privacy Act of 2012</span>, 
              we only display your <span className="text-white font-bold">Alias/Nickname</span> on our public leaderboard. 
              No real names or student IDs are stored.
            </p>
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => setGameState('IDENTITY')}
                className="w-full py-5 bg-blue-600 hover:bg-blue-500 rounded-2xl text-xl font-bold transition-all active:scale-95 shadow-lg shadow-blue-900/20"
              >
                I AGREE & CONTINUE
              </button>
              <button 
                onClick={() => setGameState('IDLE')}
                className="text-slate-500 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 👤 STATE: IDENTITY (Nickname Entry) */}
      {gameState === 'IDENTITY' && (
        <div className="flex items-center justify-center min-h-screen p-6 animate-in zoom-in-95 duration-300">
          <div className="w-full max-w-md bg-slate-800 p-8 rounded-3xl border border-slate-700">
            <h2 className="text-2xl font-bold mb-2">What's your Alias?</h2>
            <p className="text-slate-400 mb-6">This will show on the Top 5 leaderboard.</p>
            <input 
              type="text"
              placeholder="e.g. SDG_Warrior"
              value={userAlias}
              onChange={(e) => setUserAlias(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 p-5 rounded-2xl text-2xl focus:border-blue-500 outline-none transition-all mb-6"
            />
            <button 
              disabled={!userAlias}
              onClick={() => setGameState('DIFFICULTY')}
              className="w-full py-5 bg-green-600 disabled:opacity-50 hover:bg-green-500 rounded-2xl text-xl font-bold transition-all shadow-lg shadow-green-900/20"
            >
              NEXT
            </button>
          </div>
        </div>
      )}

      {/* 🚦 STATE: DIFFICULTY (Easy, Medium, Hard) */}
      {gameState === 'DIFFICULTY' && (
        <div className="flex items-center justify-center min-h-screen p-6">
          <div className="text-center">
            <h2 className="text-4xl font-black mb-10">Choose Your Level</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['EASY', 'MEDIUM', 'HARD'].map((level) => (
                <button 
                  key={level}
                  onClick={() => setGameState('LOADING')} // We will build the Loading/AI logic next!
                  className="px-12 py-8 bg-slate-800 border-2 border-slate-700 hover:border-blue-500 rounded-3xl text-2xl font-black transition-all hover:-translate-y-2"
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </main>
  );
}

export default App;