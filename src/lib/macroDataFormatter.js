const METRIC_TYPES = ["GDP", "CPI", "Interest Rate", "Unemployment"];

const TREND_KEY_BY_TYPE = {
  GDP: "gdp",
  Unemployment: "unemployment",
  CPI: "cpi",
  "Interest Rate": "interestRates",
};

const METRIC_RESPONSE_KEY = {
  GDP: "gdp",
  Unemployment: "unemployment",
  CPI: "cpi",
  "Interest Rate": "interestRates",
};

/**
 * @param {unknown} val
 * @returns {unknown}
 */
export function unwrapDynamoValue(val) {
  if (val == null || typeof val !== "object") {
    return val;
  }

  if ("S" in val && typeof val.S === "string") {
    return val.S;
  }

  if ("N" in val && typeof val.N === "string") {
    return val.N;
  }

  return val;
}

/**
 * @param {string} recordType
 * @returns {"actual" | "active" | "skip"}
 */
export function classifyRecordType(recordType) {
  const normalized = String(recordType).trim();

  if (normalized === "Actual") {
    return "actual";
  }

  if (normalized === "Active") {
    return "active";
  }

  return "skip";
}

/**
 * @param {Record<string, unknown>} item
 * @returns {{
 *   type: string,
 *   date: string,
 *   value: number,
 *   recordType: string,
 *   subType: string,
 *   seriesKind: "actual" | "active"
 * } | null}
 */
export function normalizeRecord(item) {
  const type = unwrapDynamoValue(item.Type ?? item.type ?? item.Type__c);
  const date = unwrapDynamoValue(item.Date ?? item.date ?? item.Date__c);
  const rawValue = unwrapDynamoValue(
    item.Value ?? item.value ?? item.Value__c
  );
  const subType = String(
    unwrapDynamoValue(item.Sub_Type__c ?? item.subType ?? item.SubType ?? "") ??
      ""
  );

  let recordType = unwrapDynamoValue(
    item.Record_Type ?? item.RecordType ?? item.recordType
  );

  if (recordType && typeof recordType === "object") {
    recordType = recordType.Name ?? recordType.name ?? "Actual";
  }

  if (
    !recordType ||
    recordType === "[RecordType]" ||
    String(recordType).trim() === "[RecordType]"
  ) {
    recordType = unwrapDynamoValue(item.Record_Type) ?? "Actual";
  }

  if (!recordType) {
    recordType = "Actual";
  }

  const seriesKind = classifyRecordType(String(recordType));
  if (seriesKind === "skip") {
    return null;
  }

  const value = Number(rawValue);
  if (!type || date == null || date === "" || Number.isNaN(value)) {
    return null;
  }

  return {
    type: String(type),
    date: String(date),
    value,
    recordType: String(recordType),
    subType,
    seriesKind,
  };
}

/**
 * @param {Array<Record<string, unknown>>} rawRecords
 */
export function normalizeRecords(rawRecords) {
  if (!Array.isArray(rawRecords)) {
    return [];
  }

  return rawRecords.map(normalizeRecord).filter(Boolean);
}

/**
 * @param {Array<NonNullable<ReturnType<typeof normalizeRecord>>>} records
 * @param {string} metricType
 * @returns {{ points: Array<{ date: string, subType: string, actual: number | null, active: number | null }>, subTypes: string[] }}
 */
export function buildMetricSeries(records, metricType) {
  /** @type {Map<string, { date: string, subType: string, actual: number | null, active: number | null }>} */
  const buckets = new Map();

  for (const record of records) {
    if (record.type !== metricType) {
      continue;
    }

    const key = `${record.date}|${record.subType}`;
    const point = buckets.get(key) ?? {
      date: record.date,
      subType: record.subType,
      actual: null,
      active: null,
    };

    if (record.seriesKind === "actual") {
      point.actual = record.value;
    } else {
      point.active = record.value;
    }

    buckets.set(key, point);
  }

  const points = Array.from(buckets.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const subTypes = [...new Set(points.map((point) => point.subType))].sort(
    (a, b) => a.localeCompare(b)
  );

  return { points, subTypes };
}

/**
 * @param {Array<{ points: Array<{ date: string, subType: string, actual: number | null, active: number | null }> }>} metricSeries
 */
export function extractTrends(metricSeriesByKey) {
  const trends = {
    gdp: 0,
    unemployment: 0,
    cpi: 0,
    interestRates: 0,
  };

  for (const [metricType, responseKey] of Object.entries(TREND_KEY_BY_TYPE)) {
    const series = metricSeriesByKey[responseKey];
    if (!series) {
      continue;
    }

    const actualSubTypes = [
      ...new Set(
        series.points
          .filter((point) => point.actual != null)
          .map((point) => point.subType)
      ),
    ];

    if (actualSubTypes.length !== 1) {
      trends[responseKey] = 0;
      continue;
    }

    const subType = actualSubTypes[0];
    const actualPoints = series.points
      .filter((point) => point.subType === subType && point.actual != null)
      .sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );

    if (actualPoints.length >= 2) {
      const last = actualPoints[actualPoints.length - 1];
      const previous = actualPoints[actualPoints.length - 2];
      trends[responseKey] = last.actual - previous.actual;
    }
  }

  return trends;
}

/** @deprecated Use buildMetricSeries — kept for legacy tests */
export function buildChartSeries(records, metricType) {
  return buildMetricSeries(records, metricType).points;
}

/**
 * @param {Array<Record<string, unknown>>} rawRecords
 */
export function formatMacroData(rawRecords) {
  const records = normalizeRecords(rawRecords);

  const gdp = buildMetricSeries(records, "GDP");
  const unemployment = buildMetricSeries(records, "Unemployment");
  const cpi = buildMetricSeries(records, "CPI");
  const interestRates = buildMetricSeries(records, "Interest Rate");

  const metricSeriesByKey = {
    gdp,
    unemployment,
    cpi,
    interestRates,
  };

  return {
    gdp,
    unemployment,
    cpi,
    interestRates,
    trends: extractTrends(metricSeriesByKey),
  };
}

export { METRIC_TYPES, METRIC_RESPONSE_KEY, TREND_KEY_BY_TYPE };
