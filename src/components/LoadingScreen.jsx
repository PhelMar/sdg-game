export default function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white">
      <div className="relative w-24 h-24 mb-8">
        {/* Animated Spinners */}
        <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
      <h2 className="text-2xl font-bold animate-pulse">Consulting the AI...</h2>
      <p className="text-slate-500 mt-2">Generating 15 unique SDG questions for you.</p>
    </div>
  );
}