"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./financial-dashboard.module.css";

const CHART_HEIGHT = 300;

/**
 * @param {{
 *   rows: Array<Record<string, string | number | null>>,
 *   lines: Array<{ dataKey: string, name: string, stroke: string, dashed: boolean }>,
 *   testId?: string,
 * }} props
 */
export default function MacroLineChart({ rows, lines, testId }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={styles.chartInner}
        data-testid={testId}
        style={{ height: CHART_HEIGHT }}
      />
    );
  }

  if (lines.length === 0 || rows.length === 0) {
    return (
      <div className={styles.chartEmpty} data-testid={testId}>
        No data points for the selected sub-types.
      </div>
    );
  }

  return (
    <div className={styles.chartInner} data-testid={testId}>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <LineChart data={rows} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11 }}
            tickFormatter={(value) => String(value).slice(0, 7)}
          />
          <YAxis tick={{ fontSize: 11 }} width={48} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {lines.map((line) => (
            <Line
              key={line.dataKey}
              type="monotone"
              dataKey={line.dataKey}
              name={line.name}
              stroke={line.stroke}
              strokeWidth={2}
              strokeDasharray={line.dashed ? "4 4" : undefined}
              dot={false}
              connectNulls={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
