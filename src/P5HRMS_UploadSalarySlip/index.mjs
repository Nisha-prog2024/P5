import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand,GetCommand } from '@aws-sdk/lib-dynamodb';


const s3Client = new S3Client({});
const ddbClient = new DynamoDBClient({}); 
const docClient = DynamoDBDocumentClient.from(ddbClient);

const BUCKET_NAME = 'p5hrms-backend';

export const handler = async (event) => {
  try {
    let body;
    try{
     body = JSON.parse(event.body);
    }catch(e){
      body=event.body;
    }
    const { employeeEmail, file } = body;
    if (!employeeEmail || !file || !file.name || !file.base64) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({
          message: 'Missing required fields: employeeEmail, file.name, or file.base64',
        }),
      };
    }

    const getEmployeeCommand = new GetCommand({
      TableName: "P5_employees",
      Key: { email: employeeEmail },
    });

    const employeeResult = await docClient.send(getEmployeeCommand);

    if (!employeeResult.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({
          message: `Employee with email ${employeeEmail} not found`,
        }),
      };
    }
    

    const fileContent = Buffer.from(file.base64, 'base64');
    const pdfUrl = await uploadFileToS3(file.name, fileContent);

    const createdAt = new Date().toISOString();
    const tstamp = Date.now();
    const pk = '1';
    const id="S"+tstamp+Math.random();
    const ddbParams = {
      TableName: 'P5_SalarySlips',
      Item: {
        id,
        tstamp,
        employeeEmail,
        pdf: pdfUrl,
        createdAt,
        uploadDate: createdAt,
        pk,
      },
    };
console.log(ddbParams);
    await docClient.send(new PutCommand(ddbParams));

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Salary slip uploaded successfully.'
      }),
    };
  } catch (error) {
    console.error('Error uploading salary slip:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Failed to upload salary slip.',
        error: error.message,
      }),
    };
  }
};

const uploadFileToS3 = async (fileName, fileContent) => {
  const fileKey = `salary-slips/${Date.now()}-${Math.random().toString(36).substr(2, 5)}-${fileName}`;

  const params = {
    Bucket: BUCKET_NAME,
    Key: fileKey,
    Body: fileContent,
    ContentType: 'application/pdf',
  };

  // try {
    await s3Client.send(new PutObjectCommand(params));
    return `https://${BUCKET_NAME}.s3.amazonaws.com/${fileKey}`;
  // } catch (error) {
  //   console.error('Error uploading file to S3:', error);
  //   throw new Error('Failed to upload file to S3. Please try again later.');
  // }
};


const corsHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};
