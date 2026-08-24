/** @param {string} subType */
export function formatSubTypeLabel(subType) {
  return subType === "" ? "General" : subType;
}

/** @param {string} subType @param {"actual" | "active"} kind */
export function subTypeDataKey(subType, kind) {
  return `${formatSubTypeLabel(subType)}_${kind}`;
}

const CHART_COLORS = [
  "#094e89",
  "#ff8c00",
  "#2a9d8f",
  "#e76f51",
  "#7209b7",
  "#457b9d",
];

/**
 * @param {string} subType
 * @param {number} index
 */
export function colorForSubType(subType, index = 0) {
  return CHART_COLORS[index % CHART_COLORS.length];
}

/**
 * @param {Array<{ date: string, subType: string, actual: number | null, active: number | null }>} points
 * @param {string[]} selectedSubTypes
 * @returns {{ rows: Array<Record<string, string | number | null>>, lines: Array<{ dataKey: string, name: string, stroke: string, dashed: boolean }> }}
 */
export function pivotChartData(points, selectedSubTypes) {
  const selected = new Set(selectedSubTypes);
  const filtered = points.filter((point) => selected.has(point.subType));

  /** @type {Map<string, Record<string, string | number | null>>} */
  const rowsByDate = new Map();
  /** @type {Map<string, number>} */
  const subTypeIndex = new Map();

  for (const subType of selectedSubTypes) {
    if (!subTypeIndex.has(subType)) {
      subTypeIndex.set(subType, subTypeIndex.size);
    }
  }

  for (const point of filtered) {
    const row = rowsByDate.get(point.date) ?? { date: point.date };

    if (point.actual != null) {
      row[subTypeDataKey(point.subType, "actual")] = point.actual;
    }

    if (point.active != null) {
      row[subTypeDataKey(point.subType, "active")] = point.active;
    }

    rowsByDate.set(point.date, row);
  }

  const rows = Array.from(rowsByDate.values()).sort(
    (a, b) => new Date(String(a.date)).getTime() - new Date(String(b.date)).getTime()
  );

  const lines = [];

  for (const subType of selectedSubTypes) {
    const label = formatSubTypeLabel(subType);
    const colorIndex = subTypeIndex.get(subType) ?? 0;
    const stroke = colorForSubType(subType, colorIndex);
    const hasActual = filtered.some(
      (point) => point.subType === subType && point.actual != null
    );
    const hasActive = filtered.some(
      (point) => point.subType === subType && point.active != null
    );

    if (hasActual) {
      lines.push({
        dataKey: subTypeDataKey(subType, "actual"),
        name: `${label} (Actual)`,
        stroke,
        dashed: false,
      });
    }

    if (hasActive) {
      lines.push({
        dataKey: subTypeDataKey(subType, "active"),
        name: `${label} (Active)`,
        stroke,
        dashed: true,
      });
    }
  }

  return { rows, lines };
}
