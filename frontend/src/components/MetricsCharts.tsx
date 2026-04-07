'use client';

import { Metrics } from '@/types';
import { formatCurrency, formatNumber } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { 
  TrendingUp, 
  Wallet, 
  PiggyBank,
  ArrowRight,
  CalendarDays,
  CircleDollarSign
} from 'lucide-react';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

interface MetricsChartsProps {
  metrics: Metrics;
}

const COLORS = {
  income: '#10b981',
  debts: '#f43f5e',
  services: '#f59e0b',
  available: '#06b6d4',
  savings: '#8b5cf6',
  gradient1: '#6366f1',
  gradient2: '#8b5cf6',
};

export default function MetricsCharts({ metrics }: MetricsChartsProps) {
  const isPositive = metrics.monthly_available >= 0;
  const usagePercent = Math.min((metrics.total_monthly_expenses / metrics.net_salary) * 100, 100);

  // ECharts option for Usage Gauge
  const gaugeOption = {
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        center: ['50%', '55%'],
        radius: '90%',
        min: 0,
        max: 100,
        splitNumber: 5,
        axisLine: {
          lineStyle: {
            width: 18,
            color: [
              [usagePercent / 100, {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 0,
                colorStops: [
                  { offset: 0, color: '#6366f1' },
                  { offset: 0.5, color: '#8b5cf6' },
                  { offset: 1, color: '#a855f7' }
                ]
              }],
              [1, 'rgba(255,255,255,0.08)']
            ]
          }
        },
        pointer: {
          show: false
        },
        axisTick: {
          show: false
        },
        splitLine: {
          show: false
        },
        axisLabel: {
          show: false
        },
        title: {
          show: false
        },
        detail: {
          valueAnimation: true,
          fontSize: 28,
          fontWeight: 'bold',
          color: '#fff',
          offsetCenter: [0, '0%'],
          formatter: '{value}%'
        },
        data: [{ value: Math.round(usagePercent) }]
      },
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        center: ['50%', '55%'],
        radius: '75%',
        min: 0,
        max: 100,
        axisLine: {
          lineStyle: {
            width: 4,
            color: [[1, 'rgba(255,255,255,0.03)']]
          }
        },
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          fontSize: 12,
          color: '#71717a',
          offsetCenter: [0, '30%'],
          formatter: 'utilizado'
        },
        data: [{ value: 0 }]
      }
    ]
  };

  // ECharts option for Distribution - Polar Area / Rose Chart
  const distributionOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(24, 24, 27, 0.95)',
      borderColor: 'rgba(63, 63, 70, 0.5)',
      borderWidth: 1,
      borderRadius: 12,
      textStyle: { color: '#fff' },
      formatter: (params: any) => {
        return `<div style="padding: 4px 0">
          <span style="color: ${params.color}">●</span> 
          <span style="margin-left: 6px; font-weight: 500">${params.name}</span>
          <br/>
          <span style="font-size: 16px; font-weight: bold; margin-left: 14px">$${formatNumber(params.value)}</span>
          <span style="color: #71717a; margin-left: 8px">${params.percent}%</span>
        </div>`;
      }
    },
    legend: {
      bottom: 0,
      textStyle: { color: '#a1a1aa', fontSize: 11 },
      itemGap: 20,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8
    },
    series: [
      {
        type: 'pie',
        radius: ['35%', '70%'],
        center: ['50%', '42%'],
        roseType: 'area',
        itemStyle: {
          borderRadius: 8,
          borderColor: 'rgba(24, 24, 27, 0.8)',
          borderWidth: 3,
          shadowBlur: 20,
          shadowColor: 'rgba(0, 0, 0, 0.3)'
        },
        label: {
          show: false
        },
        emphasis: {
          scale: true,
          scaleSize: 8,
          itemStyle: {
            shadowBlur: 30,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        data: [
          { value: metrics.total_monthly_debts, name: 'Deudas', itemStyle: { color: COLORS.debts } },
          { value: metrics.total_monthly_services, name: 'Servicios', itemStyle: { color: COLORS.services } },
          { value: Math.max(metrics.monthly_available, 0), name: 'Disponible', itemStyle: { color: COLORS.available } }
        ].filter(d => d.value > 0)
      }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Main Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Income */}
        <div className="group relative p-5 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-emerald-500/30 hover:bg-zinc-800/60 transition-all duration-300 cursor-default overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="flex items-center gap-2 text-emerald-400 mb-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider">Ingreso Neto</span>
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(metrics.net_salary)}</p>
            {metrics.payment_frequency === 'biweekly' && (
              <p className="text-xs text-zinc-500 mt-2 flex items-center gap-1">
                <CalendarDays className="w-3 h-3" />
                {formatCurrency(metrics.per_payment)} / quincena
              </p>
            )}
          </div>
        </div>

        {/* Total Expenses */}
        <div className="group relative p-5 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-rose-500/30 hover:bg-zinc-800/60 transition-all duration-300 cursor-default overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="flex items-center gap-2 text-rose-400 mb-3">
              <div className="p-2 rounded-lg bg-rose-500/10 group-hover:bg-rose-500/20 transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider">Gastos Fijos</span>
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(metrics.total_monthly_expenses)}</p>
            <p className="text-xs text-zinc-500 mt-2">
              {((metrics.total_monthly_expenses / metrics.net_salary) * 100).toFixed(1)}% del ingreso
            </p>
          </div>
        </div>

        {/* Available */}
        <div className={`group relative p-5 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border transition-all duration-300 cursor-default overflow-hidden ${
          isPositive 
            ? 'border-zinc-700/30 hover:border-cyan-500/30' 
            : 'border-zinc-700/30 hover:border-red-500/30'
        } hover:bg-zinc-800/60`}>
          <div className={`absolute inset-0 bg-gradient-to-br ${isPositive ? 'from-cyan-500/5' : 'from-red-500/5'} to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
          <div className="relative">
            <div className={`flex items-center gap-2 mb-3 ${isPositive ? 'text-cyan-400' : 'text-red-400'}`}>
              <div className={`p-2 rounded-lg ${isPositive ? 'bg-cyan-500/10 group-hover:bg-cyan-500/20' : 'bg-red-500/10 group-hover:bg-red-500/20'} transition-colors`}>
                <Wallet className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider">Disponible</span>
            </div>
            <p className={`text-2xl font-bold ${isPositive ? 'text-white' : 'text-red-400'}`}>
              {formatCurrency(metrics.monthly_available)}
            </p>
            {metrics.payment_frequency === 'biweekly' && (
              <p className="text-xs text-zinc-500 mt-2">
                {formatCurrency(metrics.per_payment_available)} / quincena
              </p>
            )}
          </div>
        </div>

        {/* Suggested Savings */}
        <div className="group relative p-5 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-violet-500/30 hover:bg-zinc-800/60 transition-all duration-300 cursor-default overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="flex items-center gap-2 text-violet-400 mb-3">
              <div className="p-2 rounded-lg bg-violet-500/10 group-hover:bg-violet-500/20 transition-colors">
                <PiggyBank className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider">Ahorro Sugerido</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(Math.max(metrics.monthly_available * 0.2, 0))}
            </p>
            <p className="text-xs text-zinc-500 mt-2">20% del disponible</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gauge - Usage */}
        <div className="group relative p-6 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-indigo-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <h3 className="text-sm font-semibold text-zinc-300 mb-2 flex items-center gap-2">
              <CircleDollarSign className="w-4 h-4 text-indigo-400" />
              Uso del Ingreso
            </h3>
            <div className="h-[200px]">
              <ReactECharts option={gaugeOption} style={{ height: '100%', width: '100%' }} />
            </div>
            <div className="flex justify-center gap-6 mt-2">
              <div className="text-center">
                <p className="text-xs text-zinc-500">Gastos</p>
                <p className="text-sm font-semibold text-rose-400">{formatCurrency(metrics.total_monthly_expenses)}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-zinc-500">Libre</p>
                <p className="text-sm font-semibold text-cyan-400">{formatCurrency(Math.max(metrics.monthly_available, 0))}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Rose Chart - Distribution */}
        <div className="group relative p-6 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-amber-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <h3 className="text-sm font-semibold text-zinc-300 mb-2">Distribución del Ingreso</h3>
            <div className="h-[240px]">
              <ReactECharts option={distributionOption} style={{ height: '100%', width: '100%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Debts Breakdown */}
        {metrics.debts_detail.length > 0 && (
          <div className="group relative p-5 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-rose-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">Deudas Mensuales</h4>
              <div className="space-y-3">
                {metrics.debts_detail.map((debt) => (
                  <div key={debt.id} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-rose-500" />
                      <span className="text-sm text-zinc-300">{debt.name}</span>
                      <span className="text-xs text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded">día {debt.payment_day}</span>
                    </div>
                    <span className="text-sm font-semibold text-zinc-200">{formatCurrency(debt.monthly_payment)}</span>
                  </div>
                ))}
                <div className="pt-3 border-t border-zinc-700/50 flex justify-between items-center">
                  <span className="text-sm font-semibold text-zinc-400">Total</span>
                  <span className="text-sm font-bold text-rose-400">{formatCurrency(metrics.total_monthly_debts)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Services Breakdown */}
        {metrics.services_detail.length > 0 && (
          <div className="group relative p-5 rounded-2xl bg-zinc-800/40 backdrop-blur-sm border border-zinc-700/30 hover:border-amber-500/30 hover:bg-zinc-800/60 transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">Servicios Mensuales</h4>
              <div className="space-y-3">
                {metrics.services_detail.map((service) => (
                  <div key={service.id} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="text-sm text-zinc-300">{service.name}</span>
                      {service.is_bimonthly && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-medium">bim.</span>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-zinc-200">{formatCurrency(service.monthly_equivalent)}</span>
                  </div>
                ))}
                <div className="pt-3 border-t border-zinc-700/50 flex justify-between items-center">
                  <span className="text-sm font-semibold text-zinc-400">Total</span>
                  <span className="text-sm font-bold text-amber-400">{formatCurrency(metrics.total_monthly_services)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
