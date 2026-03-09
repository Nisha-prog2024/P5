
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { GetCommand } = require("@aws-sdk/lib-dynamodb");
const bcrypt = require('bcryptjs');
 const jwt = require('jsonwebtoken');

// Initialize DynamoDB client for AWS SDK v3
const client = new DynamoDBClient({});
const dynamodb = require("@aws-sdk/lib-dynamodb").DynamoDBDocumentClient.from(client);

 exports.handler = async (event) => {
    try {
        const { role, email, password } = event;

        // Validate incoming data
        if (!role || !email || !password) {
            return {
                statusCode: 400,
                body: { message: 'Role, email, and password are required' },
            };
        }
        
        
         console.log("Incoming Email:", email);
        console.log("Incoming Password:", password);

        // Fetch the user from DynamoDB using the provided email
        const params = {
            TableName: 'P5_admin',
            Key: {
                email: email  // Use email as the primary key
            }
        };

         const data = await dynamodb.send(new GetCommand(params));

        // Check if the user exists
        if (!data.Item) {
            return {
                statusCode: 401,
                body: { message: 'Invalid email or password' },
            };
        }

        const admin = data.Item;

  console.log("Fetched Email from DB:", admin.email);
        console.log("Fetched Hashed Password from DB:", admin.password);


        // Verify the provided password against the hashed password stored in DynamoDB
        const passwordMatch = await bcrypt.compare(password, admin.password);

        // Check if the password matches
         if (!passwordMatch) {
            return {
                statusCode: 401,
                body: { message: 'Invalid email or password' },
            };
        }

        // Generate JWT token upon successful login
        const secretKey = process.env.SECRET_KEY;

        const payload = {
            email: admin.email,
            role: role,
            permissions: admin.permissions || ['all']
        };

        // Sign the JWT token
        const token = jwt.sign(payload, secretKey, { expiresIn: '30d' });

        // Return successful response with the token
        return {
            statusCode: 200,
            body: {
                message: "Login success",
                token: token
            },
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            body: { message: error.message },
        };
    }
};
