"use client";

import { useEffect, useState } from "react";
import MetricCard from "./MetricCard";
import styles from "./financial-dashboard.module.css";

const EMPTY_METRIC = { points: [], subTypes: [] };

const EMPTY_DATA = {
  gdp: EMPTY_METRIC,
  unemployment: EMPTY_METRIC,
  cpi: EMPTY_METRIC,
  interestRates: EMPTY_METRIC,
  trends: {
    gdp: 0,
    unemployment: 0,
    cpi: 0,
    interestRates: 0,
  },
};

export default function FinancialDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(EMPTY_DATA);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const response = await fetch("/api/fetchMacroData");
        if (!response.ok) {
          throw new Error(`Failed to load data (${response.status})`);
        }

        const json = await response.json();
        if (!cancelled) {
          setData({ ...EMPTY_DATA, ...json, trends: { ...EMPTY_DATA.trends, ...json.trends } });
          setError(null);
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError.message ?? "Failed to load data");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className={styles.loading} data-testid="dashboard-loading">
        <div className={styles.spinner} />
        <div>Loading data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error} data-testid="dashboard-error">
        {error}
      </div>
    );
  }

  return (
    <main className={styles.dashboard} data-testid="financial-dashboard">
      <h1 className={styles.title}>United States, Macroeconomic Snapshot</h1>
      <p className={styles.subtitle}>
        Four key indicators from DynamoDB: GDP, Unemployment, Interest Rates, and CPI.
      </p>

      <div className={styles.grid}>
        <MetricCard
          title="1. GDP ($T)"
          data={data.gdp}
          trendKey="gdp"
          trend={data.trends.gdp}
          testId="metric-gdp"
        />
        <MetricCard
          title="2. Unemployment (#)"
          data={data.unemployment}
          trendKey="unemployment"
          trend={data.trends.unemployment}
          testId="metric-unemployment"
        />
        <MetricCard
          title="3. Interest Rates (%)"
          data={data.interestRates}
          trendKey="interestRates"
          trend={data.trends.interestRates}
          testId="metric-interest-rates"
        />
        <MetricCard
          title="4. Inflation / CPI ($)"
          data={data.cpi}
          trendKey="cpi"
          trend={data.trends.cpi}
          testId="metric-cpi"
        />
      </div>
    </main>
  );
}
