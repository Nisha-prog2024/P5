const AWS = require('aws-sdk');
const dynamoDB = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    try {
       
        if (!event.Title || !event.Description) {
            return {
                statusCode: 400,
                body: 'Title and Description are required fields.',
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
        const Service_Id = `p5service${randomDigits}`;

        console.log(Service_Id);

        const service = {
            "Service_Id": Service_Id,
            "Title": event.Title,
            "Description": event.Description,
            "tstamp": Number(Date.now()),
            "Pk": '1',
            "date": date,
            "time": timeOfDay
        };

        const params = {
            TableName: 'P5_service_upload',
            Item: service
        };

        console.log(params);
        await dynamoDB.put(params).promise();

        return {
            statusCode: 200,
            body: 'Service uploaded successfully',
            Service_id: Service_Id,
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error in uploading service',
        };
    }
};
