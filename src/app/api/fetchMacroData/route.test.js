import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  paginatedPageOne,
  paginatedPageTwo,
} from "@/lib/__fixtures__/macroRecords";

const mockSend = vi.fn();

vi.mock("@aws-sdk/client-dynamodb", () => ({
  DynamoDBClient: vi.fn(),
}));

vi.mock("@aws-sdk/lib-dynamodb", () => ({
  DynamoDBDocumentClient: {
    from: vi.fn(() => ({ send: mockSend })),
  },
  ScanCommand: vi.fn((input) => input),
}));

describe("GET /api/fetchMacroData", () => {
  beforeEach(() => {
    mockSend.mockReset();
    vi.resetModules();
  });

  it("returns formatted macro data on success", async () => {
    mockSend.mockResolvedValueOnce({
      Items: paginatedPageOne.Items,
      LastEvaluatedKey: paginatedPageOne.LastEvaluatedKey,
    });
    mockSend.mockResolvedValueOnce({
      Items: paginatedPageTwo.Items,
    });

    const { GET } = await import("./route.js");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.gdp).toMatchObject({
      points: expect.any(Array),
      subTypes: expect.any(Array),
    });
    expect(body.unemployment.points).toHaveLength(1);
    expect(body.interestRates.points).toHaveLength(1);
    expect(body.trends).toMatchObject({
      gdp: expect.any(Number),
      unemployment: expect.any(Number),
      cpi: expect.any(Number),
      interestRates: expect.any(Number),
    });
    expect(mockSend).toHaveBeenCalledTimes(2);
  });

  it("returns empty series when table is empty", async () => {
    mockSend.mockResolvedValueOnce({ Items: [] });

    const { GET } = await import("./route.js");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.gdp).toEqual({ points: [], subTypes: [] });
    expect(body.trends.gdp).toBe(0);
  });

  it("returns 500 when DynamoDB scan fails", async () => {
    mockSend.mockRejectedValueOnce(new Error("DynamoDB unavailable"));

    const { GET } = await import("./route.js");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error).toBe("DynamoDB unavailable");
  });
});
