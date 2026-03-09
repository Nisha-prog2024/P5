import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import bcrypt from "bcryptjs";


// Initialize DynamoDB client globally 
const client = new DynamoDBClient({});
const s3 = new S3Client(); // Initialize the S3 client
 
const BUCKET_NAME = 'p5admin'; 

export const handler = async (event) => {
  try {
    console.log("Event received: ", event);

    // Extract input fields
    const { name, email, phone, address, clg_name, course, date_of_Joining, pdfBase64 } = event;

    // Log input fields
    console.log(name, email, phone, address, clg_name, course, date_of_Joining);

    // Validate required fields
    if (!name || !email || !phone || !address || !clg_name || !course || !date_of_Joining) {
      return {
        statusCode: 400,
        body: "Missing required fields!"
      };
    }
    
    // If pdfBase64 is provided, upload to S3
    if (event.pdf.base64 && event.pdf.name) {
      var pdfUploadResponse = await uploadPdfToS3(event.pdf.base64, event.pdf.name);
      console.log("PDF Upload Response: ", pdfUploadResponse);
    }
    
        // Generate new ID 
    const newId = await generateNewId();
    console.log("newId:", newId);
    
    
    const randomFourDigits = Math.floor(1000 + Math.random() * 9000); // generates a random 4-digit number
    const password = `P5intern@${randomFourDigits}`;
    
    // hashed password
    
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);


    // Set parameters for DynamoDB
    const params = {
      TableName: "p5_interns",
      Item: {
        internId: newId,
        name: name.toLowerCase(),
        email: email.toLowerCase(),
        phone: phone,
        address: address,
        clg_name: clg_name.toLowerCase(),
        course: course.toLowerCase(),
        date_of_Joining,
        timeStamp: Date.now(),
        pk: "1",
        joiningLetterUrl: pdfUploadResponse || null,
        password : hashedPassword
      } 
    };

    console.log("Params: ", params);

    // Save to DynamoDB 
    await client.send(new PutCommand(params));

    return {
      statusCode: 200,
      body: {
        msg : "Data Added Successfully",
        email : email,
        password : password
      }
    };

  } catch (error) {
    console.error("Error message: ", error);
    return {
      statusCode: 500,
      body: error.message
    };
  }
};

// Function to generate new ID
async function generateNewId() {
  const params = {
    TableName: "p5_interns",
    IndexName: "pk-timeStamp-index",
    KeyConditionExpression: 'pk = :val1 AND #t <= :val2',
    ExpressionAttributeNames: {
      '#t': "timeStamp"
    },
    ExpressionAttributeValues: {
      ':val1': '1',
      ':val2': Date.now()
    },
    ScanIndexForward: false,
    Limit: 1
  };

  const result = await client.send(new QueryCommand(params));
  const lastId = result.Items.length > 0 ? result.Items[0].internId : null;

  let newId;
  if (lastId) {
    const lastNumber = parseInt(lastId.split('-').pop());
    const newNumber = lastNumber + 1;
    console.log("last number:", lastNumber);
    console.log("new number:", newNumber);
    newId = `PDS-IT-${String(newNumber).padStart(3, '0')}`;
  } else {
    newId = "PDS-IT-001";
  }

  return newId;
}

// Function to upload PDF to S3 and return the PDF URL
async function uploadPdfToS3(pdfBase64, name) {
  const buffer = Buffer.from(pdfBase64, 'base64'); // Decode the Base64 PDF
  const fileName = `inters_joiningLetter/${name.toLowerCase().replace(/\s+/g, '-')}.pdf`; 

  const uploadParams = {
    Bucket: BUCKET_NAME,
    Key: fileName,
    Body: buffer,
    ContentType: 'application/pdf'
  };

  const data = await s3.send(new PutObjectCommand(uploadParams));
  console.log("PDF upload response:", data);

  // Generate and return the PDF URL
  const pdfUrl = `https://${BUCKET_NAME}.s3.amazonaws.com/${fileName}`;
  return pdfUrl;
}














// import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
// import { PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

// // Initialize DynamoDB client globally
// const client = new DynamoDBClient({});

// export const handler = async (event) => {
//   try {
//     console.log("Event received: ", event);

//     // Extract input fields
//     const { name, email, phone, address, clg_name, course, date_of_Joining } = event;

//     // Log input fields
//     console.log(name, email, phone, address, clg_name, course, date_of_Joining);

//     // Validate required fields
//     if (!name || !email || !phone || !address || !clg_name || !course || !date_of_Joining) {
//       return {
//         statusCode: 400,
//         body:  "Missing required fields!" 
//       };
//     }

//     // Get current date and time (IST)
//     const currentTime = new Date();
//     const dateTime = new Date(currentTime).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' });
//     const [date, timeOfDay] = dateTime.split(',').map(str => str.trim());

//     // Generate new ID
//     const newId = await generateNewId();
//     console.log("newId:", newId);

//     // Set parameters for DynamoDB
//     const params = {
//       TableName: "p5_interns",
//       Item: {
//         internId: newId,
//         name: name.toLowerCase(),
//         email: email.toLowerCase(),
//         phone: phone,
//         address: address,
//         clg_name: clg_name.toLowerCase(),
//         course: course.toLowerCase(),
//         date_of_Joining,
//         date,
//         time: timeOfDay,
//         timeStamp: Date.now(),
//         pk: "1"
//       }
//     };

//     console.log("Params: ", params);

//     // Save to DynamoDB
//     await client.send(new PutCommand(params));

//     return {
//       statusCode: 200,
//       body:  "Data Added Successfully" 
//     };

//   } catch (error) {
//     console.error("Error message: ", error);
//     return {
//       statusCode: 500,
//       body: error.message 
//     };
//   }
// };

// // Function to generate new ID
// async function generateNewId() {
//   const params = {
//     TableName: "p5_interns",
//     IndexName: "pk-timeStamp-index",
//     KeyConditionExpression: 'pk = :val1 AND #t <= :val2',
//     ExpressionAttributeNames: {
//       '#t': "timeStamp"
//     },
//     ExpressionAttributeValues: {
//       ':val1': '1',
//       ':val2': Date.now()
//     },
//     ScanIndexForward: false,
//     Limit: 1
//   };

//   const result = await client.send(new QueryCommand(params));
//   const lastId = result.Items.length > 0 ? result.Items[0].internId : null;

//   let newId;
//   if (lastId) {
//     const lastNumber = parseInt(lastId.split('-').pop());
//     const newNumber = lastNumber + 1;
//     console.log("last number:", lastNumber);
//     console.log("new number:", newNumber);
//     newId = `PDS-IT-${String(newNumber).padStart(3, '0')}`;
//   } else {
//     newId = "PDS-IT-001";
//   }

//   return newId;
// }




