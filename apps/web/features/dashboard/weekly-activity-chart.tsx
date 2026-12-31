'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardLabel, CardTitle } from '@/components/ui/card';

export interface WeeklyActivityPoint {
  day: string;
  xp: number;
}

export function WeeklyActivityChart({ data }: { data: WeeklyActivityPoint[] }) {
  const total = data.reduce((sum, point) => sum + point.xp, 0);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <CardLabel>Weekly learning activity</CardLabel>
          <CardTitle className="mt-1">XP earned this week</CardTitle>
        </div>
        <span className="border-line bg-surface-2 text-ink rounded-full border px-2.5 py-1 text-xs font-semibold">
          {total} XP
        </span>
      </div>

      <div
        className="mt-4 h-[220px] w-full"
        aria-label="Area chart of XP earned over the last seven days"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="weeklyXpFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00D6C9" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#00D6C9" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#262E4D" vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#9299B5', fontSize: 11 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#9299B5', fontSize: 11 }}
              width={44}
            />
            <Tooltip
              cursor={{ stroke: '#7057FF', strokeWidth: 1, strokeDasharray: '4 4' }}
              contentStyle={{
                background: '#15192B',
                border: '1px solid #262E4D',
                borderRadius: 12,
                color: '#F0F2FF',
                fontSize: 12,
              }}
              labelStyle={{ color: '#9299B5' }}
              itemStyle={{ color: '#00D6C9' }}
            />
            <Area
              type="monotone"
              dataKey="xp"
              name="XP"
              stroke="#00D6C9"
              strokeWidth={2}
              fill="url(#weeklyXpFill)"
              activeDot={{ r: 4, fill: '#00D6C9', stroke: '#090B16', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {total === 0 ? (
        <p className="text-muted mt-1 text-xs">
          Complete a mission to put your first bar on the chart.
        </p>
      ) : null}
    </Card>
  );
}
