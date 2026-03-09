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

        const existingClient = await dynamoDB.get(getParams).promise();

        
        if (!existingClient.Item) {
            return {
                statusCode: 404,
                body: 'client not found'
            };
        }

       
      

        
         const updateParams = {
            TableName: 'P5_client',
            Key: {
                "client_id": event.client_id,
            },
            UpdateExpression: "SET #name = :name, #feedback = :feedback, #rating = :rating",
            ExpressionAttributeNames: {
                "#name": "name",
                "#feedback": "feedback",
                "#rating": "rating",
                
               
                
                
            },
            ExpressionAttributeValues: {
                ":name": event.name,
                ":feedback":event.feedback,
                ":rating": event.rating,
               
            },
            ReturnValues: "UPDATED_NEW"
        };

        const updatedEmployee = await dynamoDB.update(updateParams).promise();

        return {
            statusCode: 200,
            body: 'client data updated successfully',
            updatedEmployee
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during login and data update.'
        };
    }
};
