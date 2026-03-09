import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  QueryCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export const handler = async () => {
  try {
    const queryInput = {
      TableName: "p5_employeess",
      IndexName: "pk-tstamp-index",
      KeyConditionExpression: "pk = :pk AND tstamp <= :val1",
      ExpressionAttributeNames: {
        "#r": "role"
      },
      ExpressionAttributeValues: {
        ":pk": "1",
        ":val1" : Number(Date.now())
      },
      ProjectionExpression: "employee_id, first_name, last_name, email, phone, designation, #r, join_date, created_date"
    };

    const result = await docClient.send(new QueryCommand(queryInput));

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Credentials": true
      },
      body: JSON.stringify({ employees: result.Items }),
    };

  } catch (err) {
    console.error("Query error:", err);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
