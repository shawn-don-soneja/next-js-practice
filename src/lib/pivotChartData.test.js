import { describe, expect, it } from "vitest";
import {
  formatSubTypeLabel,
  pivotChartData,
  subTypeDataKey,
} from "./pivotChartData";

const samplePoints = [
  {
    date: "2025-10-01",
    subType: "",
    actual: 4.5,
    active: null,
  },
  {
    date: "2025-05-01",
    subType: "Average Interest Rates",
    actual: null,
    active: 3.225,
  },
  {
    date: "2021-11-01",
    subType: "Local Area",
    actual: null,
    active: 17154,
  },
];

describe("formatSubTypeLabel", () => {
  it('labels empty sub-type as "General"', () => {
    expect(formatSubTypeLabel("")).toBe("General");
    expect(formatSubTypeLabel("Local Area")).toBe("Local Area");
  });
});

describe("pivotChartData", () => {
  it("pivots selected sub-types into chart rows and lines", () => {
    const { rows, lines } = pivotChartData(samplePoints, [
      "",
      "Average Interest Rates",
    ]);

    expect(rows).toHaveLength(2);

    const octRow = rows.find((row) => row.date === "2025-10-01");
    const mayRow = rows.find((row) => row.date === "2025-05-01");

    expect(octRow[subTypeDataKey("", "actual")]).toBe(4.5);
    expect(mayRow[subTypeDataKey("Average Interest Rates", "active")]).toBe(
      3.225
    );
    expect(lines.map((line) => line.dataKey)).toEqual([
      "General_actual",
      "Average Interest Rates_active",
    ]);
  });

  it("excludes unselected sub-types", () => {
    const { rows, lines } = pivotChartData(samplePoints, ["Local Area"]);

    expect(rows).toHaveLength(1);
    expect(lines).toHaveLength(1);
    expect(lines[0].name).toBe("Local Area (Active)");
  });

  it("returns empty rows when nothing is selected", () => {
    const { rows, lines } = pivotChartData(samplePoints, []);
    expect(rows).toEqual([]);
    expect(lines).toEqual([]);
  });
});
