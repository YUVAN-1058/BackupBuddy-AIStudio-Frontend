import React, { useState } from 'react';
import { ArrowLeft, Lock, Mail, Phone, User } from 'lucide-react';
import type { UserRole } from '../types/models';
import { BrandLogo } from '../components/ui/BrandLogo';
import { BBButton, BBCard, BBInput, BBSegmentedTabs } from '../components/ui/Primitives';

interface AuthScreenProps {
  initialRole: UserRole;
  onAuthenticated: (payload: { name: string; email: string; phone: string; role: UserRole }) => void;
  onBack: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  initialRole,
  onAuthenticated,
  onBack,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (mode === 'register' && name.trim().length < 2) {
      nextErrors.name = 'Enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (mode === 'register' && phone.trim().length < 8) {
      nextErrors.phone = 'Enter a valid mobile number.';
    }
    if (password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onAuthenticated({
      name: mode === 'register' ? name.trim() : 'Karthik Reddy',
      email: email.trim(),
      phone: phone.trim() || '+91 98480 42190',
      role,
    });
  };

  const handleDemoFill = () => {
    setErrors({});
    onAuthenticated({
      name: 'Karthik Reddy',
      email: 'karthik.reddy@backupbuddy.demo',
      phone: '+91 98480 42190',
      role,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex flex-col justify-between p-6 sm:p-10">
      <div className="w-full max-w-[1040px] mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-[#56635C] hover:text-[#263B32] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
        <BrandLogo size="sm" />
      </div>

      <div className="w-full max-w-md mx-auto my-8">
        <BBCard padding="lg">
          <h1 className="text-2xl font-semibold text-[#263B32] tracking-[-0.02em]">
            {mode === 'login' ? 'Welcome back' : 'Create an account'}
          </h1>
          <p className="text-sm text-[#7B827D] mt-1">
            {mode === 'login'
              ? 'Sign in to continue your shared rides in Hyderabad.'
              : 'Set up your passenger or driver demo profile.'}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2.5 mt-5">
            <BBSegmentedTabs
              ariaLabel="Authentication mode"
              value={mode}
              onChange={(v) => {
                setMode(v);
                setErrors({});
              }}
              options={[
                { value: 'login', label: 'Sign In' },
                { value: 'register', label: 'Register' },
              ]}
            />
            <BBSegmentedTabs
              ariaLabel="Account role"
              value={role}
              onChange={setRole}
              options={[
                { value: 'passenger', label: 'Passenger' },
                { value: 'driver', label: 'Driver' },
              ]}
            />
          </div>

          <form onSubmit={validateAndSubmit} className="mt-5 flex flex-col gap-3.5" noValidate>
            {mode === 'register' && (
              <BBInput
                label="Full name"
                placeholder="Ananya Reddy"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
                leadingIcon={<User className="h-4 w-4" />}
              />
            )}
            <BBInput
              label="Email address"
              type="email"
              placeholder="you@example.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              leadingIcon={<Mail className="h-4 w-4" />}
            />
            {mode === 'register' && (
              <BBInput
                label="Mobile number"
                type="tel"
                placeholder="+91 98480 42190"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
                leadingIcon={<Phone className="h-4 w-4" />}
              />
            )}
            <BBInput
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              leadingIcon={<Lock className="h-4 w-4" />}
            />

            <BBButton type="submit" size="lg" fullWidth className="mt-2">
              {mode === 'login'
                ? `Continue as ${role === 'driver' ? 'Driver' : 'Passenger'}`
                : `Create ${role === 'driver' ? 'Driver' : 'Passenger'} Account`}
            </BBButton>
          </form>

          <div className="mt-5 pt-5 border-t border-[#E5E9E5] flex flex-col gap-2.5">
            <BBButton variant="secondary" fullWidth onClick={handleDemoFill}>
              Try Demo {role === 'driver' ? 'Driver' : 'Passenger'} Profile
            </BBButton>
            <p className="text-[11px] text-center text-[#7B827D]">
              Prototype session only · No backend or real credentials needed.
            </p>
          </div>
        </BBCard>
      </div>

      <div className="text-xs text-center text-[#7B827D]">
        Fair INR distance splitting · Verified backup matching
      </div>
    </div>
  );
};
