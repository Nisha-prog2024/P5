import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  PutCommand,
  ScanCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";
import bcrypt from "bcryptjs";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const headers= {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Credentials": true
};

// Password hashing function
const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(plainPassword, salt);
};

export const handler = async (event) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      join_date,
      designation,
      role,
      bank_details,
      aadhar_number,
      emergency_contact,
      pan_number
    } = event;

    // Validate required fields
    if (!first_name || !email || !phone || !aadhar_number || !pan_number) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ message: "Missing required fields" }),
      };
    }

    // Check for existing employee
    const existingCheck = await docClient.send(new ScanCommand({
      TableName: "p5_employeess",
      FilterExpression:
        "email = :email OR phone = :phone OR aadhar_number = :aadhar OR pan_number = :pan",
      ExpressionAttributeValues: {
        ":email": email,
        ":phone": phone,
        ":aadhar": aadhar_number,
        ":pan": pan_number
      }
    }));

    if (existingCheck.Items.length > 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          message: "Employee already exists with matching email, phone, Aadhar, or PAN"
        })
      };
    }

    // Generate 7-digit employee ID
    const employee_id = Math.floor(1000000 + Math.random() * 9000000).toString();
    const username = `${employee_id}@p5digital.com`;

    // Hash default password from environment variable
    const defaultPassword = process.env.DEFAULT_PASSWORD;
    const password_hash = await hashPassword(defaultPassword);

    //Timestamps
    const now = new Date();
    const created_date = now.toISOString().split("T")[0];               // YYYY-MM-DD
    const created_time = now.toISOString().split("T")[1].split(".")[0]; // HH:mm:ss
    const created_timestamp = now.toISOString();                        // ISO full string
    const tstamp = now.getTime();                                       // UNIX timestamp (ms)

    // Create item
    const input = {
      TableName: "p5_employeess",
      Item: {
        employee_id,
        username,
        password_hash,
        first_name,
        last_name,
        email,
        phone,
        join_date,
        designation,
        role,
        bank_details,
        aadhar_number,
        emergency_contact,
        pan_number,
        created_date,
        created_time,
        created_timestamp,
        tstamp,
        isPasswordChanged: false,
        pk: "1"
      }
    };

    // Save to DynamoDB
    await docClient.send(new PutCommand(input));

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        message: "Employee added successfully",
        employee_id,
        username
      }),
    };

  } catch (err) {
    console.error("Error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
