  const AWS = require('aws-sdk');
 const uuid = require('uuid');
const s3 = new AWS.S3();
const dynamoDB = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  try {
    const blogId = uuid.v4();
    var time = new Date();
    var dateTime = new Date(time).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' });
    var timeList = dateTime.split(',');
    var date = timeList[0].trim();
    var time = timeList[1].trim();
    console.log(time);
    console.log(date);
    

  
     const dynamoDBParams = {
      TableName: 'P5_blog_data',
      Item: {
        blogId: blogId,
        blog: event.blog,
        
        tstamp: Number(Date.now()),
        Pk: '1',
        date:date,
        time:time
      },
    };
    await dynamoDB.put(dynamoDBParams).promise();
    console.log(dynamoDBParams);

    return {
      statusCode: 200,
      body: 'Blog uploaded successfully',
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      body: 'Internal Server Error',
    };
  }
};
