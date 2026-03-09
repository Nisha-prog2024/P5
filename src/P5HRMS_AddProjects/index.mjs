import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (event) => {
  try {
    var requestBody;
    try{
     requestBody = JSON.parse(event.body);
    }catch(e){
      console.log(e);
      requestBody=event.body;
    }

    console.log(requestBody);
    const { projectName, projectStatus, startDate, endDate, members } = requestBody;
    console.log(projectName);
    if (!projectName || !projectStatus || !startDate || !endDate || !members) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: "Missing required fields: projectName, projectStatus, startTime, endTime, or members",
        }),
      };
    }

    if (!Array.isArray(members) || !members.every((member) => typeof member === "object")) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: "Members must be an array of objects.",
        }),
      };
    }

    const tstamp = Date.now();
    const creationDate = new Date(tstamp).toISOString();
    const id="P"+Date.now()+Math.random();
    const pk="1";
    const project = {
      id,
      projectName,
      projectStatus,
      startDate,
      endDate,
      members,
      tstamp,
       pk,
      creationDate,
    };

    const command = new PutCommand({
      TableName: "P5_Projects",
      Item: project,
    });

    await docClient.send(command);

    return {
      statusCode: 201,
      body: JSON.stringify({
        message: "Project created successfully"
      }),
    };
  } catch (error) {
    console.error("Error adding project:", error);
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
  "Access-Control-Allow-Origin": "*"
};