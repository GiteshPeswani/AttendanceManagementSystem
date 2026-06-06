const Loader = ({ label = 'Processing...' }) => {
  return (
    <div className="flex items-center justify-center gap-3 rounded-3xl glass-panel px-6 py-5 shadow-glow">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-800 border-t-violet-500" />
      <p className="text-sm text-slate-300 font-medium">{label}</p>
    </div>
  );
};

export default Loader;
