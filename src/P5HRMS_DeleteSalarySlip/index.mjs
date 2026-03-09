import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, DeleteCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (event) => {
  try {
    const { id } = event.queryStringParameters || {};

    if (!id) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: "Missing required query parameter: id",
        }),
      };
    }

    const command = new DeleteCommand({
      TableName: "P5_SalarySlips",
      Key: { id },
    });

    await docClient.send(command);

    return {
      statusCode: 200,
      corsHeaders,
      body: JSON.stringify({
        message: "Salary slip deleted successfully",
      }),
    };
  } catch (error) {
    console.error("Error deleting data:", error);
    return {
      statusCode: 500,
      corsHeaders,
      body: JSON.stringify({
        message: "Internal server error",
        error: error.message,
      }),
    };
  }
};

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};
