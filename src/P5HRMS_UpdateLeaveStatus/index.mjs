import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand,GetCommand } from '@aws-sdk/lib-dynamodb';

// Initialize DynamoDB client
const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient);

export const handler = async (event) => {
  try {
    var body;
   try{
     body = JSON.parse(event.body);
   }catch(e){
    body=event.body;
   }

    const { id, status } = body;

    if (!id || !status) {
      return {
        statusCode: 400,
        corsHeaders,
        body: JSON.stringify({
          message: 'Both id and status are required in the request body.',
        }),
      };
    }

    const getParams = {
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


    const params = {
      TableName: 'P5_Leaves',
      Key: {
        id: id, 
      },
      UpdateExpression: 'SET #status = :status, #updatedAt = :updatedAt',
      ExpressionAttributeNames: {
        '#status': 'status',
        '#updatedAt': 'updatedAt',
      },
      ExpressionAttributeValues: {
        ':status': status,
        ':updatedAt': new Date().toISOString(),
      },
      // ReturnValues: 'ALL_NEW',
    };

    const result = await docClient.send(new UpdateCommand(params));

    return {
      statusCode: 200,
      corsHeaders,
      body: JSON.stringify({
        message: 'Item updated successfully.',
        updatedItem: result.Attributes,
      }),
    };
  } catch (error) {
    console.error('Error updating item:', error);
    return {
      statusCode: 500,
      corsHeaders,
      body: JSON.stringify({
        message: 'Failed to update item.',
        error: error.message,
      }),
    };
  }
};


const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*"
};