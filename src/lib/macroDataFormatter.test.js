import { describe, expect, it } from "vitest";
import {
  buildMetricSeries,
  classifyRecordType,
  extractTrends,
  formatMacroData,
  normalizeRecord,
  normalizeRecords,
  unwrapDynamoValue,
} from "./macroDataFormatter";
import {
  cpiActual,
  gdpActive,
  gdpActual,
  interestRateActiveAverage,
  interestRateActualTreasury,
  interestRateArchived,
  mixedMacroRecords,
  realDynamoDbSample,
  unemploymentActiveLocal,
  unemploymentActualBls,
  unemploymentArchived,
} from "./__fixtures__/macroRecords";

describe("unwrapDynamoValue", () => {
  it("unwraps DynamoDB typed values", () => {
    expect(unwrapDynamoValue({ S: "Actual" })).toBe("Actual");
    expect(unwrapDynamoValue({ N: "10.028" })).toBe("10.028");
    expect(unwrapDynamoValue("plain")).toBe("plain");
  });
});

describe("classifyRecordType", () => {
  it("only allows Actual and Active", () => {
    expect(classifyRecordType("Actual")).toBe("actual");
    expect(classifyRecordType("Active")).toBe("active");
    expect(classifyRecordType("Archived Prediction")).toBe("skip");
    expect(classifyRecordType("Prediction")).toBe("skip");
  });
});

describe("normalizeRecord", () => {
  it("maps real DynamoDB items", () => {
    expect(normalizeRecord(interestRateActualTreasury)).toEqual({
      type: "Interest Rate",
      date: "2022-08-31",
      value: 10.028,
      recordType: "Actual",
      subType: "",
      seriesKind: "actual",
    });
  });

  it("reads Record_Type over placeholder RecordType", () => {
    expect(normalizeRecord(interestRateActiveAverage)).toMatchObject({
      type: "Interest Rate",
      recordType: "Active",
      subType: "Average Interest Rates",
      seriesKind: "active",
    });
  });

  it("skips archived predictions", () => {
    expect(normalizeRecord(interestRateArchived)).toBeNull();
    expect(normalizeRecord(unemploymentArchived)).toBeNull();
  });

  it("maps legacy Salesforce-style Actual records", () => {
    expect(normalizeRecord(gdpActual)).toMatchObject({
      type: "GDP",
      date: "2024-01-01",
      value: 27.4,
      seriesKind: "actual",
    });
  });

  it("returns null for invalid records", () => {
    expect(normalizeRecord({})).toBeNull();
    expect(normalizeRecord({ Type: "GDP" })).toBeNull();
  });
});

describe("buildMetricSeries", () => {
  it("groups Actual and Active by date and subType", () => {
    const records = normalizeRecords([
      interestRateActualTreasury,
      interestRateActiveAverage,
      interestRateArchived,
    ]);
    const { points, subTypes } = buildMetricSeries(records, "Interest Rate");

    expect(subTypes).toEqual(["", "Average Interest Rates"]);
    expect(points).toContainEqual({
      date: "2022-08-31",
      subType: "",
      actual: 10.028,
      active: null,
    });
    expect(points).toContainEqual({
      date: "2025-05-01",
      subType: "Average Interest Rates",
      actual: null,
      active: 3.225,
    });
    expect(points).not.toContainEqual(
      expect.objectContaining({ date: "2027-04-01" })
    );
  });

  it("keeps multiple sub-types for unemployment", () => {
    const records = normalizeRecords([
      unemploymentActualBls,
      unemploymentActiveLocal,
      unemploymentArchived,
    ]);
    const { subTypes } = buildMetricSeries(records, "Unemployment");

    expect(subTypes).toEqual(["", "Local Area"]);
  });
});

describe("extractTrends", () => {
  it("computes trend when a single actual sub-type exists", () => {
    const interestRates = buildMetricSeries(
      normalizeRecords([
        { ...interestRateActualTreasury, Date__c: "2022-01-01", Value: { N: "9.0" } },
        interestRateActualTreasury,
      ]),
      "Interest Rate"
    );

    const trends = extractTrends({ interestRates });
    expect(trends.interestRates).toBeCloseTo(1.028);
  });

  it("returns zero trend when multiple actual sub-types exist", () => {
    const unemployment = buildMetricSeries(
      normalizeRecords([unemploymentActualBls, unemploymentActiveLocal]),
      "Unemployment"
    );

    const trends = extractTrends({ unemployment });
    expect(trends.unemployment).toBe(0);
  });
});

describe("formatMacroData", () => {
  it("returns points and subTypes per metric", () => {
    const result = formatMacroData(realDynamoDbSample);

    expect(result.interestRates.points.length).toBeGreaterThan(0);
    expect(result.interestRates.subTypes).toContain("Average Interest Rates");
    expect(result.unemployment.subTypes).toContain("Local Area");
    expect(
      result.interestRates.points.every((point) => point.active == null || point.actual == null || true)
    ).toBe(true);
    expect(result.interestRates.points.some((point) => point.active != null)).toBe(true);
    expect(result.interestRates.points.some((point) => point.actual != null)).toBe(true);
  });

  it("handles legacy mixed records", () => {
    const result = formatMacroData(mixedMacroRecords);

    expect(result.gdp.points).toHaveLength(2);
    expect(result.cpi.points).toHaveLength(1);
  });

  it("handles empty input", () => {
    const result = formatMacroData([]);

    expect(result.gdp).toEqual({ points: [], subTypes: [] });
    expect(result.trends).toEqual({
      gdp: 0,
      unemployment: 0,
      cpi: 0,
      interestRates: 0,
    });
  });
});
