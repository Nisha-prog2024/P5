import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { QueryCommand } from '@aws-sdk/lib-dynamodb';

// Initialize the DynamoDB client (region will be picked from the environment)
const dynamoDb = new DynamoDBClient();

export const handler = async (event) => {
  try {
    console.log("Event received: ", event);

    // Set the parameters for the query
    const params = {
      TableName: "p5_interns",               // Table name in DynamoDB
      IndexName: "pk-timeStamp-index",       // Secondary index name
      KeyConditionExpression: 'pk = :val1 AND #t <= :val2',  // KeyCondition to filter records
      ExpressionAttributeNames: {
        '#t': 'timeStamp'                   // Timestamp as attribute
      },
      ExpressionAttributeValues: {
        ':val1': '1',                       // Partition key (for querying)
        ':val2': Date.now()                 // Current timestamp
      },
      ScanIndexForward: true                // Sort order: Oldest first
    };

    console.log("Query params: ", params);

    // Send the query command to DynamoDB
    const command = new QueryCommand(params);
    const data = await dynamoDb.send(command);

    // Check if any items were found
    if (data.Items && data.Items.length > 0) {
      console.log("Found item:", data.Items[0].internId);  // Log the first item's internId
    } else {
      console.log("No items found");
    }

    return {
      statusCode: 200,
      body: data.Items // Return the found items as the response body
    };

  } catch (error) {
    console.error("Error occurred: ", error.message);
    return {
      statusCode: 500,
      body:  error.message   // Clear error response with message
    };
  }
};
