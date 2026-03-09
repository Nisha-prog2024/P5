var AWS = require('aws-sdk');
var jwt = require('jsonwebtoken');
var bcrypt = require('bcryptjs');
var dynamodb = new AWS.DynamoDB.DocumentClient();


exports.handler = async function (event) {
    try {
        const accessKey = "efhefwef1234215&*&*&@$gjgsjgjcfjfxacf";
        const params = {
            TableName: 'P5_user',
            Key: {
                "emp_id": event['emp_id']
            }
        };
        const info = await dynamodb.get(params).promise();
        console.log(info);
        if (info['Item'] !== undefined) {
            if (info['Item']['active'] == true) {
                console.log("active check " + info['Item']['active']);
                if (bcrypt.compareSync(event['password'], info['Item']['password'])) {
                    const token_data = {
                        "username": info['Item']['username'],
                        "role": info['Item']['role']
                    };
                    const access_token = await jwt.sign(token_data, accessKey, {
                        expiresIn: "24h"
                    });
                    console.log(access_token);
                    const loginData = {
                        "emp_id": event['emp_id'],
                        "name": info['Item']["name"],
                        "email": info['Item']["email"],
                        "phone": info['Item']["phone"],
                        "role": info['Item']["role"],
                        "active": info['Item']["active"]
                    };

                    const token = {
                        "access_token": access_token
                    };

                    // var lastlogin = {
                    //     TableName: 'user',
                    //     Key: {
                    //         "username": event['username']
                    //     },
                    //     UpdateExpression: "SET lastlogin=:value1",
                    //     ExpressionAttributeValues: {
                    //         ':value1': dateTime1
                    //     },
                    //     returnValues: 'UPDATE_NEW'
                    // };
                    // console.log(lastlogin);
                    // await dynamodb.update(lastlogin).promise();

                    return {
                        statusCode: 200,
                        body: {
                            loginData,
                            token
                        }
                    };
                } else {
                    return {
                        statusCode: 500,
                        body: "account deactive"
                    };
                }
            } else {
                return {
                    statusCode: 403,
                    body: "Wrong Password"
                };
            }
        } else {
            return {
                statusCode: 404,
                body: "No user found"
            };
        }
    } catch (e) {
        return {
            statusCode: 404,
            body: e.mess
        };
    }
};

