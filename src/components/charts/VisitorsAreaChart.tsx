import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { TimeSeriesPoint } from '@/mock-data/mockAnalytics';

export const VisitorsAreaChart: React.FC<{ data: TimeSeriesPoint[] }> = ({ data }) => {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="formaBronzeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#9A7B4F" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#9A7B4F" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="formaCharcoalGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1F1D1B" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#1F1D1B" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              fontSize: '12px',
            }}
          />
          <Area
            type="monotone"
            dataKey="visitors"
            name="Total Visitors"
            stroke="#9A7B4F"
            strokeWidth={2.4}
            fill="url(#formaBronzeGrad)"
          />
          <Area
            type="monotone"
            dataKey="uniqueVisitors"
            name="Unique Visitors"
            stroke="#1F1D1B"
            strokeWidth={2}
            fill="url(#formaCharcoalGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
