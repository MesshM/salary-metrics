'use client';

import { useState } from 'react';
import { Metrics } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { 
  PiggyBank, 
  Target, 
  TrendingUp,
  Sparkles,
  Info,
  Check
} from 'lucide-react';

interface SavingsModuleProps {
  metrics: Metrics;
}

export default function SavingsModule({ metrics }: SavingsModuleProps) {
  const [selectedPlan, setSelectedPlan] = useState(1); // Default to 20% (index 1)
  
  const isBiweekly = metrics.payment_frequency === 'biweekly';
  const availablePerPeriod = isBiweekly ? metrics.per_payment_available : metrics.monthly_available;
  
  // Savings options based on REAL available income
  const savingsOptions = [
    { percent: 10, label: 'Conservador', color: 'sky' },
    { percent: 20, label: 'Recomendado', color: 'violet' },
    { percent: 30, label: 'Agresivo', color: 'emerald' },
  ];

  const monthlySavingsGoals = savingsOptions.map(opt => ({
    ...opt,
    perPeriod: Math.max(availablePerPeriod * (opt.percent / 100), 0),
    monthly: Math.max(metrics.monthly_available * (opt.percent / 100), 0),
    yearly: Math.max(metrics.monthly_available * (opt.percent / 100) * 12, 0),
  }));

  const selectedGoal = monthlySavingsGoals[selectedPlan];

  // Emergency fund calculation based on REAL expenses
  const emergencyFund3Months = metrics.total_monthly_expenses * 3;
  const emergencyFund6Months = metrics.total_monthly_expenses * 6;
  
  // Time to reach goals (using selected plan's monthly savings)
  const monthsToReach3 = selectedGoal.monthly > 0 
    ? Math.ceil(emergencyFund3Months / selectedGoal.monthly) 
    : Infinity;
  const monthsToReach6 = selectedGoal.monthly > 0 
    ? Math.ceil(emergencyFund6Months / selectedGoal.monthly) 
    : Infinity;

  // Progress towards emergency fund (assuming starting from 0)
  const monthlyProgress = selectedGoal.monthly;

  return (
    <div className="group relative rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-violet-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative p-4 border-b border-zinc-700/30 flex items-center gap-2">
        <div className="p-2 rounded-lg bg-violet-500/10 group-hover:bg-violet-500/20 transition-colors">
          <PiggyBank className="w-4 h-4 text-violet-400" />
        </div>
        <h3 className="font-semibold text-zinc-200">Plan de Ahorro</h3>
      </div>

      <div className="relative p-4 space-y-4">
        {/* Plan Selection */}
        <div className="grid grid-cols-3 gap-2">
          {monthlySavingsGoals.map((goal, index) => (
            <button 
              key={goal.percent}
              onClick={() => setSelectedPlan(index)}
              className={`relative p-3 rounded-xl border text-center transition-all ${
                selectedPlan === index 
                  ? 'bg-violet-500/15 border-violet-500/40 ring-2 ring-violet-500/20' 
                  : 'bg-zinc-900/50 border-zinc-700/30 hover:border-zinc-600/50'
              }`}
            >
              {selectedPlan === index && (
                <div className="absolute top-2 right-2">
                  <Check className="w-3 h-3 text-violet-400" />
                </div>
              )}
              <div className="flex items-center justify-center gap-1 mb-1.5">
                {index === 1 && <Sparkles className="w-3 h-3 text-violet-400" />}
                <span className={`text-xs font-semibold ${selectedPlan === index ? 'text-violet-400' : 'text-zinc-500'}`}>
                  {goal.label}
                </span>
              </div>
              <p className={`text-xl font-bold ${selectedPlan === index ? 'text-white' : 'text-zinc-300'}`}>{goal.percent}%</p>
              <p className={`text-xs font-medium mt-1 ${selectedPlan === index ? 'text-violet-400' : 'text-zinc-500'}`}>
                {formatCurrency(goal.perPeriod)}
              </p>
              <p className="text-xs text-zinc-600 mt-0.5">
                {isBiweekly ? '/ quincena' : '/ mes'}
              </p>
            </button>
          ))}
        </div>

        {/* Selected Plan Summary */}
        <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-700/30">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-emerald-500/10">
              <Target className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-sm font-semibold text-emerald-400">
              Ahorro {savingsOptions[selectedPlan].label} ({selectedGoal.percent}%)
            </span>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 rounded-lg bg-zinc-800/50">
              <p className="text-xs text-zinc-500 mb-1">
                {isBiweekly ? 'Quincena' : 'Mes'}
              </p>
              <p className="text-lg font-bold text-white">
                {formatCurrency(selectedGoal.perPeriod)}
              </p>
            </div>
            <div className="text-center p-2 rounded-lg bg-zinc-800/50">
              <p className="text-xs text-zinc-500 mb-1">Mes</p>
              <p className="text-lg font-bold text-white">
                {formatCurrency(selectedGoal.monthly)}
              </p>
            </div>
            <div className="text-center p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-xs text-emerald-400 mb-1">Año</p>
              <p className="text-lg font-bold text-emerald-400">
                {formatCurrency(selectedGoal.yearly)}
              </p>
            </div>
          </div>
        </div>

        {/* Emergency Fund Calculator */}
        <div className="p-4 rounded-xl bg-zinc-900/30 border border-zinc-700/30">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-cyan-500/10">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <span className="text-sm font-semibold text-cyan-400">Fondo de Emergencia</span>
          </div>
          
          <div className="space-y-3">
            {/* 3 Months Goal */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-400">Meta 3 meses</span>
                <span className="font-semibold text-white">{formatCurrency(emergencyFund3Months)}</span>
              </div>
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((monthlyProgress / emergencyFund3Months) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-zinc-500">
                {monthsToReach3 === Infinity ? 'Sin ahorro disponible' : `${monthsToReach3} meses para alcanzar`}
              </p>
            </div>

            {/* 6 Months Goal */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-400">Meta 6 meses</span>
                <span className="font-semibold text-white">{formatCurrency(emergencyFund6Months)}</span>
              </div>
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-violet-500 to-violet-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((monthlyProgress / emergencyFund6Months) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-zinc-500">
                {monthsToReach6 === Infinity ? 'Sin ahorro disponible' : `${monthsToReach6} meses para alcanzar`}
              </p>
            </div>
            
            <div className="pt-3 border-t border-zinc-700/50">
              <div className="flex items-start gap-2 text-xs text-zinc-500">
                <Info className="w-3 h-3 mt-0.5 shrink-0 text-zinc-600" />
                <p>
                  Basado en tus gastos fijos de <span className="text-amber-400 font-medium">{formatCurrency(metrics.total_monthly_expenses)}</span>/mes y ahorro del {selectedGoal.percent}%.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
