import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';

const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient);

export const handler = async (event) => {
  try {
   
    const id = event.queryStringParameters?.id;

    if (!id) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({ message: 'ID query parameter is required' }),
      };
    }

    
    const params = {
      TableName: 'P5_Leaves', 
      Key: {
        id: id, 
      },
    };

    const getResult = await docClient.send(new GetCommand(getParams));

    if (!getResult.Item) {
      return {
        statusCode: 404,
        corsHeaders,
        body: JSON.stringify({ message: `Item with ID ${id} not found.` }),
      };
    }

  
    const item = getResult.Item;

    if (item.status !== 'pending') {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: `Cannot withdraw leave as it is in '${item.status}' state. Only pending leaves can be withdrawn.`,
        }),
      };
    }

  
    await docClient.send(new DeleteCommand(params));

    return {
      statusCode: 200,
      corsHeaders,
      body: JSON.stringify({
        message: `Leave with ID ${id} deleted successfully.`,
      }),
    };
  } catch (error) {
    console.error('Error processing request:', error);
    return {
      statusCode: 500,
      corsHeaders,
      body: JSON.stringify({
        message: 'Failed to process the request.',
        error: error.message,
      }),
    };
  }
};


const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*"
};