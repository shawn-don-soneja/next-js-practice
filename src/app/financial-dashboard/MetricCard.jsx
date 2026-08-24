"use client";

import { useEffect, useMemo, useState } from "react";
import MacroLineChart from "./MacroLineChart";
import SubTypeFilter from "./SubTypeFilter";
import { pivotChartData } from "@/lib/pivotChartData";
import styles from "./financial-dashboard.module.css";

const TREND_LABELS = {
  gdp: { unit: "$B/quarter", prefix: "$" },
  unemployment: { unit: " employees/month", prefix: "" },
  cpi: { unit: "/month", prefix: "$" },
  interestRates: { unit: "%/month", prefix: "" },
};

const EMPTY_METRIC = { points: [], subTypes: [] };

/**
 * @param {{
 *   title: string,
 *   data?: { points: Array<{ date: string, subType: string, actual: number | null, active: number | null }>, subTypes: string[] },
 *   trendKey?: keyof typeof TREND_LABELS,
 *   trend?: number,
 *   testId?: string,
 * }} props
 */
export default function MetricCard({
  title,
  data = EMPTY_METRIC,
  trendKey,
  trend,
  testId,
}) {
  const { points = [], subTypes = [] } =
    data && typeof data === "object" && !Array.isArray(data)
      ? data
      : EMPTY_METRIC;
  const [selectedSubTypes, setSelectedSubTypes] = useState(subTypes);

  useEffect(() => {
    setSelectedSubTypes(subTypes);
  }, [subTypes]);

  const effectiveSelected =
    selectedSubTypes.length > 0 ? selectedSubTypes : subTypes;

  const { rows, lines } = useMemo(
    () => pivotChartData(points, effectiveSelected),
    [points, effectiveSelected]
  );

  const showTrendBadge =
    subTypes.length <= 1 || effectiveSelected.length === 1;

  const trendConfig = trendKey ? TREND_LABELS[trendKey] : null;
  const trendValue = trend ?? 0;
  const direction = trendValue > 0 ? "Increasing" : "Decreasing";
  const formattedTrend = Number(trendValue.toFixed(2));

  return (
    <article className={styles.card} data-testid={testId}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>{title}</h2>
        {trendConfig && showTrendBadge && (
          <span className={styles.badge}>
            {direction} ({trendConfig.prefix}
            {formattedTrend}
            {trendConfig.unit})
          </span>
        )}
      </div>

      <SubTypeFilter
        subTypes={subTypes}
        selectedSubTypes={effectiveSelected}
        onChange={setSelectedSubTypes}
        testId={testId ? `${testId}-filters` : undefined}
      />

      <div className={styles.chartWrap}>
        <MacroLineChart
          rows={rows}
          lines={lines}
          testId={testId ? `${testId}-chart` : undefined}
        />
      </div>
    </article>
  );
}
