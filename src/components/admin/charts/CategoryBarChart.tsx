"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CATEGORICAL_ORDER, CHART_COLORS_LIGHT } from "@/lib/chart-theme";

export function CategoryBarChart({
  data,
  valueFormatter = (v: number) => String(v),
}: {
  data: { name: string; total: number }[];
  valueFormatter?: (value: number) => string;
}) {
  const height = Math.max(data.length * 44, 120);

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 48, left: 8, bottom: 4 }}
          barCategoryGap={10}
        >
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={110}
            tick={{ fill: "var(--color-foreground)", fontSize: 13 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => valueFormatter(Number(value))}
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
              fontSize: 13,
            }}
          />
          <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={24}>
            {data.map((entry, index) => {
              const colorKey = CATEGORICAL_ORDER[index % CATEGORICAL_ORDER.length];
              return <Cell key={entry.name} fill={CHART_COLORS_LIGHT[colorKey]} />;
            })}
            <LabelList
              dataKey="total"
              position="right"
              formatter={(value) => valueFormatter(Number(value))}
              fill="var(--color-muted-foreground)"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
