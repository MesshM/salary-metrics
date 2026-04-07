'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { formatNumberWithDots, parseFormattedNumber } from '@/lib/utils';
import { Service, ServiceType } from '@/types';
import { 
  X, 
  Home,
  Zap, 
  Droplets, 
  Flame, 
  Wifi, 
  Smartphone,
  Building,
  Check,
  Loader2,
  Pencil,
  AlertCircle,
  Calendar
} from 'lucide-react';

interface ServiceEditModalProps {
  isOpen: boolean;
  service: Service | null;
  onClose: () => void;
  onSuccess: () => void;
}

const SERVICE_TYPES: { value: ServiceType; label: string; icon: React.ReactNode }[] = [
  { value: 'rent', label: 'Alquiler', icon: <Building className="w-5 h-5" /> },
  { value: 'electricity', label: 'Luz', icon: <Zap className="w-5 h-5" /> },
  { value: 'water', label: 'Agua', icon: <Droplets className="w-5 h-5" /> },
  { value: 'gas', label: 'Gas', icon: <Flame className="w-5 h-5" /> },
  { value: 'internet', label: 'Internet', icon: <Wifi className="w-5 h-5" /> },
  { value: 'cellphone', label: 'Celular', icon: <Smartphone className="w-5 h-5" /> },
];

export default function ServiceEditModal({ isOpen, service, onClose, onSuccess }: ServiceEditModalProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    average_value: '',
    is_bimonthly: false,
    payment_day: '15',
  });

  useEffect(() => {
    if (service) {
      setForm({
        name: service.name,
        average_value: formatNumberWithDots(service.average_value.toString()),
        is_bimonthly: service.is_bimonthly,
        payment_day: (service.payment_day || 15).toString(),
      });
    }
  }, [service]);

  const handleSubmit = async () => {
    if (!service) return;

    setLoading(true);
    try {
      await api.updateService(service.id, {
        name: form.name,
        average_value: parseFloat(parseFormattedNumber(form.average_value)),
        is_bimonthly: form.is_bimonthly,
        payment_day: parseInt(form.payment_day) || 15,
      });
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating service:', error);
    } finally {
      setLoading(false);
    }
  };

  const isValid = form.name && form.average_value;

  if (!isOpen || !service) return null;

  const serviceConfig = SERVICE_TYPES.find(s => s.value === service.service_type);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md bg-zinc-900/95 backdrop-blur-xl rounded-2xl border border-zinc-700/50 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-700/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/10">
              <Pencil className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">Editar Servicio</h2>
              <p className="text-sm text-zinc-500">Modifica los detalles del servicio</p>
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
          {/* Service Type Display */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/30">
            <div className="p-2.5 rounded-lg bg-sky-500/10 text-sky-400">
              {serviceConfig?.icon || <Home className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wide">Tipo de servicio</p>
              <p className="font-medium text-zinc-200">{serviceConfig?.label || service.service_type}</p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-sm text-zinc-400 mb-2 block">Nombre</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/50 transition-all"
            />
          </div>

          {/* Value */}
          <div>
            <label className="text-sm text-zinc-400 mb-2 block">Valor promedio</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">$</span>
              <input
                type="text"
                inputMode="numeric"
                value={form.average_value}
                onChange={(e) => setForm({ 
                  ...form, 
                  average_value: formatNumberWithDots(parseFormattedNumber(e.target.value))
                })}
                className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-8 pr-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/50 transition-all"
              />
            </div>
          </div>

          {/* Payment Day */}
          <div>
            <label className="text-sm text-zinc-400 mb-2 block">Día de pago</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="number"
                min="1"
                max="31"
                value={form.payment_day}
                onChange={(e) => setForm({ ...form, payment_day: e.target.value })}
                className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/50 transition-all"
              />
            </div>
            <p className="text-xs text-zinc-500 mt-1.5">
              {parseInt(form.payment_day) <= 15 
                ? '📅 Se asignará a la primera quincena' 
                : '📅 Se asignará a la segunda quincena'}
            </p>
          </div>

          {/* Bimonthly Toggle */}
          <div 
            onClick={() => setForm({ ...form, is_bimonthly: !form.is_bimonthly })}
            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
              form.is_bimonthly 
                ? 'bg-amber-500/10 border-amber-500/30' 
                : 'bg-zinc-800/30 border-zinc-700/50 hover:border-zinc-600/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${form.is_bimonthly ? 'bg-amber-500/20' : 'bg-zinc-700/50'}`}>
                <AlertCircle className={`w-4 h-4 ${form.is_bimonthly ? 'text-amber-400' : 'text-zinc-400'}`} />
              </div>
              <div>
                <p className={`font-medium ${form.is_bimonthly ? 'text-amber-300' : 'text-zinc-300'}`}>
                  Pago bimestral
                </p>
                <p className="text-xs text-zinc-500">El valor mensual será la mitad</p>
              </div>
            </div>
            <div className={`w-12 h-7 rounded-full p-1 transition-all ${
              form.is_bimonthly ? 'bg-amber-500' : 'bg-zinc-700'
            }`}>
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                form.is_bimonthly ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </div>
          </div>

          {/* Monthly Equivalent Preview */}
          {form.average_value && (
            <div className="p-4 rounded-xl bg-zinc-800/30 border border-zinc-700/30">
              <p className="text-xs text-zinc-500 mb-1">Valor mensual equivalente</p>
              <p className="text-xl font-bold text-emerald-400">
                ${formatNumberWithDots(
                  (parseFloat(parseFormattedNumber(form.average_value)) / (form.is_bimonthly ? 2 : 1)).toFixed(0)
                )}
              </p>
            </div>
          )}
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
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-400 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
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
