import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyTrendPoint } from '@/types';
import { formatMoney } from '@/lib/format';

interface MonthlyTrendChartProps {
  data: MonthlyTrendPoint[];
  currency: string;
}

export function MonthlyTrendChart({ data, currency }: MonthlyTrendChartProps) {
  return (
    <section className="rounded-md border border-[#222733] bg-[#12151B] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#EDF0F5]">Динамика расходов по месяцам</h2>
          <p className="text-xs text-[#8E96A4]">
            С учётом ежемесячных и годовых циклов списаний ({currency})
          </p>
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#1D222D" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#8E96A4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={{ stroke: '#222733' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#8E96A4', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={false}
              tickLine={false}
              width={60}
            />
            <Tooltip
              cursor={{ fill: '#181C24' }}
              contentStyle={{
                backgroundColor: '#0B0D11',
                border: '1px solid #2A3140',
                borderRadius: '6px',
                fontSize: '12px',
                fontFamily: 'IBM Plex Mono',
                color: '#EDF0F5',
              }}
              formatter={(value: number) => [formatMoney(value, currency), 'Сумма']}
            />
            <Bar dataKey="totalSpend" fill="#10B981" radius={[3, 3, 0, 0]} maxBarSize={42} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
