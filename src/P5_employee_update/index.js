const AWS = require('aws-sdk');
const dynamoDB = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    try {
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

        // Log properties with default values if they are undefined
        console.log(event.name ? event.name.toLowerCase() : 'Name is undefined');
        console.log(event.father_name ? event.father_name.toLowerCase() : 'Father Name is undefined');
        console.log(event.post ? event.post.toLowerCase() : 'Post is undefined');
        console.log(event.address ? event.address.toLowerCase() : 'Address is undefined');
        console.log(event.previous_experience ? event.previous_experience.toLowerCase() : 'Previous Experience is undefined');
        console.log(event.employment_type ? event.employment_type.toLowerCase() : 'Employment Type is undefined');
        console.log("about " + (event.about ? event.about : 'About is undefined'));

        const updateParams = {
            TableName: 'P5_employees',
            Key: { 
                "emp_id": event.emp_id,
            },
            UpdateExpression: "SET #name = :name, #phone = :phone, #email = :email, #joining_date = :joining_date, #employment_type = :employment_type, #father_name = :father_name, #emergency_contact_number = :emergency_contact_number, #address = :address, #designation = :designation, #gitHub_id = :gitHub_id, #linkedln_id = :linkedln_id, #previous_experience = :previous_experience",
            ExpressionAttributeNames: {
                "#name": "name",
                "#phone": "phone",
                "#email": "email",
                "#joining_date": "joining_date",
                "#designation": "designation",
                "#employment_type": "employment_type",
                "#father_name": "father_name",
                "#emergency_contact_number": "emergency_contact_number",
                "#address": "address", 
                "#gitHub_id": "gitHub_id",
                "#linkedln_id": "linkedln_id",
                "#previous_experience": "previous_experience"
            },
            ExpressionAttributeValues: { 
                ":name": event.name || '',
                ":phone": event.phone || '',
                ":email": event.email || '',
                ":joining_date": event.joining_date || '',
                ":designation": event.post || '',
                ":employment_type": event.employment_type || '',
                ":father_name": event.father_name || '',
                ":emergency_contact_number": event.emrgncy_number || '',
                ":address": event.address || '', 
                ":gitHub_id": event.gitHub|| '', 
                ":linkedln_id": event.linkedln_id || '',
                ":previous_experience": event.previous_experience || '',
            },
            ReturnValues: "UPDATED_NEW"
        };

        const updatedEmployee = await dynamoDB.update(updateParams).promise();

        return {
            statusCode: 200,
            body: 'Employee data updated successfully',
            updatedEmployee
        };
    } catch (error) {
        console.error(error);
        return {
            statusCode: 500,
            body: 'Error during login and data update.'+error.message 
        }; 
    }
};
