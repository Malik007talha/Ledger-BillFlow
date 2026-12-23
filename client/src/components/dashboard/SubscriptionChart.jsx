import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function SubscriptionChart({ series, title, bars }) {
  return (
    <div className="card p-4">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={series}>
          <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" vertical={false} />
          <XAxis dataKey="month" fontSize={12} stroke="#94a3b8" />
          <YAxis allowDecimals={false} fontSize={12} stroke="#94a3b8" width={32} />
          <Tooltip contentStyle={{ color: '#0f172a' }} />
          <Legend />
          {bars.map(([key, name, color]) => <Bar key={key} dataKey={key} name={name} fill={color} radius={[3, 3, 0, 0]} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
