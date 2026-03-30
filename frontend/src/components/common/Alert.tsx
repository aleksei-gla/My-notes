import { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';

interface AlertProps {
  children: ReactNode;
  variant?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  onClose?: () => void;
  className?: string;
}

export const Alert = ({ children, variant = 'info', title, onClose, className }: AlertProps) => {
  const variants = {
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: CheckCircle,
      iconColor: 'text-green-600',
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: XCircle,
      iconColor: 'text-red-600',
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      icon: AlertCircle,
      iconColor: 'text-yellow-600',
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: Info,
      iconColor: 'text-blue-600',
    },
  };

  const style = variants[variant];
  const Icon = style.icon;

  return (
    <div className={cn('border rounded-lg p-4', style.bg, style.border, className)}>
      <div className="flex items-start gap-3">
        <Icon className={cn('w-5 h-5 mt-0.5', style.iconColor)} />
        <div className="flex-1">
          {title && <h4 className={cn('font-semibold mb-1', style.text)}>{title}</h4>}
          <div className={cn('text-sm', style.text)}>{children}</div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={cn('text-gray-400 hover:text-gray-600', style.text)}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
