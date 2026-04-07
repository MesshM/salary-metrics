'use client';

import { useState } from 'react';
import { Service, ServiceCreate, ServiceType } from '@/types';
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from '@/lib/utils';
import { api } from '@/lib/api';
import ServiceEditModal from './ServiceEditModal';
import { 
  Home, 
  Plus, 
  Trash2, 
  Zap, 
  Droplets, 
  Flame, 
  Wifi, 
  Smartphone,
  X,
  Check,
  Loader2,
  AlertCircle,
  Pencil,
  Building,
  Calendar
} from 'lucide-react';

interface ServicesSectionProps {
  services: Service[];
  onRefresh: () => void;
}

const SERVICE_TYPES: { value: ServiceType; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'rent', label: 'Alquiler', icon: <Building className="w-4 h-4" />, color: 'indigo' },
  { value: 'electricity', label: 'Luz', icon: <Zap className="w-4 h-4" />, color: 'amber' },
  { value: 'water', label: 'Agua', icon: <Droplets className="w-4 h-4" />, color: 'sky' },
  { value: 'gas', label: 'Gas', icon: <Flame className="w-4 h-4" />, color: 'orange' },
  { value: 'internet', label: 'Internet', icon: <Wifi className="w-4 h-4" />, color: 'violet' },
  { value: 'cellphone', label: 'Celular', icon: <Smartphone className="w-4 h-4" />, color: 'emerald' },
];

const getServiceConfig = (type: ServiceType) => {
  return SERVICE_TYPES.find(s => s.value === type) || SERVICE_TYPES[0];
};

export default function ServicesSection({ services, onRefresh }: ServicesSectionProps) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState<number | string | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [form, setForm] = useState({
    service_type: '' as ServiceType,
    name: '',
    average_value: '',
    payment_day: '15',
  });

  const handleCreate = async () => {
    if (!form.service_type || !form.name || !form.average_value) return;

    setLoading('create');
    try {
      const data: ServiceCreate = {
        service_type: form.service_type,
        name: form.name,
        average_value: parseFloat(parseFormattedNumber(form.average_value)),
        is_bimonthly: form.service_type === 'water',
        payment_day: parseInt(form.payment_day) || 15,
      };
      await api.createService(data);
      setForm({ service_type: '' as ServiceType, name: '', average_value: '', payment_day: '15' });
      setShowForm(false);
      onRefresh();
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este servicio?')) return;
    setLoading(id);
    try {
      await api.deleteService(id);
      onRefresh();
    } finally {
      setLoading(null);
    }
  };

  const totalMonthly = services.reduce((sum, s) => sum + s.monthly_equivalent, 0);

  return (
    <>
    <section>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Home className="w-5 h-5 text-sky-400" />
          <h2 className="text-lg font-semibold">Servicios</h2>
          {services.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400">
              {formatCurrency(totalMonthly)}/mes
            </span>
          )}
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            showForm 
              ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700' 
              : 'bg-sky-500/10 text-sky-400 hover:bg-sky-500/20'
          }`}
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancelar' : 'Agregar'}
        </button>
      </div>

      <div className="group relative rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-sky-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        
        <div className="relative">
        {/* Add Form */}
        {showForm && (
          <div className="p-4 border-b border-zinc-700/30 bg-zinc-900/50">
            <div className="space-y-3">
              {/* Service Type Selection */}
              <div className="grid grid-cols-3 gap-2">
                {SERVICE_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => {
                      setForm({ 
                        ...form, 
                        service_type: type.value,
                        name: form.name || type.label,
                      });
                    }}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all text-xs ${
                      form.service_type === type.value
                        ? 'bg-sky-500/10 border-sky-500/30 text-sky-400'
                        : 'bg-zinc-800/30 border-zinc-700/50 text-zinc-400 hover:border-zinc-600/50'
                    }`}
                  >
                    {type.icon}
                    <span>{type.label}</span>
                  </button>
                ))}
              </div>

              {/* Name & Value */}
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Nombre"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500/50"
                />
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">$</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Valor"
                    value={form.average_value}
                    onChange={(e) => setForm({ 
                      ...form, 
                      average_value: formatNumberWithDots(parseFormattedNumber(e.target.value))
                    })}
                    className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg pl-7 pr-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500/50"
                  />
                </div>

                {/* Payment Day */}
                <div className="relative">
                  <Calendar className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="number"
                    min="1"
                    max="31"
                    placeholder="Día de pago"
                    value={form.payment_day}
                    onChange={(e) => setForm({ ...form, payment_day: e.target.value })}
                    className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-lg pl-7 pr-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500/50"
                  />
                </div>
              </div>

              {/* Bimonthly Notice */}
              {form.service_type === 'water' && (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>El agua es bimestral, el valor mensual será la mitad.</span>
                </div>
              )}

              {/* Submit */}
              <button
                onClick={handleCreate}
                disabled={!form.service_type || !form.name || !form.average_value || loading === 'create'}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading === 'create' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Guardar
              </button>
            </div>
          </div>
        )}

        {/* Services List */}
        {services.length === 0 ? (
          <div className="p-8 text-center">
            <div className="inline-flex p-3 rounded-full bg-zinc-800/50 mb-3">
              <Home className="w-6 h-6 text-zinc-500" />
            </div>
            <p className="text-sm text-zinc-500">Sin servicios registrados</p>
          </div>
        ) : (
          <div className="p-3 space-y-2">
            {services.map((service) => {
              const config = getServiceConfig(service.service_type);
              const isLoading = loading === service.id;
              
              return (
                <div
                  key={service.id}
                  className="group flex items-center justify-between p-3 rounded-xl bg-zinc-900/50 border border-zinc-700/30 hover:border-zinc-600/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-zinc-800/50 text-zinc-400">
                      {config.icon}
                    </div>
                    <div>
                      <h3 className="font-medium text-sm text-zinc-200">{service.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-zinc-400">{formatCurrency(service.average_value)}</span>
                        {service.is_bimonthly && (
                          <>
                            <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400">bim.</span>
                            <span className="text-xs text-emerald-400">→ {formatCurrency(service.monthly_equivalent)}/mes</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setEditingService(service)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-sky-400 hover:bg-sky-500/10 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(service.id)}
                      disabled={isLoading}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 transition-all"
                    >
                      {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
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

    <ServiceEditModal
      isOpen={!!editingService}
      service={editingService}
      onClose={() => setEditingService(null)}
      onSuccess={onRefresh}
    />
    </>
  );
}
