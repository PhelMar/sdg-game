import { useGameStore } from '../store/useGameStore';
import { generateQuiz } from '../services/gemini';

export default function DifficultySelector() {
  const setDifficulty = useGameStore((state) => state.setDifficulty);
  const setGameState = useGameStore((state) => state.setGameState);
  const setQuestions = useGameStore((state) => state.setQuestions);

  const handleSelect = async (level) => {
    setDifficulty(level);
    setGameState('LOADING'); // Switch to loading screen immediately
    
    // Call our AI Service
    const data = await generateQuiz(level);
    
    if (data && data.length > 0) {
      setQuestions(data); // This also sets state to 'PLAYING' automatically
    } else {
      alert("Oops! The AI is a bit sleepy. Let's try again.");
      setGameState('IDLE');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 p-6">
      <h2 className="text-4xl font-black text-white mb-4">CHOOSE YOUR CHALLENGE</h2>
      <p className="text-slate-400 mb-12 text-lg">Questions are generated live based on your level.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
        <DifficultyBtn 
          label="EASY" 
          color="bg-green-500" 
          desc="Perfect for Beginners"
          onClick={() => handleSelect('Easy')}
        />
        <DifficultyBtn 
          label="MEDIUM" 
          color="bg-yellow-500" 
          desc="Step up the game"
          onClick={() => handleSelect('Medium')}
        />
        <DifficultyBtn 
          label="HARD" 
          color="bg-red-500" 
          desc="For SDG Masters"
          onClick={() => handleSelect('Hard')}
        />
      </div>
    </div>
  );
}

function DifficultyBtn({ label, color, desc, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`${color} p-10 rounded-[2.5rem] shadow-xl transform transition-all hover:-translate-y-2 active:scale-95 text-left group`}
    >
      <span className="text-black/50 font-bold text-sm block mb-1">LEVEL</span>
      <h3 className="text-4xl font-black text-white mb-2">{label}</h3>
      <p className="text-white/80 font-medium">{desc}</p>
    </button>
  );
}