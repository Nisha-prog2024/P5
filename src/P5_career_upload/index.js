const AWS = require('aws-sdk');
const dynamoDB = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    try {
        
        if (!event.Title || !event.Description || !event.Type) {
            return {
                statusCode: 400,
                body: 'Title, Description, and Type are required fields for a career upload.',
            };
        }

        const time = new Date();
        const dateTime = new Date(time).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' });
        const timeList = dateTime.split(',');
        const date = timeList[0].trim();
        const timeOfDay = timeList[1].trim();
        console.log(timeOfDay);
        console.log(date);

        const randomDigits = Math.floor(100000 + Math.random() * 900000).toString();
        const Career_Id = `p5career${randomDigits}`;

        console.log(Career_Id);

        const career = {
            "Career_Id": Career_Id,
            "Title": event.Title,
            "Description": event.Description,
            "Type": event.Type,
            "tstamp": Number(Date.now()),
            "Pk": '1',
            "date": date,
            "time": timeOfDay
        };

        const params = {
            TableName: 'P5_Career_upload',
            Item: career
        };

        console.log(params);
        await dynamoDB.put(params).promise();

        return {
            statusCode: 200,
            body: 'Career uploaded successfully',
            Career_Id: Career_Id,
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error in uploading career',
        };
    }
};
