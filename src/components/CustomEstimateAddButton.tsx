import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
};

/** Single add control for custom estimate lines (composition + prices, all categories). */
export function CustomEstimateAddButton({ children, disabled, onClick, className }: Props) {
  return (
    <button
      type="button"
      className={className ? `estimate-custom-add ${className}` : 'estimate-custom-add'}
      disabled={disabled}
      onClick={onClick}
    >
      <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
      {children}
    </button>
  );
}
