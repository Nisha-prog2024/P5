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
                body: ' Career not found'
            };
        }

        const updateParams = {
            TableName: 'P5_Career_upload',
            Key: {
               "Career_Id": event.Career_Id,
            },
            UpdateExpression: "SET #Title = :Title, #Description = :Description,#Type =:Type",
            ExpressionAttributeNames: {
                "#Title": "Title",
                "#Description": "Description",
                "#Type":"Type",
                
                
               },
            ExpressionAttributeValues: {
                ":Title": event.Title,
                ":Description":event.Description,
                ":Type":event.Type,
                
               
            },
            ReturnValues: "UPDATED_NEW"
        };

        const updatedCareer = await dynamoDB.update(updateParams).promise();

        return {
            statusCode: 200,
            body: 'career data updated successfully',
            updatedCareer
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during login and data update.'
        };
    }
};

