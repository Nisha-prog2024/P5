const AWS = require('aws-sdk');
 const dynamodb = new AWS.DynamoDB.DocumentClient();

 exports.handler = async (event) => {
  try {
    const params = {
      TableName: 'P5_Career_upload',
      ProjectionExpression: 'Title, Description,#Type,#date,#time,Career_Id', 
       ExpressionAttributeNames: {
        
        '#date':'date',
        '#time':'time',
        '#Type':'Type',
      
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
