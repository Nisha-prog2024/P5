import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (event) => {
  try {
    let requestBody;
    try {
      requestBody = JSON.parse(event.body);
    } catch (e) {
      console.log("Error parsing request body", e);
      requestBody = event.body;
    }

    console.log("Request Body:", requestBody);
    const { id, title, description, startDate, endDate, status, assignTo } = requestBody;

    if (!id) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({
          message: "Task ID is required for updating a task.",
        }),
      };
    }


    const getTaskCommand = new GetCommand({
      TableName: "P5_Tasks",
      Key: { id },
    });

    const taskResult = await docClient.send(getTaskCommand);

    if (!taskResult.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({
          message: `Task with ID ${id} not found.`,
        }),
      };
    }


    const updateFields = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = {};

    if (title) {
      updateFields.push("#title = :title");
      expressionAttributeNames["#title"] = "title";
      expressionAttributeValues[":title"] = title;
    }

    if (description) {
      updateFields.push("#description = :description");
      expressionAttributeNames["#description"] = "description";
      expressionAttributeValues[":description"] = description;
    }

    if (startDate) {
      updateFields.push("#startDate = :startDate");
      expressionAttributeNames["#startDate"] = "startDate";
      expressionAttributeValues[":startDate"] = startDate;
    }

    if (endDate) {
      updateFields.push("#endDate = :endDate");
      expressionAttributeNames["#endDate"] = "endDate";
      expressionAttributeValues[":endDate"] = endDate;
    }

    if (status) {
      updateFields.push("#status = :status");
      expressionAttributeNames["#status"] = "status";
      expressionAttributeValues[":status"] = status;
    }

    if (assignTo) {
      
      const getEmployeeCommand = new GetCommand({
        TableName: "P5_employees",
        Key: { email: assignTo },
      });

      const employeeResult = await docClient.send(getEmployeeCommand);

      if (!employeeResult.Item) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({
            message: `Employee with email ${assignTo} not found.`,
          }),
        };
      }

      updateFields.push("#assignTo = :assignTo");
      expressionAttributeNames["#assignTo"] = "assignTo";
      expressionAttributeValues[":assignTo"] = assignTo;
    }


    const updateExpression = `SET ${updateFields.join(", ")}`;


    const updateCommand = new UpdateCommand({
      TableName: "P5_Tasks",
      Key: { id },
      UpdateExpression: updateExpression,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      // ReturnValues: "ALL_NEW", 
    });

    const updatedTask = await docClient.send(updateCommand);

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Task updated successfully.",
        updatedTask: updatedTask.Attributes,
      }),
    };
  } catch (error) {
    console.error("Error updating task:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Internal server error.",
        error: error.message,
      }),
    };
  }
};

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};
