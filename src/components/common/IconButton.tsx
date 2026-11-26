import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  /** Show the text label next to the icon (hidden on small screens via CSS). */
  showLabel?: boolean;
  active?: boolean;
}

export function IconButton({ icon, label, showLabel = false, active = false, className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      className={`ctrl ${showLabel ? 'ctrl--labelled' : ''} ${active ? 'is-active' : ''} ${className}`}
      aria-label={label}
      title={label}
      aria-pressed={rest['aria-pressed']}
      {...rest}
    >
      <Icon name={icon} />
      {showLabel && <span className="ctrl__text">{label}</span>}
    </button>
  );
}
