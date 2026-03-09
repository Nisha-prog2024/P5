import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (event) => {
  try {
    var requestBody;
    try {
      requestBody = JSON.parse(event.body);
    } catch (e) {
      console.log(e);
      requestBody = event.body;
    }

    console.log(requestBody);
    const { id, projectName, projectStatus, startDate, endDate, members } = requestBody;
    
    if (!id) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: "Missing required field: id",
        }),
      };
    }

    if (members && (!Array.isArray(members) || !members.every((member) => typeof member === "object"))) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: "Members must be an array of objects.",
        }),
      };
    }

    const updateExpressions = [];
    const expressionAttributeValues = {};
    const expressionAttributeNames = {};

    // Dynamically building update expression
    if (projectName) {
      updateExpressions.push("#projectName = :projectName");
      expressionAttributeValues[":projectName"] = projectName;
      expressionAttributeNames["#projectName"] = "projectName";
    }
    if (projectStatus) {
      updateExpressions.push("#projectStatus = :projectStatus");
      expressionAttributeValues[":projectStatus"] = projectStatus;
      expressionAttributeNames["#projectStatus"] = "projectStatus";
    }
    if (startDate) {
      updateExpressions.push("#startDate = :startDate");
      expressionAttributeValues[":startDate"] = startDate;
      expressionAttributeNames["#startDate"] = "startDate";
    }
    if (endDate) {
      updateExpressions.push("#endDate = :endDate");
      expressionAttributeValues[":endDate"] = endDate;
      expressionAttributeNames["#endDate"] = "endDate";
    }
    if (members) {
      updateExpressions.push("#members = :members");
      expressionAttributeValues[":members"] = members;
      expressionAttributeNames["#members"] = "members";
    }

    if (updateExpressions.length === 0) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: "No fields to update.",
        }),
      };
    }

    const updateExpression = "SET " + updateExpressions.join(", ");

    const command = new UpdateCommand({
      TableName: "P5_Projects",
      Key: { id, pk: "1" },
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames: expressionAttributeNames,
      ReturnValues: "ALL_NEW",
    });

    const result = await docClient.send(command);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Project updated successfully",
        updatedProject: result.Attributes,
      }),
    };
  } catch (error) {
    console.error("Error updating project:", error);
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
