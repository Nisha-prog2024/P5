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

    console.log(requestBody);
    const { employeeEmail, reason, startDate, endDate, emergencyLeave } = requestBody;
    console.log(employeeEmail);
    if (!employeeEmail || !startDate || !endDate || !reason||!emergencyLeave) {
      return {
        statusCode: 400,
        headers:corsHeaders,
        body: JSON.stringify({
          message: "Missing required fields: employeeEmail, reason, startTime, endTime, or emergencyLeave",
        }),
      };
    }

    // const getEmployeeCommand = new GetCommand({
    //   TableName: "P5_employees",
    //   Key: { email: employeeEmail },
    // });

    // const employeeResult = await docClient.send(getEmployeeCommand);

    // if (!employeeResult.Item) {
    //   return {
    //     statusCode: 404,
    //     headers: corsHeaders,
    //     body: JSON.stringify({
    //       message: `Employee with email ${employeeEmail} not found`,
    //     }),
    //   };
    // }
    

    const tstamp = Date.now();
    const creationDate = new Date(tstamp).toISOString();
    const id="P"+Date.now()+Math.random();
    const pk="1";
    const status="pending";
    const project = {
      id,
      employeeEmail,
      startDate,
      endDate,
      reason,
      emergencyLeave,
      tstamp,
      status,
       pk,
      creationDate,
    };

    const command = new PutCommand({
      TableName: "P5_Leaves",
      Item: project,
    });

    await docClient.send(command);

    return {
      statusCode: 201,
      headers:corsHeaders,
      body: JSON.stringify({
        message: "Leave requested successfully"
      }),
    };
  } catch (error) {
    console.error("Error requesting leave:", error);
    return {
      statusCode: 500,
      headers:corsHeaders,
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