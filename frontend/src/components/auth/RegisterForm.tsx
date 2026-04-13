import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LevelSelector } from './LevelSelector';
import { useAuth } from '@/hooks/useAuth';
import {
  validateEmail,
  validatePassword,
  validateFullName,
  validateConfirmPassword,
  getPasswordStrength,
} from '@/utils/validators';
import { cn } from '@/utils/cn';
import { ROUTES } from '@/constants/routes';

interface FormErrors {
  full_name?: string;
  email?: string;
  password?: string;
  confirm_password?: string;
}

export function RegisterForm(): React.ReactElement {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLevel, setPreferredLevel] = useState('A2');
  const [errors, setErrors] = useState<FormErrors>({});

  const strength = getPasswordStrength(password);

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nameErr = validateFullName(fullName);
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(password, confirmPassword);

    if (nameErr || emailErr || passErr || confirmErr) {
      setErrors({
        full_name: nameErr ?? undefined,
        email: emailErr ?? undefined,
        password: passErr ?? undefined,
        confirm_password: confirmErr ?? undefined,
      });
      return;
    }

    setErrors({});

    try {
      await register({
        full_name: fullName,
        email,
        password,
        preferred_level: preferredLevel,
      });
      navigate(ROUTES.DASHBOARD);
    } catch {
      /* error is set in store */
    }
  };

  const strengthColor =
    strength.level === 'strong'
      ? 'bg-emerald-500'
      : strength.level === 'medium'
        ? 'bg-amber-500'
        : 'bg-red-500';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <Input
        label="Full Name"
        type="text"
        placeholder="Your name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        error={errors.full_name}
        leftIcon={<User className="w-4 h-4" />}
        autoFocus
        autoComplete="name"
      />

      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        leftIcon={<Mail className="w-4 h-4" />}
        autoComplete="email"
      />

      <div>
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          leftIcon={<Lock className="w-4 h-4" />}
          autoComplete="new-password"
        />
        {password.length > 0 && (
          <div className="mt-2">
            <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all duration-300', strengthColor)}
                style={{ width: `${strength.percent}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1 capitalize">{strength.level} password</p>
          </div>
        )}
      </div>

      <Input
        label="Confirm Password"
        type="password"
        placeholder="••••••••"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={errors.confirm_password}
        leftIcon={<Lock className="w-4 h-4" />}
        autoComplete="new-password"
      />

      <LevelSelector value={preferredLevel} onChange={setPreferredLevel} />

      <Button type="submit" fullWidth isLoading={isLoading}>
        Create account
      </Button>

      <p className="text-center text-sm text-gray-400">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="text-accent-violet hover:text-accent-violet/80 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </form>
  );
}
