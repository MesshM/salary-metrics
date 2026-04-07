'use client';

import { useState, useEffect, useMemo } from 'react';
import { api } from '@/lib/api';
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from '@/lib/utils';
import { Debt } from '@/types';
import { 
  X, 
  CreditCard, 
  Building2, 
  Hash, 
  DollarSign, 
  Calendar,
  TrendingDown,
  Percent,
  Clock,
  Calculator,
  Check,
  Loader2,
  Pencil
} from 'lucide-react';

interface DebtEditModalProps {
  isOpen: boolean;
  debt: Debt | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DebtEditModal({ isOpen, debt, onClose, onSuccess }: DebtEditModalProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    entity: '',
    total_installments: '',
    paid_installments: '',
    total_debt: '',
    installment_value: '',
    payment_day: '',
  });

  useEffect(() => {
    if (debt) {
      setForm({
        name: debt.name,
        entity: debt.entity,
        total_installments: debt.total_installments.toString(),
        paid_installments: debt.paid_installments.toString(),
        total_debt: formatNumberWithDots(debt.total_debt.toString()),
        installment_value: formatNumberWithDots(debt.installment_value.toString()),
        payment_day: debt.payment_day.toString(),
      });
    }
  }, [debt]);

  const calculations = useMemo(() => {
    const installments = parseInt(form.total_installments) || 0;
    const installmentValue = parseFloat(parseFormattedNumber(form.installment_value)) || 0;
    const totalDebt = parseFloat(parseFormattedNumber(form.total_debt)) || 0;
    const paidInstallments = parseInt(form.paid_installments) || 0;

    const totalWithInterest = installmentValue * installments;
    const totalInterest = totalWithInterest - totalDebt;
    const interestRate = totalDebt > 0 ? ((totalInterest / totalDebt) * 100) : 0;
    const remainingInstallments = installments - paidInstallments;
    const remainingAmount = remainingInstallments * installmentValue;

    return {
      totalWithInterest,
      totalInterest,
      interestRate,
      remainingInstallments,
      remainingAmount,
    };
  }, [form.total_installments, form.installment_value, form.total_debt, form.paid_installments]);

  const handleSubmit = async () => {
    if (!debt) return;

    setLoading(true);
    try {
      await api.updateDebt(debt.id, {
        name: form.name,
        entity: form.entity,
        total_installments: parseInt(form.total_installments),
        paid_installments: parseInt(form.paid_installments),
        total_debt: parseFloat(parseFormattedNumber(form.total_debt)),
        installment_value: parseFloat(parseFormattedNumber(form.installment_value)),
        payment_day: parseInt(form.payment_day),
      });
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating debt:', error);
    } finally {
      setLoading(false);
    }
  };

  const isValid = form.name && form.entity && form.total_installments && 
    form.total_debt && form.installment_value && form.payment_day;

  if (!isOpen || !debt) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-zinc-900/95 backdrop-blur-xl rounded-2xl border border-zinc-700/50 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-700/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10">
              <Pencil className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">Editar Deuda</h2>
              <p className="text-sm text-zinc-500">Modifica los detalles de tu deuda</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Name & Entity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-sm text-zinc-400 mb-2">
                <CreditCard className="w-3.5 h-3.5" />
                Nombre de la deuda
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm text-zinc-400 mb-2">
                <Building2 className="w-3.5 h-3.5" />
                Entidad
              </label>
              <input
                type="text"
                value={form.entity}
                onChange={(e) => setForm({ ...form, entity: e.target.value })}
                className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
              />
            </div>
          </div>

          {/* Installments & Paid */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-sm text-zinc-400 mb-2">
                <Hash className="w-3.5 h-3.5" />
                Total cuotas
              </label>
              <input
                type="number"
                value={form.total_installments}
                onChange={(e) => setForm({ ...form, total_installments: e.target.value })}
                className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm text-zinc-400 mb-2">
                <Check className="w-3.5 h-3.5" />
                Cuotas pagadas
              </label>
              <input
                type="number"
                min={0}
                max={parseInt(form.total_installments) || 0}
                value={form.paid_installments}
                onChange={(e) => setForm({ ...form, paid_installments: e.target.value })}
                className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm text-zinc-400 mb-2">
                <Calendar className="w-3.5 h-3.5" />
                Día de pago
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={form.payment_day}
                onChange={(e) => setForm({ ...form, payment_day: e.target.value })}
                className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
              />
            </div>
          </div>

          {/* Total Debt & Installment Value */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-sm text-zinc-400 mb-2">
                <DollarSign className="w-3.5 h-3.5" />
                Deuda total
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.total_debt}
                  onChange={(e) => setForm({ ...form, total_debt: formatNumberWithDots(parseFormattedNumber(e.target.value)) })}
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-8 pr-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm text-zinc-400 mb-2">
                <DollarSign className="w-3.5 h-3.5" />
                Valor de cuota
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.installment_value}
                  onChange={(e) => setForm({ ...form, installment_value: formatNumberWithDots(parseFormattedNumber(e.target.value)) })}
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-8 pr-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Calculations Summary */}
          <div className="rounded-xl bg-zinc-800/30 border border-zinc-700/30 overflow-hidden">
            <div className="px-4 py-3 bg-zinc-800/50 border-b border-zinc-700/30 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-zinc-400" />
              <span className="text-sm font-medium text-zinc-300">Resumen actualizado</span>
            </div>
            <div className="p-4 grid grid-cols-4 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-zinc-500 text-xs mb-1">
                  <DollarSign className="w-3 h-3" />
                  Suma cuotas
                </div>
                <p className="font-semibold text-zinc-200">{formatCurrency(calculations.totalWithInterest)}</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-zinc-500 text-xs mb-1">
                  <TrendingDown className="w-3 h-3" />
                  Intereses
                </div>
                <p className={`font-semibold ${calculations.totalInterest > 0 ? 'text-rose-400' : 'text-zinc-400'}`}>
                  {formatCurrency(calculations.totalInterest)}
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-zinc-500 text-xs mb-1">
                  <Hash className="w-3 h-3" />
                  Restantes
                </div>
                <p className="font-semibold text-amber-400">
                  {calculations.remainingInstallments} cuotas
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-zinc-500 text-xs mb-1">
                  <Clock className="w-3 h-3" />
                  Por pagar
                </div>
                <p className="font-semibold text-cyan-400">
                  {formatCurrency(calculations.remainingAmount)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-zinc-700/50">
          <button 
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!isValid || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
}
