const StatCard = ({ label, value, icon, color }) => {
  const [bg, text, border] = color.split(" ");
  return (
    <div className={`rounded-lg border p-5 ${bg} ${border} transition-colors hover:border-primary/50 duration-200`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`material-symbols-outlined text-[20px] ${text}`}>{icon}</span>
      </div>
      <p className={`font-body text-[10px] font-medium uppercase tracking-[0.2em] ${text}/75 mb-1`}>
        {label}
      </p>
      <p className={`font-headline text-2xl font-normal tracking-[-0.01em] ${text}`}>
        {value}
      </p>
    </div>
  );
};
 
export default StatCard;