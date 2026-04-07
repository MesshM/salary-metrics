'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { api } from '@/lib/api';
import { Debt, Service, Payroll, Metrics } from '@/types';
import DebtSection from '@/components/DebtSection';
import ServicesSection from '@/components/ServicesSection';
import PayrollSection from '@/components/PayrollSection';
import SmartPayment from '@/components/SmartPayment';
import SavingsModule from '@/components/SavingsModule';
import { 
  Wallet, 
  AlertTriangle, 
  Loader2,
  LayoutDashboard
} from 'lucide-react';

// Dynamic import for charts (client-side only)
const MetricsCharts = dynamic(() => import('@/components/MetricsCharts'), { 
  ssr: false,
  loading: () => (
    <div className="h-[400px] flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
    </div>
  )
});

export default function Home() {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [payroll, setPayroll] = useState<Payroll | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [debtsData, servicesData] = await Promise.all([
        api.getDebts(),
        api.getServices(),
      ]);
      setDebts(debtsData);
      setServices(servicesData);
      setBackendError(false);

      try {
        const payrollData = await api.getCurrentPayroll();
        setPayroll(payrollData);

        const metricsData = await api.getMetrics();
        setMetrics(metricsData);
      } catch {
        setPayroll(null);
        setMetrics(null);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setBackendError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-400" />
        <p className="text-sm text-zinc-400">Cargando datos financieros...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen pb-8">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[var(--background)]/80 border-b border-zinc-800/50">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20">
              <Wallet className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Salary Metrics</h1>
              <p className="text-xs text-zinc-500">Gestión inteligente de finanzas</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-6 py-6">
        {/* Backend Error Alert */}
        {backendError && (
          <div className="flex items-start gap-4 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 mb-6">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-amber-300">Backend no disponible</p>
              <p className="text-sm text-amber-400/70 mt-1">
                Inicia el servidor con:{' '}
                <code className="px-2 py-0.5 rounded bg-zinc-800/80 text-amber-300 text-xs">
                  py -3.12 -m uvicorn main:app --reload
                </code>
              </p>
            </div>
          </div>
        )}

        {/* Main Layout - Dashboard Style */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* Left Column - Main Content (Payroll + Metrics) */}
          <div className="xl:col-span-8 space-y-6">
            {/* Payroll Section */}
            <PayrollSection payroll={payroll} onRefresh={fetchData} />

            {/* Metrics with Charts */}
            {metrics && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <LayoutDashboard className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-semibold">Dashboard Financiero</h2>
                </div>
                <MetricsCharts metrics={metrics} />
              </section>
            )}

            {/* Smart Payment & Savings - Side by Side on large screens */}
            {metrics && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SmartPayment metrics={metrics} />
                <SavingsModule metrics={metrics} />
              </div>
            )}
          </div>

          {/* Right Column - Debts & Services */}
          <div className="xl:col-span-4 space-y-6">
            <DebtSection debts={debts} onRefresh={fetchData} />
            <ServicesSection services={services} onRefresh={fetchData} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 border-t border-zinc-800/50">
        <div className="max-w-[1600px] mx-auto px-6 py-6">
          <p className="text-center text-xs text-zinc-600">
            Salary Metrics © {new Date().getFullYear()} — Gestiona tus finanzas de forma inteligente
          </p>
        </div>
      </footer>
    </main>
  );
}
