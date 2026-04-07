'use client';

import { useState } from 'react';
import { Debt } from '@/types';
import { formatCurrency, formatShortDate } from '@/lib/utils';
import { api } from '@/lib/api';
import DebtModal from './DebtModal';
import DebtEditModal from './DebtEditModal';
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  CheckCircle, 
  Building2, 
  Calendar,
  TrendingDown,
  Loader2,
  Clock,
  Pencil
} from 'lucide-react';

interface DebtSectionProps {
  debts: Debt[];
  onRefresh: () => void;
}

export default function DebtSection({ debts, onRefresh }: DebtSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [loading, setLoading] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta deuda?')) return;
    setLoading(id);
    try {
      await api.deleteDebt(id);
      onRefresh();
    } finally {
      setLoading(null);
    }
  };

  const handlePayInstallment = async (id: number) => {
    setLoading(id);
    try {
      await api.payInstallment(id);
      onRefresh();
    } finally {
      setLoading(null);
    }
  };

  const totalDebt = debts.reduce((sum, d) => sum + d.remaining_amount, 0);
  const totalMonthly = debts.reduce((sum, d) => sum + d.installment_value, 0);

  return (
    <>
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-rose-400" />
            <h2 className="text-lg font-semibold">Deudas</h2>
            {debts.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400">
                {debts.length}
              </span>
            )}
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Agregar
          </button>
        </div>

        <div className="group relative rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-rose-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className="relative">
            {debts.length === 0 ? (
              <div className="p-8 text-center">
                <div className="inline-flex p-3 rounded-full bg-zinc-800/50 mb-3">
                  <CreditCard className="w-6 h-6 text-zinc-500" />
                </div>
                <p className="text-sm text-zinc-500">Sin deudas registradas 🎉</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-700/30">
                {/* Summary Header */}
                <div className="p-3 bg-zinc-900/50 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">Total: <span className="text-rose-400 font-medium">{formatCurrency(totalDebt)}</span></span>
                  <span className="text-zinc-500">Mensual: <span className="text-zinc-300 font-medium">{formatCurrency(totalMonthly)}</span></span>
                </div>

                {/* Debt List */}
                {debts.map((debt) => {
                  const progress = (debt.paid_installments / debt.total_installments) * 100;
                  const isLoading = loading === debt.id;
                  
                  return (
                    <div key={debt.id} className="p-4 hover:bg-zinc-800/30 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-2">
                          <div className="p-1.5 rounded-lg bg-rose-500/10 mt-0.5">
                            <Building2 className="w-3.5 h-3.5 text-rose-400" />
                          </div>
                          <div>
                            <h3 className="font-medium text-sm text-zinc-200">{debt.name}</h3>
                            <p className="text-xs text-zinc-500">{debt.entity}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                            <Calendar className="w-3 h-3" />
                            {debt.payment_day}
                          </span>
                          <button
                            onClick={() => setEditingDebt(debt)}
                            className="p-1 rounded text-zinc-500 hover:text-amber-400 hover:bg-amber-500/10 transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-xs mb-3">
                        <div>
                          <span className="text-zinc-500 block">Cuota</span>
                          <span className="text-zinc-200 font-medium">{formatCurrency(debt.installment_value)}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 block">Restante</span>
                          <span className="text-zinc-200 font-medium">{formatCurrency(debt.remaining_amount)}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 flex items-center gap-0.5">
                            <TrendingDown className="w-3 h-3 text-rose-400" />
                            Interés
                          </span>
                          <span className="text-rose-400 font-medium">{formatCurrency(debt.total_interest)}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            Fin
                          </span>
                          <span className="text-zinc-200 font-medium">{formatShortDate(debt.estimated_end_date)}</span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-zinc-500 w-12 text-right">
                          {debt.paid_installments}/{debt.total_installments}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handlePayInstallment(debt.id)}
                          disabled={debt.remaining_installments === 0 || isLoading}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          {isLoading ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <CheckCircle className="w-3 h-3" />
                          )}
                          Pagar cuota
                        </button>
                        <button
                          onClick={() => handleDelete(debt.id)}
                          disabled={isLoading}
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <DebtModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          setIsModalOpen(false);
          onRefresh();
        }}
      />

      <DebtEditModal
        isOpen={!!editingDebt}
        debt={editingDebt}
        onClose={() => setEditingDebt(null)}
        onSuccess={onRefresh}
      />
    </>
  );
}
