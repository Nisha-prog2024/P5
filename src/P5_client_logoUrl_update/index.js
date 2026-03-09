    const AWS = require('aws-sdk');
   const dynamoDb = new AWS.DynamoDB.DocumentClient();
   const s3 = new AWS.S3();

   exports.handler = async (event) => {
     try {
        
         const client_id= event.client_id;
        
        
         const existingClientData = {
            
             TableName: "P5_client",
            Key: {
                "client_id": client_id
                
            },
          };
       let data=  await dynamoDb.get(existingClientData).promise();
         console.log(data);
          if (data['Item'] == undefined) {
            return {
                statusCode: 404,
                body: "client not found"
            };
        }
         
         // let file_name = data['Item']['logoUrl'].split('/')[3] + "/" + data['Item']['logoUrl'].split('/')[4];
         let file_name= data['Item']['logoUrl'].split('/')[3] + "/" + data['Item']['logoUrl'].split('/')[4] + "/" + data['Item']['logoUrl'].split('/')[5] + "/" + data['Item']['logoUrl'].split('/')[6];
        console.log(file_name);
        file_name = decodeURI(file_name);

        const params = {
            Bucket: "p5adminstorage",
            Key: file_name                              // 'some/subfolders/nameofthefile1.extension'
        };
       
         let ch = await s3.deleteObject(params).promise();
         console.log(ch);
        
          

       
      // const updatedlogoLink = await bucket(client_id,event['logoUrl']['base64']);
       const updatedlogoLink=await bucket(client_id, event);

       console.log(updatedlogoLink);
       /* const updatedEmployeeData = {
            
            "image": updatedImageLink
           
        };*/

       
      const  param={
             TableName: "P5_client",
            Key: {
                "client_id": client_id
                
            },
            UpdateExpression: "SET #logoUrl = :logoUrl",
            ExpressionAttributeNames: {
                "#logoUrl": "logoUrl"
              
                
            },
            ExpressionAttributeValues: {
                ":logoUrl": updatedlogoLink
               
            },
         };
        console.log(param);
        await dynamoDb.update(param).promise();

        return {
            statusCode: 200,
            body: "client data updated successfully",
        };
     } catch (e) {
        return {
            statusCode: 500,
            body: e.message,
        };
    }
};

  async function bucket(client_id,event) {
      
      const base64Data = event.logoUrl.base64;
    try {
        
        let bucket = "p5adminstorage";

       
        // const decode = Buffer.from(image.replace(/^data:image\/\w+;base64,/, ""), 'base64');
        
       // const imageBuffer = Buffer.from(logoUrl.base64, 'base64');
       const decode = Buffer.from(base64Data .replace(/^data:image\/\w+;base64,/, ''), 'base64');

     
      //var file = `joinee/${emp_id}/image/${name}`;
      const file = `clients/${client_id}/logo/${Date.now()}.jpg`;
      console.log(file);
        const param={
            Bucket:bucket,
            Key:file,
            Body:decode,
            ContentEncoding:'base64',
            ContentType:'image/jpg/jpeg/png'
        };

       
        
      console.log(param);
        let link = await s3.upload(param).promise();
    console.log(link);
        return link.Location;
    } catch (e) {
    console.error(e); 
    throw new Error("Failed to upload lo to S3");
}
}
