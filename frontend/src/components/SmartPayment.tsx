'use client';

import { Metrics, DebtDetail, ServiceDetail } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { 
  Lightbulb, 
  Calendar, 
  CreditCard, 
  CheckCircle2,
  AlertTriangle,
  TrendingDown,
  Home,
  Split,
  ArrowDownUp
} from 'lucide-react';

interface SmartPaymentProps {
  metrics: Metrics;
}

interface PaymentItem {
  id: number;
  name: string;
  amount: number;
  fullAmount: number;
  type: 'debt' | 'service';
  originalPaymentDay: number;
  isSplit?: boolean;
  splitPercentage?: number;
}

interface QuincenaDistribution {
  items: PaymentItem[];
  total: number;
  balance: number;
}

export default function SmartPayment({ metrics }: SmartPaymentProps) {
  const isBiweekly = metrics.payment_frequency === 'biweekly';
  const perPayment = isBiweekly ? metrics.per_payment : metrics.net_salary;
  
  // Smart distribution algorithm - balances both quincenas
  const distributePayments = (): { first: QuincenaDistribution; second: QuincenaDistribution } => {
    // 1. First, assign services by their payment day (fixed, cannot move)
    const firstServices: PaymentItem[] = metrics.services_detail
      .filter(s => (s.payment_day || 15) <= 15)
      .map(s => ({
        id: s.id,
        name: s.name,
        amount: s.monthly_equivalent,
        fullAmount: s.monthly_equivalent,
        type: 'service' as const,
        originalPaymentDay: s.payment_day || 15,
      }));
    
    const secondServices: PaymentItem[] = metrics.services_detail
      .filter(s => (s.payment_day || 15) > 15)
      .map(s => ({
        id: s.id,
        name: s.name,
        amount: s.monthly_equivalent,
        fullAmount: s.monthly_equivalent,
        type: 'service' as const,
        originalPaymentDay: s.payment_day || 15,
      }));
    
    const firstServicesTotal = firstServices.reduce((sum, s) => sum + s.amount, 0);
    const secondServicesTotal = secondServices.reduce((sum, s) => sum + s.amount, 0);
    
    // 2. Calculate available budget for debts in each quincena
    const budgetForDebtsQ1 = perPayment - firstServicesTotal;
    const budgetForDebtsQ2 = perPayment - secondServicesTotal;
    
    // 3. Get all debts sorted by amount (largest first)
    const allDebts = [...metrics.debts_detail].sort((a, b) => b.monthly_payment - a.monthly_payment);
    const totalDebts = allDebts.reduce((sum, d) => sum + d.monthly_payment, 0);
    
    // 4. Smart distribution: try to balance both quincenas
    const firstDebts: PaymentItem[] = [];
    const secondDebts: PaymentItem[] = [];
    let usedBudgetQ1 = 0;
    let usedBudgetQ2 = 0;
    
    // Target: each quincena should have similar remaining balance
    // Ideal distribution: (budgetQ1 - debtsQ1) ≈ (budgetQ2 - debtsQ2)
    // So: debtsQ1 - debtsQ2 ≈ budgetQ1 - budgetQ2
    const budgetDiff = budgetForDebtsQ1 - budgetForDebtsQ2;
    
    for (const debt of allDebts) {
      const debtAmount = debt.monthly_payment;
      
      const remainingQ1 = budgetForDebtsQ1 - usedBudgetQ1;
      const remainingQ2 = budgetForDebtsQ2 - usedBudgetQ2;
      
      // Calculate what balance would be if we assign to Q1 or Q2
      const balanceIfQ1 = remainingQ1 - debtAmount;
      const balanceIfQ2 = remainingQ2 - debtAmount;
      
      // Can it fit entirely in one quincena without going negative?
      const fitsInQ1 = balanceIfQ1 >= 0;
      const fitsInQ2 = balanceIfQ2 >= 0;
      
      if (fitsInQ1 && fitsInQ2) {
        // Both can take it - assign to the one with more remaining to balance
        if (remainingQ1 >= remainingQ2) {
          firstDebts.push({
            id: debt.id,
            name: debt.name,
            amount: debtAmount,
            fullAmount: debtAmount,
            type: 'debt',
            originalPaymentDay: debt.payment_day,
          });
          usedBudgetQ1 += debtAmount;
        } else {
          secondDebts.push({
            id: debt.id,
            name: debt.name,
            amount: debtAmount,
            fullAmount: debtAmount,
            type: 'debt',
            originalPaymentDay: debt.payment_day,
          });
          usedBudgetQ2 += debtAmount;
        }
      } else if (fitsInQ1 && !fitsInQ2) {
        // Only fits in Q1
        firstDebts.push({
          id: debt.id,
          name: debt.name,
          amount: debtAmount,
          fullAmount: debtAmount,
          type: 'debt',
          originalPaymentDay: debt.payment_day,
        });
        usedBudgetQ1 += debtAmount;
      } else if (!fitsInQ1 && fitsInQ2) {
        // Only fits in Q2
        secondDebts.push({
          id: debt.id,
          name: debt.name,
          amount: debtAmount,
          fullAmount: debtAmount,
          type: 'debt',
          originalPaymentDay: debt.payment_day,
        });
        usedBudgetQ2 += debtAmount;
      } else {
        // Doesn't fit entirely in either - SPLIT IT
        // Calculate optimal split to balance both quincenas
        // We want: (remainingQ1 - partQ1) = (remainingQ2 - partQ2)
        // And: partQ1 + partQ2 = debtAmount
        // So: partQ1 = (remainingQ1 - remainingQ2 + debtAmount) / 2
        
        let partQ1 = (remainingQ1 - remainingQ2 + debtAmount) / 2;
        let partQ2 = debtAmount - partQ1;
        
        // Ensure both parts are positive and don't exceed available budget
        partQ1 = Math.max(0, Math.min(partQ1, remainingQ1));
        partQ2 = Math.max(0, Math.min(partQ2, remainingQ2));
        
        // If we couldn't fit all, adjust
        const assigned = partQ1 + partQ2;
        if (assigned < debtAmount) {
          // Force assign the remainder to whichever has more room
          const remainder = debtAmount - assigned;
          if (remainingQ1 - partQ1 > remainingQ2 - partQ2) {
            partQ1 += remainder;
          } else {
            partQ2 += remainder;
          }
        }
        
        if (partQ1 > 0) {
          firstDebts.push({
            id: debt.id,
            name: debt.name,
            amount: partQ1,
            fullAmount: debtAmount,
            type: 'debt',
            originalPaymentDay: debt.payment_day,
            isSplit: true,
            splitPercentage: Math.round((partQ1 / debtAmount) * 100),
          });
          usedBudgetQ1 += partQ1;
        }
        
        if (partQ2 > 0) {
          secondDebts.push({
            id: debt.id,
            name: debt.name,
            amount: partQ2,
            fullAmount: debtAmount,
            type: 'debt',
            originalPaymentDay: debt.payment_day,
            isSplit: true,
            splitPercentage: Math.round((partQ2 / debtAmount) * 100),
          });
          usedBudgetQ2 += partQ2;
        }
      }
    }
    
    const firstTotal = firstServicesTotal + usedBudgetQ1;
    const secondTotal = secondServicesTotal + usedBudgetQ2;
    
    return {
      first: {
        items: [...firstServices, ...firstDebts],
        total: firstTotal,
        balance: perPayment - firstTotal,
      },
      second: {
        items: [...secondServices, ...secondDebts],
        total: secondTotal,
        balance: perPayment - secondTotal,
      },
    };
  };
  
  const distribution = isBiweekly ? distributePayments() : null;
  
  // Check if there are split debts
  const hasSplitDebts = distribution?.first.items.some(i => i.isSplit) || 
                        distribution?.second.items.some(i => i.isSplit);
  
  // Check if any quincena is negative
  const hasNegativeBalance = distribution && 
    (distribution.first.balance < 0 || distribution.second.balance < 0);
    
  // Check if the distribution is highly unbalanced
  const isUnbalanced = distribution && 
    Math.abs(distribution.first.balance - distribution.second.balance) > (perPayment * 0.15);

  return (
    <div className="group relative rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-amber-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative p-4 border-b border-zinc-700/30 flex items-center gap-2">
        <div className="p-2 rounded-lg bg-amber-500/10 group-hover:bg-amber-500/20 transition-colors">
          <Lightbulb className="w-4 h-4 text-amber-400" />
        </div>
        <h3 className="font-semibold text-zinc-200">Pago Inteligente</h3>
        <span className="ml-auto text-xs px-2.5 py-1 rounded-full bg-zinc-700/50 text-zinc-400 font-medium">
          {isBiweekly ? 'Quincenal' : 'Mensual'}
        </span>
      </div>

      <div className="relative p-4 space-y-4">
        {isBiweekly && distribution ? (
          <>
            {/* Split debts notice */}
            {hasSplitDebts && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                <Split className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <div className="text-xs text-indigo-300">
                  <p className="font-medium">Distribución optimizada</p>
                  <p className="text-indigo-400/70 mt-0.5">Algunas deudas grandes se dividieron entre quincenas para equilibrar los pagos.</p>
                </div>
              </div>
            )}

            {/* Unbalanced warning */}
            {isUnbalanced && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div className="text-xs text-amber-300">
                  <p className="font-medium">Pagos desbalanceados</p>
                  <p className="text-amber-400/70 mt-0.5">Los gastos fijos hacen difícil equilibrar las quincenas.</p>
                </div>
              </div>
            )}

            {/* First Biweekly Period */}
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-700/30 hover:border-violet-500/20 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-lg bg-violet-500/10">
                  <Calendar className="w-3.5 h-3.5 text-violet-400" />
                </div>
                <span className="font-medium text-violet-300 text-sm">Primera Quincena</span>
                <span className="text-xs text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">Días 1-15</span>
              </div>
              
              {/* Items */}
              {distribution.first.items.length > 0 ? (
                <div className="space-y-2 mb-3">
                  {distribution.first.items.map((item, idx) => (
                    <div key={`${item.type}-${item.id}-${idx}`} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        {item.type === 'debt' ? (
                          <CreditCard className="w-3 h-3 text-rose-400" />
                        ) : (
                          <Home className="w-3 h-3 text-amber-400" />
                        )}
                        <span className="text-zinc-400">
                          {item.name}
                          {item.isSplit && <span className="text-indigo-400 ml-1">(50%)</span>}
                        </span>
                        {item.isSplit ? (
                          <span className="text-xs text-indigo-500 bg-indigo-500/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                            <ArrowDownUp className="w-2.5 h-2.5" />
                            dividida
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-600 bg-zinc-800/80 px-1.5 py-0.5 rounded">
                            día {item.originalPaymentDay}
                          </span>
                        )}
                      </div>
                      <span className="text-zinc-300 font-medium">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-600 mb-3 italic">Sin pagos en este período</p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-zinc-700/50">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-rose-400" />
                  <span className="text-sm text-zinc-400">Total a pagar:</span>
                </div>
                <span className="font-bold text-lg text-white">
                  {formatCurrency(distribution.first.total)}
                </span>
              </div>
              
              {/* Balance */}
              <div className={`mt-3 p-2.5 rounded-lg flex items-center justify-between ${
                distribution.first.balance >= 0 
                  ? 'bg-emerald-500/10 border border-emerald-500/20' 
                  : 'bg-red-500/10 border border-red-500/20'
              }`}>
                <span className={`text-xs font-medium ${distribution.first.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  Te queda:
                </span>
                <span className={`font-bold ${distribution.first.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {formatCurrency(distribution.first.balance)}
                </span>
              </div>
            </div>

            {/* Second Biweekly Period */}
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-700/30 hover:border-indigo-500/20 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 rounded-lg bg-indigo-500/10">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <span className="font-medium text-indigo-300 text-sm">Segunda Quincena</span>
                <span className="text-xs text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">Días 16-31</span>
              </div>
              
              {/* Items */}
              {distribution.second.items.length > 0 ? (
                <div className="space-y-2 mb-3">
                  {distribution.second.items.map((item, idx) => (
                    <div key={`${item.type}-${item.id}-${idx}`} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        {item.type === 'debt' ? (
                          <CreditCard className="w-3 h-3 text-rose-400" />
                        ) : (
                          <Home className="w-3 h-3 text-amber-400" />
                        )}
                        <span className="text-zinc-400">
                          {item.name}
                          {item.isSplit && <span className="text-indigo-400 ml-1">(50%)</span>}
                        </span>
                        {item.isSplit ? (
                          <span className="text-xs text-indigo-500 bg-indigo-500/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                            <ArrowDownUp className="w-2.5 h-2.5" />
                            dividida
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-600 bg-zinc-800/80 px-1.5 py-0.5 rounded">
                            día {item.originalPaymentDay}
                          </span>
                        )}
                      </div>
                      <span className="text-zinc-300 font-medium">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-600 mb-3 italic">Sin pagos en este período</p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-zinc-700/50">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-rose-400" />
                  <span className="text-sm text-zinc-400">Total a pagar:</span>
                </div>
                <span className="font-bold text-lg text-white">
                  {formatCurrency(distribution.second.total)}
                </span>
              </div>
              
              {/* Balance */}
              <div className={`mt-3 p-2.5 rounded-lg flex items-center justify-between ${
                distribution.second.balance >= 0 
                  ? 'bg-emerald-500/10 border border-emerald-500/20' 
                  : 'bg-red-500/10 border border-red-500/20'
              }`}>
                <span className={`text-xs font-medium ${distribution.second.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  Te queda:
                </span>
                <span className={`font-bold ${distribution.second.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {formatCurrency(distribution.second.balance)}
                </span>
              </div>
            </div>
          </>
        ) : (
          /* Monthly Payment */
          <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-700/30">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-violet-500/10">
                <Calendar className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <span className="font-medium text-violet-300 text-sm">Pago Mensual</span>
            </div>
            
            <div className="space-y-2 mb-3">
              {metrics.debts_detail.map(debt => (
                <div key={debt.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-3 h-3 text-rose-400" />
                    <span className="text-zinc-400">{debt.name}</span>
                    <span className="text-xs text-zinc-600 bg-zinc-800/80 px-1.5 py-0.5 rounded">día {debt.payment_day}</span>
                  </div>
                  <span className="text-zinc-300 font-medium">{formatCurrency(debt.monthly_payment)}</span>
                </div>
              ))}
              {metrics.services_detail.map(service => (
                <div key={service.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Home className="w-3 h-3 text-amber-400" />
                    <span className="text-zinc-400">{service.name}</span>
                    <span className="text-xs text-zinc-600 bg-zinc-800/80 px-1.5 py-0.5 rounded">día {service.payment_day || 15}</span>
                  </div>
                  <span className="text-zinc-300 font-medium">{formatCurrency(service.monthly_equivalent)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-700/50">
              <span className="text-sm text-zinc-400">Total mensual:</span>
              <span className="font-bold text-lg text-white">
                {formatCurrency(metrics.total_monthly_expenses)}
              </span>
            </div>
          </div>
        )}

        {/* Balance Summary */}
        <div className={`p-3 rounded-xl flex items-center gap-3 ${
          metrics.monthly_available >= 0 
            ? 'bg-emerald-500/10 border border-emerald-500/20' 
            : 'bg-red-500/10 border border-red-500/20'
        }`}>
          <CheckCircle2 className={`w-5 h-5 ${metrics.monthly_available >= 0 ? 'text-emerald-400' : 'text-red-400'}`} />
          <div>
            <span className={`text-sm font-medium ${metrics.monthly_available >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
              {isBiweekly && distribution
                ? `Balance promedio: ${formatCurrency((distribution.first.balance + distribution.second.balance) / 2)}/quincena`
                : `Después de pagos: ${formatCurrency(metrics.monthly_available)}`
              }
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
