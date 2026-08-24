/** Real DynamoDB DocumentClient / unmarshalled shapes */

export const interestRateActualTreasury = {
  Record_Type: "Actual",
  Date__c: "2022-08-31",
  Source: "Treasury",
  Type: "Interest Rate",
  Value: { N: "10.028" },
};

export const interestRateActiveAverage = {
  Sub_Type__c: "Average Interest Rates",
  Date__c: "2025-05-01",
  Record_Type: "Active",
  RecordType: "[RecordType]",
  Type: "Interest Rate",
  Value: "3.225",
};

export const interestRateArchived = {
  Sub_Type__c: "",
  Date__c: "2027-04-01",
  Record_Type: "Archived Prediction",
  RecordType: "[RecordType]",
  Type: "Interest Rate",
  Value: "7.507",
};

export const unemploymentActualBls = {
  Record_Type: "Actual",
  Date__c: "2025-10-01",
  Source: "BLS",
  Type: "Unemployment",
  Value: { N: "4.5" },
};

export const unemploymentActiveLocal = {
  Sub_Type__c: "Local Area",
  Date__c: "2021-11-01",
  Record_Type: "Active",
  Type: "Unemployment",
  Value: "17154",
};

export const unemploymentArchived = {
  Sub_Type__c: "",
  Date__c: "2026-01-01",
  Record_Type: "Archived Prediction",
  Type: "Unemployment",
  Value: "16923.292",
};

export const gdpActive = {
  Sub_Type__c: "",
  Date__c: "2025-07-01",
  Record_Type: "Active",
  Type: "GDP",
  Value: "29614.915",
};

export const gdpActual = {
  Type__c: "GDP",
  Date__c: "2024-01-01",
  Value__c: 27.4,
  RecordType: { Name: "Actual" },
};

export const cpiActual = {
  type: "CPI",
  date: "2024-01-01",
  value: 1.02,
  recordType: "Actual",
};

export const mixedMacroRecords = [
  cpiActual,
  gdpActual,
  unemploymentActualBls,
  interestRateActualTreasury,
  gdpActive,
];

export const realDynamoDbSample = [
  interestRateActualTreasury,
  interestRateActiveAverage,
  interestRateArchived,
  unemploymentActualBls,
  unemploymentActiveLocal,
  unemploymentArchived,
  gdpActive,
];

export const paginatedPageOne = {
  Items: [gdpActive, interestRateActualTreasury],
  LastEvaluatedKey: { id: "page1" },
};

export const paginatedPageTwo = {
  Items: [unemploymentActualBls, cpiActual],
};
