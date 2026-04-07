'use client';

import { useState, useEffect } from 'react';
import { Payroll, PayrollCreate, PaymentFrequency } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { api } from '@/lib/api';
import { 
  Banknote, 
  Calculator, 
  Pencil, 
  Bus, 
  Heart, 
  Building2,
  Calendar,
  Check,
  X,
  Loader2
} from 'lucide-react';

interface PayrollSectionProps {
  payroll: Payroll | null;
  onRefresh: () => void;
}

const TRANSPORT_SUBSIDY = 249095;

// Format number with dots for thousands (Colombian style)
const formatNumberWithDots = (value: string): string => {
  // Remove all non-digit characters
  const digits = value.replace(/\D/g, '');
  // Format with dots
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// Parse formatted number back to raw number
const parseFormattedNumber = (value: string): string => {
  return value.replace(/\./g, '');
};

export default function PayrollSection({ payroll, onRefresh }: PayrollSectionProps) {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [displayValue, setDisplayValue] = useState('');
  const [form, setForm] = useState({
    gross_salary: '',
    include_transport_subsidy: false,
    payment_frequency: 'monthly' as PaymentFrequency,
  });

  // Set editing mode only when there's no payroll and we haven't started editing yet
  useEffect(() => {
    if (!payroll && !loading) {
      setEditing(true);
    }
  }, [payroll, loading]);

  useEffect(() => {
    if (payroll) {
      const salaryStr = payroll.gross_salary.toString();
      setForm({
        gross_salary: salaryStr,
        include_transport_subsidy: payroll.include_transport_subsidy,
        payment_frequency: payroll.payment_frequency,
      });
      setDisplayValue(formatNumberWithDots(salaryStr));
      setEditing(false);
    }
  }, [payroll]);

  const handleSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = parseFormattedNumber(e.target.value);
    const formattedValue = formatNumberWithDots(rawValue);
    setDisplayValue(formattedValue);
    setForm({ ...form, gross_salary: rawValue });
  };

  const handleSave = async () => {
    if (!form.gross_salary) return;

    setLoading(true);
    try {
      const data: PayrollCreate = {
        gross_salary: parseFloat(form.gross_salary),
        include_transport_subsidy: form.include_transport_subsidy,
        payment_frequency: form.payment_frequency,
      };
      
      if (payroll) {
        await api.updatePayroll(payroll.id, data);
      } else {
        await api.createPayroll(data);
      }
      
      setEditing(false);
      await onRefresh();
    } catch (error) {
      console.error('Error saving payroll:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate preview values
  const grossSalary = parseFloat(form.gross_salary) || 0;
  const totalWithSubsidy = form.include_transport_subsidy ? grossSalary + TRANSPORT_SUBSIDY : grossSalary;
  const healthDeduction = grossSalary * 0.04;
  const pensionDeduction = grossSalary * 0.04;
  const totalDeductions = healthDeduction + pensionDeduction;
  const netSalary = totalWithSubsidy - totalDeductions;
  const perPayment = form.payment_frequency === 'biweekly' ? netSalary / 2 : netSalary;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Banknote className="w-5 h-5 text-violet-400" />
          <h2 className="text-lg font-semibold">Nómina</h2>
        </div>
        {payroll && !editing && (
          <button
            onClick={() => {
              setDisplayValue(formatNumberWithDots(payroll.gross_salary.toString()));
              setEditing(true);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-all"
          >
            <Pencil className="w-4 h-4" />
            Editar
          </button>
        )}
      </div>

      <div className="group relative rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-violet-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        
        <div className="relative">
        {editing ? (
          <div className="p-6 space-y-6">
            {/* Salary Input */}
            <div>
              <label className="text-sm text-zinc-400 mb-2 block">Salario bruto mensual</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="1.800.000"
                  value={displayValue}
                  onChange={handleSalaryChange}
                  className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-8 pr-4 py-3 text-lg text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
                />
              </div>
            </div>

            {/* Transport Subsidy Toggle */}
            <div 
              onClick={() => setForm({ ...form, include_transport_subsidy: !form.include_transport_subsidy })}
              className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                form.include_transport_subsidy 
                  ? 'bg-emerald-500/10 border-emerald-500/30' 
                  : 'bg-zinc-800/30 border-zinc-700/50 hover:border-zinc-600/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${form.include_transport_subsidy ? 'bg-emerald-500/20' : 'bg-zinc-700/50'}`}>
                  <Bus className={`w-5 h-5 ${form.include_transport_subsidy ? 'text-emerald-400' : 'text-zinc-400'}`} />
                </div>
                <div>
                  <p className={`font-medium ${form.include_transport_subsidy ? 'text-emerald-300' : 'text-zinc-300'}`}>
                    Subsidio de transporte
                  </p>
                  <p className="text-sm text-zinc-500">+{formatCurrency(TRANSPORT_SUBSIDY)} mensuales</p>
                </div>
              </div>
              <div className={`w-12 h-7 rounded-full p-1 transition-all ${
                form.include_transport_subsidy ? 'bg-emerald-500' : 'bg-zinc-700'
              }`}>
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  form.include_transport_subsidy ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </div>
            </div>

            {/* Payment Frequency */}
            <div>
              <label className="text-sm text-zinc-400 mb-3 block">Frecuencia de pago</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, payment_frequency: 'monthly' })}
                  className={`p-4 rounded-xl border transition-all ${
                    form.payment_frequency === 'monthly'
                      ? 'bg-violet-500/10 border-violet-500/30 ring-2 ring-violet-500/20'
                      : 'bg-zinc-800/30 border-zinc-700/50 hover:border-zinc-600/50'
                  }`}
                >
                  <Calendar className={`w-5 h-5 mx-auto mb-2 ${
                    form.payment_frequency === 'monthly' ? 'text-violet-400' : 'text-zinc-400'
                  }`} />
                  <p className={`font-medium ${form.payment_frequency === 'monthly' ? 'text-violet-300' : 'text-zinc-300'}`}>
                    Mensual
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">1 pago al mes</p>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, payment_frequency: 'biweekly' })}
                  className={`p-4 rounded-xl border transition-all ${
                    form.payment_frequency === 'biweekly'
                      ? 'bg-violet-500/10 border-violet-500/30 ring-2 ring-violet-500/20'
                      : 'bg-zinc-800/30 border-zinc-700/50 hover:border-zinc-600/50'
                  }`}
                >
                  <Calendar className={`w-5 h-5 mx-auto mb-2 ${
                    form.payment_frequency === 'biweekly' ? 'text-violet-400' : 'text-zinc-400'
                  }`} />
                  <p className={`font-medium ${form.payment_frequency === 'biweekly' ? 'text-violet-300' : 'text-zinc-300'}`}>
                    Quincenal
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">2 pagos al mes</p>
                </button>
              </div>
            </div>

            {/* Preview Calculations */}
            {grossSalary > 0 && (
              <div className="rounded-xl bg-zinc-800/30 border border-zinc-700/50 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Calculator className="w-4 h-4 text-zinc-400" />
                  <h4 className="text-sm font-medium text-zinc-400">Vista previa de deducciones</h4>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-rose-400" />
                      <span className="text-xs text-zinc-500">Salud (4%)</span>
                    </div>
                    <p className="text-rose-400 font-medium">-{formatCurrency(healthDeduction)}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-xs text-zinc-500">Pensión (4%)</span>
                    </div>
                    <p className="text-amber-400 font-medium">-{formatCurrency(pensionDeduction)}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-zinc-500 block">Total deducciones</span>
                    <p className="text-rose-400 font-semibold">-{formatCurrency(totalDeductions)}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-zinc-500 block">Salario neto</span>
                    <p className="text-emerald-400 font-semibold">{formatCurrency(netSalary)}</p>
                  </div>
                </div>
                {form.payment_frequency === 'biweekly' && (
                  <div className="mt-4 pt-4 border-t border-zinc-700/50 text-center">
                    <span className="text-xs text-zinc-500">Por quincena recibirás</span>
                    <p className="text-emerald-400 font-bold text-xl">{formatCurrency(perPayment)}</p>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-2">
              {payroll && (
                <button
                  onClick={() => setEditing(false)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-zinc-200 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 transition-all"
                >
                  <X className="w-4 h-4" />
                  Cancelar
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={!form.gross_salary || loading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Guardar
              </button>
            </div>
          </div>
        ) : payroll ? (
          <div className="p-6">
            {/* Summary Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="space-y-1">
                <span className="text-xs text-zinc-500">Salario bruto</span>
                <p className="text-lg font-semibold text-zinc-200">{formatCurrency(payroll.gross_salary)}</p>
              </div>
              {payroll.include_transport_subsidy && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <Bus className="w-3 h-3 text-emerald-400" />
                    <span className="text-xs text-zinc-500">Subsidio transporte</span>
                  </div>
                  <p className="text-lg font-semibold text-emerald-400">+{formatCurrency(payroll.transport_subsidy)}</p>
                </div>
              )}
              <div className="space-y-1">
                <span className="text-xs text-zinc-500">Deducciones (8%)</span>
                <p className="text-lg font-semibold text-rose-400">-{formatCurrency(payroll.total_deductions)}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-emerald-400">Salario neto</span>
                <p className="text-xl font-bold text-emerald-400">{formatCurrency(payroll.net_salary)}</p>
              </div>
            </div>

            {/* Biweekly Highlight */}
            {payroll.payment_frequency === 'biweekly' && (
              <div className="flex items-center justify-center p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20">
                <div className="text-center">
                  <span className="text-sm text-violet-300">Pago quincenal</span>
                  <p className="text-2xl font-bold text-violet-400">{formatCurrency(payroll.per_payment)}</p>
                </div>
              </div>
            )}

            {/* Frequency Toggle */}
            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={async () => {
                  if (payroll.payment_frequency !== 'monthly') {
                    await api.updatePayroll(payroll.id, { payment_frequency: 'monthly' });
                    onRefresh();
                  }
                }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                  payroll.payment_frequency === 'monthly' 
                    ? 'bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/30' 
                    : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700/50 hover:text-zinc-400'
                }`}
              >
                Mensual
              </button>
              <button
                onClick={async () => {
                  if (payroll.payment_frequency !== 'biweekly') {
                    await api.updatePayroll(payroll.id, { payment_frequency: 'biweekly' });
                    onRefresh();
                  }
                }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                  payroll.payment_frequency === 'biweekly' 
                    ? 'bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/30' 
                    : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700/50 hover:text-zinc-400'
                }`}
              >
                Quincenal
              </button>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="inline-flex p-4 rounded-full bg-violet-500/10 mb-4">
              <Banknote className="w-8 h-8 text-violet-400" />
            </div>
            <p className="text-zinc-400">Configura tu nómina para empezar</p>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
