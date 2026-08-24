import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const TABLE_NAME = "Financial_Data_Macro";

/**
 * @param {DynamoDBDocumentClient} [client]
 * @returns {Promise<Array<Record<string, unknown>>>}
 */
export async function scanMacroTable(client) {
  const ddb =
    client ??
    DynamoDBDocumentClient.from(
      new DynamoDBClient({ region: process.env.AWS_DEFAULT_REGION })
    );

  const items = [];
  let lastEvaluatedKey;

  do {
    const response = await ddb.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        ExclusiveStartKey: lastEvaluatedKey,
      })
    );

    if (response.Items?.length) {
      items.push(...response.Items);
    }

    lastEvaluatedKey = response.LastEvaluatedKey;
  } while (lastEvaluatedKey);

  if (process.env.MACRO_DEBUG === "true" && items[0]) {
    console.log("Financial_Data_Macro sample item:", items[0]);
  }

  return items;
}
