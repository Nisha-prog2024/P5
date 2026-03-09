import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';


const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient);

export const handler = async (event) => {
    try {
        
        const employeeEmail = event.queryStringParameters?.employeeEmail;

        if (!employeeEmail) {
            return {
                statusCode: 400,
                corsHeaders,
                body: JSON.stringify({ message: 'employeeEmail query parameter is required' }),
            };
        }

       
        const params = {
            TableName: 'P5_Leaves', 
            IndexName: 'employeeEmail-tstamp-index', 
            KeyConditionExpression: 'employeeEmail = :employeeEmail',
            ExpressionAttributeValues: {
                ':employeeEmail': employeeEmail,
            },
        };


        const data = await docClient.send(new QueryCommand(params));

        return {
            statusCode: 200,
            corsHeaders,
            body: JSON.stringify({
                message: 'Success',
                data: data.Items,
            }),
        };
    } catch (error) {
        console.error('Error querying DynamoDB:', error);
        return {
            statusCode: 500,
            corsHeaders,
            body: JSON.stringify({
                message: 'Internal Server Error',
                error: error.message,
            }),
        };
    }
};


const corsHeaders = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  };