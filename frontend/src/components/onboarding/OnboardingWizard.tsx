import { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Globe, Target, Zap, Plane, Briefcase, BookOpen, MessageSquare, PenLine, Gamepad2, Bot, Swords, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { CEFR_LEVELS, LEVEL_DESCRIPTIONS } from '@/constants/levels';
import { useAuthStore } from '@/stores/auth.store';

const ONBOARDING_KEY = 'realtalk_onboarding_complete';

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markOnboardingComplete(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, 'true');
  } catch {
    /* storage unavailable */
  }
}

const GOALS: Array<{ id: string; label: string; Icon: LucideIcon }> = [
  { id: 'travel', label: 'Travel', Icon: Plane },
  { id: 'work', label: 'Work & Career', Icon: Briefcase },
  { id: 'study', label: 'Study Abroad', Icon: BookOpen },
  { id: 'social', label: 'Social Skills', Icon: MessageSquare },
  { id: 'exam', label: 'Exam Prep', Icon: PenLine },
  { id: 'fun', label: 'Just for Fun', Icon: Gamepad2 },
];

interface OnboardingWizardProps {
  onComplete: () => void;
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps): React.ReactElement {
  const [step, setStep] = useState(0);
  const [selectedLevel, setSelectedLevel] = useState<string>('A2');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const user = useAuthStore((s) => s.user);

  const toggleGoal = (goalId: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goalId) ? prev.filter((g) => g !== goalId) : [...prev, goalId],
    );
  };

  const handleFinish = () => {
    markOnboardingComplete();
    onComplete();
  };

  const steps = [
    // Step 1: Welcome
    {
      title: 'Welcome to RealTalk!',
      subtitle: 'Practice English in real-world conversations',
      content: (
        <div className="text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-accent-violet/15 flex items-center justify-center">
            <Globe className="w-10 h-10 text-accent-violet" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-100 mb-2">
              Hi{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}!
            </h2>
            <p className="text-gray-400 max-w-sm mx-auto">
              RealTalk helps you practice English through realistic conversations
              in everyday scenarios like offices, airports, and restaurants.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
            {([
              { Icon: Target, text: 'Real scenarios' },
              { Icon: Bot, text: 'AI feedback' },
              { Icon: Swords, text: 'PvP battles' },
            ] as const).map((item) => (
              <div key={item.text} className="text-center">
                <item.Icon className="w-6 h-6 text-accent-violet mx-auto" />
                <p className="text-xs text-gray-400 mt-1">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    },

    // Step 2: Level selection
    {
      title: 'Your English Level',
      subtitle: 'Choose the level that best matches your skills',
      content: (
        <div className="space-y-3 max-w-sm mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-accent-violet/15 flex items-center justify-center">
            <Target className="w-8 h-8 text-accent-violet" />
          </div>
          {CEFR_LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={cn(
                'w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 text-left transition-all',
                selectedLevel === level
                  ? 'border-accent-violet bg-accent-violet/10'
                  : 'border-white/[0.06] hover:border-white/[0.1]',
              )}
            >
              <div>
                <span className="text-sm font-semibold text-gray-200">{level}</span>
                <p className="text-xs text-gray-500 mt-0.5">
                  {LEVEL_DESCRIPTIONS[level as keyof typeof LEVEL_DESCRIPTIONS]}
                </p>
              </div>
              {selectedLevel === level && (
                <div className="w-6 h-6 rounded-full bg-accent-violet flex items-center justify-center flex-shrink-0">
                  <Check className="w-3.5 h-3.5 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      ),
    },

    // Step 3: Goals
    {
      title: 'Your Goals',
      subtitle: 'What do you want to achieve?',
      content: (
        <div className="space-y-4 max-w-sm mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-accent-violet/15 flex items-center justify-center">
            <Zap className="w-8 h-8 text-accent-violet" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {GOALS.map((goal) => (
              <button
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-all',
                  selectedGoals.includes(goal.id)
                    ? 'border-accent-violet bg-accent-violet/10'
                    : 'border-white/[0.06] hover:border-white/[0.1]',
                )}
              >
                <goal.Icon className="w-5 h-5 text-accent-violet flex-shrink-0" />
                <span className="text-sm font-medium text-gray-300">{goal.label}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-center text-gray-400">
            Select one or more goals (optional)
          </p>
        </div>
      ),
    },
  ];

  const isLast = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col">
      {/* Progress bar */}
      <div className="h-1 bg-white/[0.06]">
        <div
          className="h-full bg-gradient-to-r from-accent-violet to-accent-blue transition-all duration-300"
          style={{ width: `${((step + 1) / steps.length) * 100}%` }}
        />
      </div>

      {/* Step indicator */}
      <div className="flex justify-center gap-2 pt-6">
        {steps.map((_, idx) => (
          <div
            key={idx}
            className={cn(
              'w-2 h-2 rounded-full transition-colors',
              idx === step ? 'bg-accent-violet' : idx < step ? 'bg-accent-violet/40' : 'bg-white/[0.1]',
            )}
          />
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-md">
          {steps[step]?.content}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/[0.06]">
        <div className="max-w-md mx-auto flex items-center justify-between">
          {step > 0 ? (
            <Button
              variant="ghost"
              onClick={() => setStep((s) => s - 1)}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Back
            </Button>
          ) : (
            <div />
          )}
          <Button
            onClick={isLast ? handleFinish : () => setStep((s) => s + 1)}
            rightIcon={isLast ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          >
            {isLast ? 'Get Started' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
}
