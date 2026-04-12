import { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Globe, Target, Zap } from 'lucide-react';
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

const GOALS = [
  { id: 'travel', label: 'Travel', icon: '✈️' },
  { id: 'work', label: 'Work & Career', icon: '💼' },
  { id: 'study', label: 'Study Abroad', icon: '📚' },
  { id: 'social', label: 'Social Skills', icon: '💬' },
  { id: 'exam', label: 'Exam Prep', icon: '📝' },
  { id: 'fun', label: 'Just for Fun', icon: '🎮' },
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
          <div className="w-20 h-20 mx-auto rounded-2xl bg-indigo-100 flex items-center justify-center">
            <Globe className="w-10 h-10 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Hi{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}! 👋
            </h2>
            <p className="text-gray-500 max-w-sm mx-auto">
              RealTalk helps you practice English through realistic conversations
              in everyday scenarios like offices, airports, and restaurants.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
            {[
              { icon: '🎯', text: 'Real scenarios' },
              { icon: '🤖', text: 'AI feedback' },
              { icon: '⚔️', text: 'PvP battles' },
            ].map((item) => (
              <div key={item.text} className="text-center">
                <span className="text-2xl">{item.icon}</span>
                <p className="text-xs text-gray-600 mt-1">{item.text}</p>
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
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-100 flex items-center justify-center">
            <Target className="w-8 h-8 text-indigo-600" />
          </div>
          {CEFR_LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={cn(
                'w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 text-left transition-all',
                selectedLevel === level
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:border-gray-300',
              )}
            >
              <div>
                <span className="text-sm font-semibold text-gray-900">{level}</span>
                <p className="text-xs text-gray-500 mt-0.5">
                  {LEVEL_DESCRIPTIONS[level as keyof typeof LEVEL_DESCRIPTIONS]}
                </p>
              </div>
              {selectedLevel === level && (
                <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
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
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-100 flex items-center justify-center">
            <Zap className="w-8 h-8 text-indigo-600" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {GOALS.map((goal) => (
              <button
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-all',
                  selectedGoals.includes(goal.id)
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300',
                )}
              >
                <span className="text-lg">{goal.icon}</span>
                <span className="text-sm font-medium text-gray-700">{goal.label}</span>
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
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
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
              idx === step ? 'bg-indigo-600' : idx < step ? 'bg-indigo-300' : 'bg-gray-200',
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
      <div className="px-6 py-4 border-t border-gray-100">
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
