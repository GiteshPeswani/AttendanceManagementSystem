const getGradient = (accent) => {
  if (accent?.includes('sky') || accent?.includes('blue')) return 'from-cyan-400 to-blue-500';
  if (accent?.includes('emerald') || accent?.includes('green')) return 'from-emerald-400 to-teal-500';
  if (accent?.includes('violet') || accent?.includes('purple')) return 'from-violet-400 to-fuchsia-500';
  return 'from-slate-100 to-slate-300';
};

const DashboardCard = ({ title, value, description, accent }) => {
  return (
    <div className="glass-panel glass-panel-hover rounded-[28px] p-6 shadow-glow transition duration-300">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400 font-semibold">{title}</p>
      <p className={`mt-4 text-4xl font-bold tracking-tight bg-gradient-to-r ${getGradient(accent)} bg-clip-text text-transparent`}>{value}</p>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
};

export default DashboardCard;
