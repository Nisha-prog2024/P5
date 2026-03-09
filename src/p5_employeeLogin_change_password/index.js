const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, UpdateCommand, GetCommand } = require("@aws-sdk/lib-dynamodb");
const bcrypt = require('bcryptjs');

const client = new DynamoDBClient({});
 const dynamodb = DynamoDBDocumentClient.from(client);



exports.handler = async function(event) {
    try {
        const { email, currentPassword, newPassword, confirmPassword } = event;

        // Validate input data
        if (!email || !currentPassword || !newPassword || !confirmPassword) {
            return {
                statusCode: 400,
                body: "Email, current password, new password, and confirm password are required"
            };
        }

        // Check if newPassword and confirmPassword match
        if (newPassword !== confirmPassword) {
            return {
                statusCode: 400,
                body: "New password and confirm password do not match"
            };
        }

        // Fetch the user info from DynamoDB using email
        const params = {
            TableName: 'P5_employees',
            Key: {
                "email": email.toLowerCase()  // Use email as the identifier, ensure it's in lowercase
            }
        };

        const info = await dynamodb.send(new GetCommand(params));

        console.log(info);

        // Check if user exists
        if (info['Item'] !== undefined) {
            const user = info['Item'];

            // Compare current password with the stored hashed password
            const passwordMatch = await bcrypt.compare(currentPassword, user.password);
            if (!passwordMatch) {
                return {
                    statusCode: 401,
                    body: "Current password is incorrect"
                };
            }

            // Hash the new password before storing
            const hashedNewPassword = await bcrypt.hash(newPassword, 10);

            // Update the password in DynamoDB
            const updateParams = {
                TableName: 'P5_employees',
                Key: {
                    "email": email.toLowerCase()  // Ensure consistency with lowercase email
                },
                UpdateExpression: `set password = :value`,
                ExpressionAttributeValues: {
                    ':value': hashedNewPassword // Store the hashed password
                },
                ReturnValues: 'UPDATED_NEW'
            };

            await dynamodb.send(new UpdateCommand(updateParams));

            return {
                statusCode: 200,
                body: "Password updated successfully"
            };
        } else {
            return {
                statusCode: 404,
                body: "User not found"
            };
        }

    } catch (e) {
        return {
            statusCode: 500,
            body: e.message
        };
    }
};
