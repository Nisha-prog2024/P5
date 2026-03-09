import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, BatchGetCommand } from "@aws-sdk/lib-dynamodb";


const dynamoClient = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient);



export const handler = async (event) => {
  try {
  
    const projectScanCommand = new ScanCommand({
      TableName: "P5_Projects", 
    });

    const projectData = await docClient.send(projectScanCommand);
    const projects = projectData.Items || [];

   
    const emails = projects
      .flatMap((project) => project.members.map((member) => member.email))
      .filter((email, index, self) => self.indexOf(email) === index); 

   
    let employees = [];
    if (emails.length > 0) {
      const batchGetCommand = new BatchGetCommand({
        RequestItems: {
          P5_employees: {
            Keys: emails.map((email) => ({ email })),
            ProjectionExpression: "#name, email, #role",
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

  
    const enrichedProjects = projects.map((project) => ({
      ...project,
      members: project.members.map((member) => {
        const enrichedMember = employees.find((emp) => emp.email === member.email) || {};
        return {
          ...member,
          ...enrichedMember,
        };
      }),
    }));

    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: "Projects retrieved successfully",
        data: enrichedProjects,
      }),
    };
  } catch (error) {
    console.error("Error retrieving projects or employees:", error);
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
