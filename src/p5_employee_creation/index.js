const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand, GetCommand } = require("@aws-sdk/lib-dynamodb");
const bcrypt = require('bcryptjs');  // Import bcrypt for password hashing

 // Initialize DynamoDB client for AWS SDK v3
 const client = new DynamoDBClient({});
const dynamodb = DynamoDBDocumentClient.from(client);

// Function to generate unique employee ID using timestamp and random number
function generateEmployeeId() {
    const tstamp = Date.now();  // Current timestamp
    const randomNum = Math.floor(1000 + Math.random() * 9000); // Generate a random 4-digit number
    return `EMP-${tstamp}-${randomNum}`; // Combine both to form a unique ID
}

exports.handler = async (event) => {
    try {
       
        const { name, phone, designation, email, password ,role} = event;

       
        if (!name || !phone || !designation || !email || !password ||!role) {
            return {
                statusCode: 400,
                body: { message: 'Name, phone, designation, email,role and password are required' },
            };
        }

        // Check if the password matches the email
        if (password !== email) {
            return {
                statusCode: 400,
                body: { message: 'Password must be the same as the email' },
            };
        }

        // Check if an employee with the same email already exists
        const getParams = {
            TableName: 'P5_employees',
            Key: {
                email: email.toLowerCase()
            }
        };

        const existingEmployee = await dynamodb.send(new GetCommand(getParams));

        // If an employee with the same email is found, return an error
        if (existingEmployee.Item) {
            return {
                statusCode: 400,
                body: { message: 'An employee with this email already exists' },
            };
        }

        // Generate a unique employee ID
        const employeeId = generateEmployeeId();  

         // Hash the password using bcrypt
         const hashedPassword = await bcrypt.hash(password, 10); 

        const params = {
            TableName: 'P5_employees', 
            Item: {
                email: email.toLowerCase(),   
                employeeId: employeeId,       
                name: name,
                phone: phone,
                role:role.toLowerCase(),
                designation: designation,
                password: hashedPassword,     
                isPasswordChanged: false,     // Password hasn't been changed yet
                createdAt: new Date().toISOString(),
                pk: '1'
            }
        };

       
        await dynamodb.send(new PutCommand(params));

      
        return {
            statusCode: 201,
            body: {
                message: "Employee created successfully",
                employeeId: employeeId,  // Return the employee ID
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
