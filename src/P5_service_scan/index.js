const AWS = require('aws-sdk');
 const dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  try {
    const params = {
      TableName: 'P5_service_upload',
      ProjectionExpression: 'Title, Description,#date,#time,Service_Id', 
       ExpressionAttributeNames: {
        
        '#date':'date',
        '#time':'time',
      
      },
    };

    const result = await dynamodb.scan(params).promise();

    console.log('Scan Result:', result);

    return {
      statusCode: 200,
      body: result,
    };
  } catch (error) {
    console.error('Error:', error);

    return {
      statusCode: 500,
      body: 'Internal Server Error',
    };
  }
};
