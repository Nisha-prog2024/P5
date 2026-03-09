import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

// Initialize DynamoDB DocumentClient
const dynamoDb = new DynamoDBClient();

export const handler = async (event) => {
    try {
        console.log("Event received:", event);

        // Extracting fields from the event
        const { internId, name, email, phone, address, clg_name, course, date_of_Joining } = event;

        // Validate required fields
        if (!internId || !name || !email || !phone || !address || !clg_name || !course || !date_of_Joining) {
            return {
                statusCode: 400,
                body: "Invalid Request: Missing Required Fields"
            };
        }

        // Check if the record exists in DynamoDB
        const checkParams = {
            TableName: "p5_interns",
            Key: { internId: internId }
        };

        // Use GetCommand to fetch the intern details
        const checkData = await dynamoDb.send(new GetCommand(checkParams));

        if (!checkData.Item) {
            return {
                statusCode: 400,
                body: "Invalid Intern ID"
            };
        }

        // Update the intern details in DynamoDB
        const updateParams = {
            TableName: 'p5_interns',
            Key: { internId: internId },
            UpdateExpression: 'SET #name = :name, #email = :email, #phone = :phone, #address = :address, #clg_name = :clg_name, #course = :course, #date_of_Joining = :date_of_Joining',
            ExpressionAttributeNames: {
                '#name': 'name',
                '#email': 'email',
                '#phone': 'phone',
                '#address': 'address',
                '#clg_name': 'clg_name',
                '#course': 'course',
                '#date_of_Joining': 'date_of_Joining'
            },
            ExpressionAttributeValues: {
                ':name': name,
                ':email': email,
                ':phone': phone,
                ':address': address,
                ':clg_name': clg_name,
                ':course': course,
                ':date_of_Joining': date_of_Joining
            },
            ReturnValues: "UPDATED_NEW" // Return updated attributes
        };

        console.log("DynamoDB Update Params:", updateParams);

        // Use UpdateCommand to update the intern details
        const updateResult = await dynamoDb.send(new UpdateCommand(updateParams));
        console.log("Update Result:", updateResult);

        return {
            statusCode: 200,
            body: 'Intern details updated successfully'
        };

    } catch (error) {
        console.error('Error updating intern details:', error);
        return {
            statusCode: 500,
            body: `Failed to update intern details: ${error.message}`
        };
    }
};
