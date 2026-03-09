export const handler = async (event) => {
  try {
    const id = event.queryStringParameters?.id;

    if (!id) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'ID query parameter is required' }),
      };
    }

    const params = {
      TableName: 'P5_Leaves',
      Key: {
        id: id,
      },
    };

    // Ensure you're using the correct variable (params instead of getParams)
    const getResult = await docClient.send(new GetCommand(params));

    if (!getResult.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: `Item with ID ${id} not found.` }),
      };
    }

    // Deleting the item after checking it exists
    await docClient.send(new DeleteCommand(params));

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: `Leave with ID ${id} deleted successfully.`,
      }),
    };
  } catch (error) {
    console.error('Error processing request:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Failed to process the request.',
        error: error.message,
      }),
    };
  }
};




// import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
// import { DynamoDBDocumentClient, GetCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';

// const ddbClient = new DynamoDBClient({});
// const docClient = DynamoDBDocumentClient.from(ddbClient);

// export const handler = async (event) => {
//   try {
   
//     const id = event.queryStringParameters?.id;

//     if (!id) {
//       return {
//         statusCode: 400,
//         headers:corsHeaders,
//         body: JSON.stringify({ message: 'ID query parameter is required' }),
//       };
//     }

    
//     const params = {
//       TableName: 'P5_Leaves', 
//       Key: {
//         id: id, 
//       },
//     };

//     const getResult = await docClient.send(new GetCommand(getParams));

//     if (!getResult.Item) {
//       return {
//         statusCode: 404,
//         headers:corsHeaders,
//         body: JSON.stringify({ message: `Item with ID ${id} not found.` }),
//       };
//     }

  
  
//     await docClient.send(new DeleteCommand(params));

//     return {
//       statusCode: 200,
//       headers:corsHeaders,
//       body: JSON.stringify({
//         message: `Leave with ID ${id} deleted successfully.`,
//       }),
//     };
//   } catch (error) {
//     console.error('Error processing request:', error);
//     return {
//       statusCode: 500,
//       headers:corsHeaders,
//       body: JSON.stringify({
//         message: 'Failed to process the request.',
//         error: error.message,
//       }),
//     };
//   }
// };


const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "OPTIONS,DELETE",
  "Access-Control-Allow-Headers": "Content-Type"
};