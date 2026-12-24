'use client';

// Custom in-site modals — native browser popups
// never appear on Debtvia. Same design language as the auth modal:
// dark navy backdrop, white card, Lucide icons.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Bookmark, Pencil, Trash2, X } from 'lucide-react';

function ModalShell({
  titleId, onClose, children,
}: {
  titleId: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const card = cardRef.current;
    const focusables = () =>
      card
        ? Array.from(
            card.querySelectorAll<HTMLElement>(
              'button, input, [href], [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((el) => !el.hasAttribute('disabled'))
        : [];
    // Autofocus the first field, else the first button.
    const first = card?.querySelector<HTMLElement>('input') || focusables()[0];
    first?.focus();
    if (first instanceof HTMLInputElement) first.select();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const els = focusables();
      if (!els.length) return;
      const firstEl = els[0];
      const lastEl = els[els.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault(); lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault(); firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="auth-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={cardRef}
      >
        <button type="button" className="auth-close" aria-label="Close" onClick={onClose}>
          <X size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
}

export function TextPromptModal({
  title, subtitle, label, initialValue, submitLabel, icon, maxLength = 80,
  onSubmit, onClose,
}: {
  title: string;
  subtitle?: string;
  label: string;
  initialValue: string;
  submitLabel: string;
  icon: 'save' | 'rename';
  maxLength?: number;
  onSubmit: (value: string) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(initialValue.slice(0, maxLength));
  const [error, setError] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = value.trim().replace(/\s+/g, ' ');
    if (!clean) { setError('Enter a name first.'); return; }
    onSubmit(clean);
  };
  return (
    <ModalShell titleId="app-modal-title" onClose={onClose}>
      <div className="auth-icon">
        {icon === 'save'
          ? <Bookmark size={26} strokeWidth={1.9} aria-hidden="true" />
          : <Pencil size={26} strokeWidth={1.9} aria-hidden="true" />}
      </div>
      <h2 id="app-modal-title">{title}</h2>
      {subtitle && <p className="auth-sub">{subtitle}</p>}
      <form onSubmit={submit} noValidate>
        <label className="auth-label">
          {label}
          <input
              type="text"
              value={value}
              maxLength={maxLength}
              autoComplete="off"
              onChange={(e) => { setValue(e.target.value); setError(''); }}
            aria-invalid={error ? 'true' : undefined}
          />
          <span className="auth-count">{value.length}/{maxLength}</span>
        </label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="app-modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn">{submitLabel}</button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ConfirmModal({
  title, message, confirmLabel, danger = true, onConfirm, onClose,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <ModalShell titleId="app-modal-title" onClose={onClose}>
      <div className="auth-icon danger">
        <Trash2 size={26} strokeWidth={1.9} aria-hidden="true" />
      </div>
      <h2 id="app-modal-title">{title}</h2>
      <p className="auth-sub">{message}</p>
      <div className="app-modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button
          type="button"
          className={danger ? 'btn btn-danger' : 'btn'}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}
