import { Outlet } from 'react-router-dom';
import { MessageCircle, BarChart3, Sparkles } from 'lucide-react';

const features = [
  {
    icon: MessageCircle,
    text: 'AI-generated conversations that adapt to your level',
  },
  {
    icon: BarChart3,
    text: 'Real-time feedback on grammar, vocabulary, and tone',
  },
  {
    icon: Sparkles,
    text: 'Track progress and compete on the leaderboard',
  },
];

export function AuthLayout(): React.ReactElement {
  return (
    <div className="min-h-screen flex">
      {/* Left brand panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 bg-surface-100/60 backdrop-blur-2xl border-r border-white/[0.06] flex-col justify-center px-16">
        <h1 className="text-3xl font-bold text-gradient mb-2">RealTalk</h1>
        <p className="text-lg text-gray-400 mb-10">
          Practice English in real-world scenarios
        </p>
        <div className="space-y-5">
          {features.map((f) => (
            <div key={f.text} className="flex items-start gap-3">
              <div className="mt-0.5 w-8 h-8 rounded-xl bg-accent-violet/15 flex items-center justify-center flex-shrink-0">
                <f.icon className="w-4 h-4 text-accent-violet" />
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-surface">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
