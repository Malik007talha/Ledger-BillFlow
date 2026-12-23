import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { money, toMajor } from '../../utils/format';

export default function RevenueChart({ series, currency }) {
  const data = series.map((s) => ({ ...s, value: toMajor(s.revenue, currency) }));
  return (
    <div className="card p-4">
      <h2 className="mb-3 text-sm font-semibold">Revenue collected</h2>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" vertical={false} />
          <XAxis dataKey="month" fontSize={12} stroke="#94a3b8" />
          <YAxis fontSize={12} stroke="#94a3b8" width={56} />
          <Tooltip formatter={(v, n, p) => [money(p.payload.revenue, currency), 'Revenue']} contentStyle={{ color: '#0f172a' }} />
          <Area dataKey="value" stroke="#2563eb" fill="#2563eb22" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
