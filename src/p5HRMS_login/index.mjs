import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  QueryCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

// header 
const headers= {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Credentials": true
};

// Get JWT Secret
const JWT_SECRET = process.env.JWT_SECRET;

// Create JWT Token
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "1h" // Token expires in 1 hour
  });
};

// Check admin/subadmin credentials from environment
const checkEnvCredentials = async (role, username, password) => {
  const envUser = process.env[`${role.toUpperCase()}_USERNAME`];
  const envPass = process.env[`${role.toUpperCase()}_PASSWORD`];

  if (!envUser || !envPass) return false;

  return username === envUser && password === envPass;
};

export const handler = async (event) => {
  const { username, password, role } = event;

  if (!username || !password || !role) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: "Missing credentials" }),
    };
  }

  try {
    // Admin/Subadmin login
    if (role === "admin" || role === "subadmin") {
      const valid = await checkEnvCredentials(role, username, password);
      if (valid) {
        const token = generateToken({ username, role });

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            message: "Login successful",
            token
          }),
        };
      } else {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ message: "Invalid admin/subadmin credentials" }),
        };
      }
    }

    // Employee login using GSI on username
    if (role === "employee") {
      const queryRes = await docClient.send(new QueryCommand({
        TableName: "p5_employeess",
        IndexName: "username-index",
        KeyConditionExpression: "username = :username",
        ExpressionAttributeValues: {
          ":username": username
        }
      }));

      const user = queryRes.Items[0];

      if (!user || !user.password_hash) {
        return {
          statusCode: 404,
          body: JSON.stringify({ message: "Employee not found" }),
        };
      }

      const passwordMatch = await bcrypt.compare(password, user.password_hash);

      if (!passwordMatch) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ message: "Incorrect password" }),
        };
      }

      const token = generateToken({
        username: user.username,
        employee_id: user.employee_id,
        role: user.role
      });

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          message: "Employee login successful",
          token
        }),
      };
    }

    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: "Invalid role" }),
    };

  } catch (err) {
    console.error("Login error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
