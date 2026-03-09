import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, BatchGetCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export const handler = async (event) => {
  try {
    console.log("event", event);

    const salarySlipsScanCommand = new ScanCommand({
      TableName: "P5_SalarySlips",
    });
    const salarySlipsData = await docClient.send(salarySlipsScanCommand);
    const salarySlips = salarySlipsData.Items || [];
    console.log("Salary Slips", salarySlips);

    
    const employeeEmails = salarySlips
      .map((item) => item.employeeEmail) 
      .filter((email, index, self) => email && self.indexOf(email) === index); 
    console.log("Employee Emails", employeeEmails);

    
    let employees = [];
    if (employeeEmails.length > 0) {
      const batchGetCommand = new BatchGetCommand({
        RequestItems: {
          P5_employees: {
            Keys: employeeEmails.map((email) => ({ email })), 
            ProjectionExpression: "#name, email, #role, designation",
            ExpressionAttributeNames: {
              "#name": "name",
              "#role": "role",
            },
          },
        },
      });
      const employeeData = await docClient.send(batchGetCommand);
      employees = employeeData.Responses?.P5_employees || [];
    }
    console.log("Employees", employees);

  
    const enrichedSalarySlips = salarySlips.map((slip) => {
      const employeeDetails = employees.find((emp) => emp.email === slip.employeeEmail) || {};
      return {
        ...slip, 
        employeeDetails, 
      };
    });

   
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Salary slips retrieved and enriched successfully.",
        data: enrichedSalarySlips,
      }),
    };
  } catch (error) {
    console.error("Error retrieving salary slips or employee details:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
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
