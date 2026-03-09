  const AWS = require('aws-sdk');
  const dynamoDB = new AWS.DynamoDB.DocumentClient();
 

  exports.handler = async (event) => {
     try {
        
       const getParams = {
            TableName: 'P5_service_upload',
            Key: {
                "Service_Id": event.Service_Id,
            },
        };

        const existingService = await dynamoDB.get(getParams).promise();

        
        if (!existingService.Item) {
            return {
                statusCode: 404,
                body: ' Service not found'
            };
        }

        const updateParams = {
            TableName: 'P5_service_upload',
            Key: {
               "Service_Id": event.Service_Id,
            },
            UpdateExpression: "SET #Title = :Title, #Description = :Description",
            ExpressionAttributeNames: {
                "#Title": "Title",
                "#Description": "Description"
                
                
               },
            ExpressionAttributeValues: {
                ":Title": event.Title,
                ":Description":event.Description,
                
               
            },
            ReturnValues: "UPDATED_NEW"
        };

        const updatedService = await dynamoDB.update(updateParams).promise();

        return {
            statusCode: 200,
            body: 'service data updated successfully',
            updatedService
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during login and data update.'
        };
    }
};
