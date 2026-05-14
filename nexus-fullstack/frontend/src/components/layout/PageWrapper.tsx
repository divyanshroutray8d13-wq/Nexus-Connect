import Navbar from './Navbar';
import { useTheme } from '../../context/ThemeContext';

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  showNav?: boolean;
}

export default function PageWrapper({ children, className = '', showNav = true }: PageWrapperProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-all duration-300 ${
        isDark
          ? 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500'
          : 'bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400'
      }`}
    >
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-1/2 -left-1/4 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl animate-blob transition-all duration-300 ${isDark ? 'bg-blue-400 opacity-20' : 'bg-blue-300 opacity-30'}`} />
        <div className={`absolute -top-1/4 -right-1/4 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000 transition-all duration-300 ${isDark ? 'bg-purple-400 opacity-20' : 'bg-purple-300 opacity-30'}`} />
        <div className={`absolute -bottom-1/4 left-1/3 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000 transition-all duration-300 ${isDark ? 'bg-pink-400 opacity-20' : 'bg-pink-300 opacity-30'}`} />

        {/* Light mode: add a white overlay to lighten the whole thing */}
        {!isDark && <div className="absolute inset-0 bg-white/20" />}
      </div>

      <div className="relative z-10">
        {showNav && <Navbar />}
        <div className={className}>
          {children}
        </div>
      </div>
    </div>
  );
}
