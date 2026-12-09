import { useId } from 'react';

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
  const id = useId();

  return (
    <div className="ctrl-toggle-row">
      <label htmlFor={id} className="ctrl-label ctrl-toggle-label">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={`ctrl-toggle ${checked ? 'is-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="ctrl-toggle-thumb" aria-hidden="true" />
      </button>
    </div>
  );
}
