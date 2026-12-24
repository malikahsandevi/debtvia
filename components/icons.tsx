import {
  Target, TrendingDown, CreditCard, Snowflake, Mountain, RefreshCw, Car, House,
  CalendarDays, Table, Wallet, Calculator, type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  target: Target,
  'trending-down': TrendingDown,
  'credit-card': CreditCard,
  snowflake: Snowflake,
  mountain: Mountain,
  refresh: RefreshCw,
  car: Car,
  home: House,
  calendar: CalendarDays,
  table: Table,
  wallet: Wallet,
  calculator: Calculator,
};

export function CalcIcon({ name, size = 22 }: { name: string; size?: number }) {
  const Icon = ICONS[name] ?? Calculator;
  return <Icon size={size} strokeWidth={1.9} aria-hidden="true" />;
}

export function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="5" cy="19" r="2.4" />
        <circle cx="19" cy="5" r="2.4" />
        <path d="M7.2 17.5C11 14 13 10 16.8 6.5" strokeDasharray="1 4.2" />
      </svg>
    </span>
  );
}
