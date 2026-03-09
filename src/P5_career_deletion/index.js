const AWS = require('aws-sdk');
const dynamoDB = new AWS.DynamoDB.DocumentClient();


  exports.handler = async (event) => {
    try {
       
        

        
         const getParams = {
            TableName: 'P5_Career_upload',
            Key: {
                "Career_Id": event.Career_Id,
            },
        };

        const existingCareer = await dynamoDB.get(getParams).promise();

       
        if (!existingCareer.Item) {
            return {
                statusCode: 404,
                body: 'data not found'
            };
        }

       
       

        
        
         const deleteParams = {
            TableName: 'P5_Career_upload',
            Key: {
                "Career_Id": event.Career_Id,
            },
        };

       
        await dynamoDB.delete(deleteParams).promise();

        return {
            statusCode: 200,
            body: 'career data deleted successfully'
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during  deletion.'
        };
    }
};
