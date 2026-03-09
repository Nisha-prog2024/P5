import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand ,GetCommand} from "@aws-sdk/lib-dynamodb";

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

    console.log("body",requestBody);
    const { title, description, startDate, endDate, status,assignTo } = requestBody;
    console.log(title);
    if (!title || !description || !startDate || !endDate || !status||!assignTo) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: "Missing required fields: assignTo, title, description, startTime, endTime, or status",
        }),
      };
    }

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
          message: `Employee with email ${assignTo} not found`,
        }),
      };
    }
    
    

    const tstamp = Date.now();
    const createdAt = new Date(tstamp).toISOString();
    const id="T"+Date.now()+Math.random();
    const pk="1";
    const project = {
      id,
      title,
      description,
      startDate,
      assignTo,
      endDate,
      status,
      tstamp,
       pk,
      createdAt,
    };

    const command = new PutCommand({
      TableName: "P5_Tasks",
      Item: project,
    });

    await docClient.send(command);

    return {
      statusCode: 201,
      body: JSON.stringify({
        message: "Task created successfully"
      }),
    };
  } catch (error) {
    console.error("Error adding task:", error);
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