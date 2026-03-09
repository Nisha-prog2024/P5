import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';


const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient);
const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*"
};
export const handler = async (event) => {
  
  try {
   
    const params = {
      TableName: 'P5_Leaves', 
    };

    const data = await docClient.send(new ScanCommand(params));

    const sortedData = data.Items.sort((a, b) => {
      return new Date(b.tstamp) - new Date(a.tstamp);
    });
 
    console.log(sortedData);
   
    return {
      statusCode: 200,
      headers:corsHeaders,
      body: JSON.stringify({
        message: 'Successfully retrieved leave records.',
        data: sortedData,
      }),
    };
  } catch (error) {
    console.error('Error fetching leave records:', error);
    return {
      statusCode: 500,
      headers:corsHeaders,
      body: JSON.stringify({
        message: 'Failed to retrieve leave records.',
        error: error.message,
      }),
    };
  }
};


