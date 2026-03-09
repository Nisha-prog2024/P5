 const AWS = require('aws-sdk');
const dynamoDB = new AWS.DynamoDB.DocumentClient();
//const bcrypt = require('bcryptjs');

exports.handler = async (event) => {
    try {
       
        //const { emp_id, Password } = event;

        
         const getParams = {
            TableName: 'P5_employees',
            Key: {
                "emp_id": event.emp_id,
            },
        };

        const existingEmployee = await dynamoDB.get(getParams).promise();

       
        if (!existingEmployee.Item) {
            return {
                statusCode: 404,
                body: 'Employee not found'
            };
        }

       
        //const storedHashedPassword = existingEmployee.Item.Password;

      
       // const isPasswordValid = await bcrypt.compare(event.Password, storedHashedPassword);

        //if (!isPasswordValid) {
            
          //  return {
           //     statusCode: 401,
              //  body: 'Incorrect password. Access denied.',
           // };
       // }

        
        
         const deleteParams = {
            TableName: 'P5_employees',
            Key: {
                "emp_id": event.emp_id,
            },
        };

       
        await dynamoDB.delete(deleteParams).promise();

        return {
            statusCode: 200,
            body: 'Employee data deleted successfully'
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during  deletion.'
        };
    }
};
