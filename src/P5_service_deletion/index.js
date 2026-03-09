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
                body: 'service not found'
            };
        }

       
       

        
        
         const deleteParams = {
            TableName: 'P5_service_upload',
            Key: {
                "Service_Id": event.Service_Id,
            },
        };

       
        await dynamoDB.delete(deleteParams).promise();

        return {
            statusCode: 200,
            body: 'service data deleted successfully'
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during  deletion.'
        };
    }
};
