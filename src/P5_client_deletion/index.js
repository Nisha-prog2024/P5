const AWS = require('aws-sdk');
const dynamoDB = new AWS.DynamoDB.DocumentClient();


 exports.handler = async (event) => {
    try {
       
        

        
         const getParams = {
            TableName: 'P5_client',
            Key: {
                "client_id": event.client_id,
            },
        };

        const existingEmployee = await dynamoDB.get(getParams).promise();

       
        if (!existingEmployee.Item) {
            return {
                statusCode: 404,
                body: 'client not found'
            };
        }

       
       

        
        
         const deleteParams = {
            TableName: 'P5_client',
            Key: {
                "client_id": event.client_id,
            },
        };

       
        await dynamoDB.delete(deleteParams).promise();

        return {
            statusCode: 200,
            body: 'client data deleted successfully'
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during  deletion.'
        };
    }
};
