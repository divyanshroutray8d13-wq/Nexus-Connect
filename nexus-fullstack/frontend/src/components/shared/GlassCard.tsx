interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: string;
}

export default function GlassCard({ children, className = '', padding = 'p-8' }: GlassCardProps) {
  return (
    <div className={`bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl ${padding} ${className}`}>
      {children}
    </div>
  );
}
