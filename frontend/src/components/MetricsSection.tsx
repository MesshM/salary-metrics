'use client';

import { Card } from '@heroui/react';
import { Metrics } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  Receipt,
  Lightbulb,
  CreditCard,
  Home,
  CalendarDays
} from 'lucide-react';

interface MetricsSectionProps {
  metrics: Metrics | null;
}

export default function MetricsSection({ metrics }: MetricsSectionProps) {
  if (!metrics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div 
            key={i}
            className="h-32 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const expensePercentage = Math.min((metrics.total_monthly_expenses / metrics.net_salary) * 100, 100);
  const availablePercentage = Math.max(100 - expensePercentage, 0);
  const isPositive = metrics.monthly_available >= 0;

  return (
    <div className="space-y-6">
      {/* Main Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Net Income Card */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 p-5 transition-all hover:border-emerald-500/40">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-zinc-400 mb-1">Ingreso neto mensual</p>
              <p className="text-2xl font-bold text-emerald-400 tracking-tight">
                {formatCurrency(metrics.net_salary)}
              </p>
              {metrics.payment_frequency === 'biweekly' && (
                <p className="text-xs text-zinc-500 mt-2 flex items-center gap-1">
                  <CalendarDays className="w-3 h-3" />
                  {formatCurrency(metrics.per_payment)} por quincena
                </p>
              )}
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-emerald-500/5 blur-2xl group-hover:bg-emerald-500/10 transition-all" />
        </div>

        {/* Expenses Card */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500/10 to-orange-500/5 border border-rose-500/20 p-5 transition-all hover:border-rose-500/40">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-zinc-400 mb-1">Total gastos fijos</p>
              <p className="text-2xl font-bold text-rose-400 tracking-tight">
                {formatCurrency(metrics.total_monthly_expenses)}
              </p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs text-zinc-500 flex items-center gap-1">
                  <CreditCard className="w-3 h-3" />
                  {formatCurrency(metrics.total_monthly_debts)}
                </span>
                <span className="text-xs text-zinc-500 flex items-center gap-1">
                  <Home className="w-3 h-3" />
                  {formatCurrency(metrics.total_monthly_services)}
                </span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-500/10">
              <Receipt className="w-5 h-5 text-rose-400" />
            </div>
          </div>
          <div className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-rose-500/5 blur-2xl group-hover:bg-rose-500/10 transition-all" />
        </div>

        {/* Available Card */}
        <div className={`group relative overflow-hidden rounded-2xl p-5 transition-all ${
          isPositive 
            ? 'bg-gradient-to-br from-sky-500/10 to-indigo-500/5 border border-sky-500/20 hover:border-sky-500/40'
            : 'bg-gradient-to-br from-red-500/10 to-rose-500/5 border border-red-500/20 hover:border-red-500/40'
        }`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-zinc-400 mb-1">Dinero disponible</p>
              <p className={`text-2xl font-bold tracking-tight ${isPositive ? 'text-sky-400' : 'text-red-400'}`}>
                {formatCurrency(metrics.monthly_available)}
              </p>
              {metrics.payment_frequency === 'biweekly' && (
                <p className={`text-xs mt-2 flex items-center gap-1 ${isPositive ? 'text-sky-500/70' : 'text-red-500/70'}`}>
                  <CalendarDays className="w-3 h-3" />
                  {formatCurrency(metrics.per_payment_available)} por quincena
                </p>
              )}
            </div>
            <div className={`p-2.5 rounded-xl ${isPositive ? 'bg-sky-500/10' : 'bg-red-500/10'}`}>
              <Wallet className={`w-5 h-5 ${isPositive ? 'text-sky-400' : 'text-red-400'}`} />
            </div>
          </div>
          <div className={`absolute -bottom-8 -right-8 w-24 h-24 rounded-full blur-2xl transition-all ${
            isPositive ? 'bg-sky-500/5 group-hover:bg-sky-500/10' : 'bg-red-500/5 group-hover:bg-red-500/10'
          }`} />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/50 p-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-zinc-400">Distribución del ingreso</span>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span className="text-zinc-400">{expensePercentage.toFixed(1)}% gastos</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-zinc-400">{availablePercentage.toFixed(1)}% disponible</span>
            </span>
          </div>
        </div>
        <div className="h-3 rounded-full overflow-hidden bg-zinc-800 flex">
          <div 
            className="bg-gradient-to-r from-rose-500 to-rose-400 h-full transition-all duration-500" 
            style={{ width: `${expensePercentage}%` }}
          />
          <div 
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500" 
            style={{ width: `${availablePercentage}%` }}
          />
        </div>
      </div>

      {/* Smart Suggestions */}
      {metrics.payment_suggestions.length > 0 && (
        <div className="rounded-2xl bg-amber-500/5 border border-amber-500/20 p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </div>
            <h4 className="font-medium text-amber-300">Consejos de pago inteligente</h4>
          </div>
          <ul className="space-y-2.5">
            {metrics.payment_suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-zinc-300">
                <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-400 text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Breakdown */}
      {(metrics.debts_detail.length > 0 || metrics.services_detail.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metrics.debts_detail.length > 0 && (
            <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="w-4 h-4 text-zinc-400" />
                <h4 className="font-medium text-zinc-300">Desglose de deudas</h4>
              </div>
              <div className="space-y-3">
                {metrics.debts_detail.map((debt) => (
                  <div key={debt.id} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-300">{debt.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500">
                        día {debt.payment_day}
                      </span>
                    </div>
                    <span className="font-medium text-zinc-200">{formatCurrency(debt.monthly_payment)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {metrics.services_detail.length > 0 && (
            <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/50 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Home className="w-4 h-4 text-zinc-400" />
                <h4 className="font-medium text-zinc-300">Desglose de servicios</h4>
              </div>
              <div className="space-y-3">
                {metrics.services_detail.map((service) => (
                  <div key={service.id} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-300">{service.name}</span>
                      {service.is_bimonthly && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400">
                          bimestral
                        </span>
                      )}
                    </div>
                    <span className="font-medium text-zinc-200">{formatCurrency(service.monthly_equivalent)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
