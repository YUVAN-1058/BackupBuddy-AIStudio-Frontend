import React, { useState } from 'react';
import { X } from 'lucide-react';

interface BBButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const BBButton: React.FC<BBButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  children,
  className = '',
  type = 'button',
  ...props
}) => {
  const variantClasses = {
    primary:
      'bg-[#527C68] hover:bg-[#416554] text-white border border-transparent shadow-[0_1px_2px_rgba(38,59,50,0.12)] active:scale-[0.98]',
    secondary:
      'bg-[#FFFFFF] hover:bg-[#F1F5F2] text-[#263B32] border border-[#E5E9E5] shadow-[0_1px_2px_rgba(38,59,50,0.04)] active:scale-[0.98]',
    ghost:
      'bg-transparent hover:bg-[#DDEBE3]/60 text-[#527C68] hover:text-[#263B32] border border-transparent',
    danger:
      'bg-[#FBF1F0] hover:bg-[#F5DFDD] text-[#9E3A34] border border-[#EAC9C6] active:scale-[0.98]',
  }[variant];

  const sizeClasses = {
    sm: 'min-h-[38px] px-3.5 py-2 text-xs font-medium rounded-xl gap-1.5',
    md: 'min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-xl gap-2',
    lg: 'min-h-[48px] px-6 py-3 text-sm font-semibold rounded-xl gap-2',
  }[size];

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527C68] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F5] ${variantClasses} ${sizeClasses} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};

interface BBCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const BBCard: React.FC<BBCardProps> = ({
  children,
  className = '',
  padding = 'md',
}) => {
  const padClass = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  }[padding];

  return (
    <div
      className={`bg-[#FFFFFF] border border-[#E5E9E5] rounded-2xl shadow-[0_1px_3px_rgba(38,59,50,0.04)] ${padClass} ${className}`}
    >
      {children}
    </div>
  );
};

interface BBStatusBadgeProps {
  tone?: 'green' | 'neutral' | 'beige' | 'warn' | 'danger';
  children: React.ReactNode;
  className?: string;
}

export const BBStatusBadge: React.FC<BBStatusBadgeProps> = ({
  tone = 'green',
  children,
  className = '',
}) => {
  const toneClasses = {
    green: 'bg-[#DDEBE3] text-[#263B32]',
    neutral: 'bg-[#F0F2EF] text-[#56635C]',
    beige: 'bg-[#E8E2D8] text-[#4A4338]',
    warn: 'bg-[#FAF0DC] text-[#80551A]',
    danger: 'bg-[#FBF1F0] text-[#9E3A34]',
  }[tone];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${toneClasses} ${className}`}
    >
      {children}
    </span>
  );
};

interface BBInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  leadingIcon?: React.ReactNode;
}

export const BBInput: React.FC<BBInputProps> = ({
  label,
  error,
  hint,
  leadingIcon,
  id,
  className = '',
  ...props
}) => {
  const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs font-medium text-[#56635C]">
        {label}
      </label>
      <div className="relative flex items-center">
        {leadingIcon && (
          <span className="absolute left-3.5 text-[#7B827D] pointer-events-none flex items-center">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full min-h-[44px] rounded-xl bg-[#F7F8F5] border text-sm text-[#263B32] placeholder:text-[#969E98] transition-colors focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#527C68]/25 ${
            error ? 'border-[#C96C66]' : 'border-[#E5E9E5] focus:border-[#527C68]'
          } ${leadingIcon ? 'pl-10 pr-3.5' : 'px-3.5'} ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
      </div>
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-[#9E3A34]">
          {error}
        </p>
      )}
      {!error && hint && <p className="text-xs text-[#7B827D]">{hint}</p>}
    </div>
  );
};

interface BBToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const BBToggle: React.FC<BBToggleProps> = ({
  label,
  description,
  checked,
  onChange,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="text-sm font-medium text-[#263B32]">{label}</div>
        {description && (
          <p className="text-xs text-[#7B827D] mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527C68] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
          checked ? 'bg-[#527C68]' : 'bg-[#D6DDD8]'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

interface BBSectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const BBSectionHeader: React.FC<BBSectionHeaderProps> = ({
  title,
  subtitle,
  action,
}) => (
  <div className="flex items-end justify-between gap-4 mb-3.5">
    <div className="min-w-0">
      <h2 className="text-[15px] font-semibold text-[#263B32] tracking-[-0.01em]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-xs text-[#7B827D] mt-0.5">{subtitle}</p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

interface BBAvatarProps {
  src?: string;
  alt: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const BBAvatar: React.FC<BBAvatarProps> = ({
  src,
  alt,
  initials,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  }[size];

  if (!src || imgFailed) {
    return (
      <div
        aria-label={alt}
        className={`inline-flex items-center justify-center rounded-full bg-[#DDEBE3] text-[#263B32] font-semibold shrink-0 border border-[#B8D8CB] ${dims} ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`rounded-full object-cover object-top shrink-0 border border-[#E5E9E5] bg-[#DDEBE3] ${dims} ${className}`}
    />
  );
};

interface BBMetaLineProps {
  items: (string | number | null | undefined)[];
  className?: string;
}

export const BBMetaLine: React.FC<BBMetaLineProps> = ({ items, className = '' }) => {
  const clean = items.filter((item) => item !== null && item !== undefined && item !== '');
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#7B827D] ${className}`}>
      {clean.map((item, idx) => (
        <React.Fragment key={`${item}-${idx}`}>
          {idx > 0 && (
            <span aria-hidden="true" className="text-[#C4CCC6]">
              ·
            </span>
          )}
          <span className="tabular-nums">{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
};

interface BBSegmentedTabsProps<T extends string> {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function BBSegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: BBSegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF2EC] border border-[#E5E9E5] overflow-x-auto max-w-full"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              active
                ? 'bg-[#FFFFFF] text-[#263B32] shadow-[0_1px_2px_rgba(38,59,50,0.08)]'
                : 'text-[#6A746E] hover:text-[#263B32]'
            }`}
          >
            {opt.label}
            {typeof opt.count === 'number' && (
              <span className={`ml-1.5 tabular-nums ${active ? 'text-[#527C68]' : 'text-[#8F9892]'}`}>
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface BBEmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const BBEmptyState: React.FC<BBEmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-[#FFFFFF] border border-[#E5E9E5] rounded-2xl shadow-[0_1px_3px_rgba(38,59,50,0.04)]">
    <div className="h-12 w-12 rounded-2xl bg-[#DDEBE3] text-[#527C68] flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-[#263B32]">{title}</h3>
    <p className="text-sm text-[#7B827D] mt-1.5 max-w-sm leading-relaxed">{description}</p>
    {actionLabel && onAction && (
      <BBButton onClick={onAction} className="mt-5">
        {actionLabel}
      </BBButton>
    )}
  </div>
);

interface BBConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const BBConfirmDialog: React.FC<BBConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263B32]/30 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bb-dialog-title"
    >
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E9E5] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h3 id="bb-dialog-title" className="text-lg font-semibold text-[#263B32]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[36px] min-w-[36px] -mr-2 -mt-2 rounded-lg flex items-center justify-center text-[#7B827D] hover:text-[#263B32] hover:bg-[#F7F8F5] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm text-[#56635C] mt-2 leading-relaxed">{description}</p>
        <div className="flex items-center justify-end gap-2.5 mt-6">
          <BBButton variant="secondary" onClick={onClose}>
            {cancelLabel}
          </BBButton>
          <BBButton variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </BBButton>
        </div>
      </div>
    </div>
  );
};
