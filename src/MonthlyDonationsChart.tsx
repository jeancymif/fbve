import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { SupportedLanguage } from './translations';

export interface MonthlyDonationPoint {
  month: string;
  amountUSD: number;
  donationsCount: number;
}

export const DEFAULT_MONTHLY_DONATIONS: MonthlyDonationPoint[] = [
  { month: 'Juin', amountUSD: 2450, donationsCount: 42 },
  { month: 'Juil', amountUSD: 3180, donationsCount: 56 },
  { month: 'Août', amountUSD: 2890, donationsCount: 49 },
  { month: 'Sep', amountUSD: 4120, donationsCount: 74 },
  { month: 'Oct', amountUSD: 4860, donationsCount: 88 },
  { month: 'Nov', amountUSD: 5680, donationsCount: 103 },
];

interface MonthlyDonationsChartProps {
  data: MonthlyDonationPoint[];
  lang: SupportedLanguage;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    payload?: MonthlyDonationPoint;
  }>;
  label?: string;
}

const DonationChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  const amount = item?.amountUSD ?? Number(payload[0]?.value ?? 0);
  const count = item?.donationsCount ?? 0;

  return (
    <div className="bg-slate-950/95 border border-slate-700 rounded-2xl px-4 py-3 shadow-2xl text-xs space-y-1">
      <div className="font-black text-amber-400 uppercase tracking-wider">{label} 2026</div>
      <div className="text-white font-bold">
        Total collecté : <span className="text-blue-400">${amount.toLocaleString()} USD</span>
      </div>
      <div className="text-slate-400 text-[11px]">
        {count} contribution{count > 1 ? 's' : ''} validée{count > 1 ? 's' : ''}
      </div>
    </div>
  );
};

export const MonthlyDonationsChart: React.FC<MonthlyDonationsChartProps> = ({ data, lang }) => {
  const safeData = data.length > 0 ? data : DEFAULT_MONTHLY_DONATIONS;
  const totalPeriodUSD = safeData.reduce((sum, item) => sum + item.amountUSD, 0);
  const maxAmount = Math.max(...safeData.map((d) => d.amountUSD), 1);
  const latestPoint = safeData[safeData.length - 1];
  const previousPoint = safeData.length >= 2 ? safeData[safeData.length - 2] : null;
  const growthPercent =
    previousPoint && previousPoint.amountUSD > 0
      ? Math.round(((latestPoint.amountUSD - previousPoint.amountUSD) / previousPoint.amountUSD) * 100)
      : 0;

  return (
    <div className="bg-slate-800/90 rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-500/15 rounded-2xl text-blue-400 border border-blue-500/30 shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-black text-white">
              {lang === 'FR' ? 'Évolution Mensuelle des Dons' : 'Monthly Donations Evolution'}
            </h3>
            <p className="text-xs text-slate-400">
              {lang === 'FR'
                ? 'Volume mensuel des dons validés (USD) sur les 6 derniers mois'
                : 'Monthly validated donor contributions (USD) over the last 6 months'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-900/90 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs">
            <span className="text-slate-400 mr-1.5">Total (6 mois) :</span>
            <strong className="text-white">${totalPeriodUSD.toLocaleString()} USD</strong>
          </div>
          {growthPercent !== 0 && (
            <div
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 ${
                growthPercent > 0
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>
                {growthPercent > 0 ? `+${growthPercent}%` : `${growthPercent}%`} ({latestPoint.month})
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="w-full min-w-0 h-[280px] bg-slate-950/60 border border-slate-800/80 rounded-2xl p-3 sm:p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={safeData} margin={{ top: 12, right: 12, left: -8, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => `$${value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(59, 130, 246, 0.08)' }}
              content={<DonationChartTooltip />}
            />
            <Bar dataKey="amountUSD" radius={[8, 8, 0, 0]} maxBarSize={52}>
              {safeData.map((entry, index) => {
                const isPeak = entry.amountUSD === maxAmount || index === safeData.length - 1;
                return (
                  <Cell
                    key={`bar-${entry.month}`}
                    fill={isPeak ? '#f59e0b' : '#3b82f6'}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
            Collecte mensuelle (USD)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
            Pic / Mois en cours
          </span>
        </div>
        <span>Données agrégées synchronisées en direct</span>
      </div>
    </div>
  );
};
