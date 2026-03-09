    const AWS = require('aws-sdk');
   const dynamoDb = new AWS.DynamoDB.DocumentClient();
   const s3 = new AWS.S3();

    exports.handler = async (event) => {
     try {
        
        const emp_id= event.emp_id;
        
        
         const existingEmployeeData = {
            
             TableName: "P5_employees",
            Key: {
                "emp_id": emp_id
                
            },
          };
       let data=  await dynamoDb.get(existingEmployeeData).promise();
         console.log(data);
          if (data['Item'] == undefined) {
            return {
                statusCode: 404,
                body: "Employee not found"
            };
        }
         
          //let file_name = data['Item']['imageUrl'].split('/')[3] + "/" + data['Item']['imageUrl'].split('/')[4];
         let file_name= data['Item']['ImageUrl'].split('/')[3] + "/" + data['Item']['ImageUrl'].split('/')[4] + "/" + data['Item']['ImageUrl'].split('/')[5] + "/" + data['Item']['ImageUrl'].split('/')[6];
        console.log(file_name);
        file_name = decodeURI(file_name);

        const params = {
            Bucket: "p5adminstorage",
            Key: file_name                              // 'some/subfolders/nameofthefile1.extension'
        };
       
         let ch = await s3.deleteObject(params).promise();
         console.log(ch);
        
          

       
       const updatedImageLink = await bucket(emp_id,event['image']['name'], event['image']['base64']);

       console.log(updatedImageLink);
       /* const updatedEmployeeData = {
            
            "image": updatedImageLink
           
        };*/

       
      const  param={
            TableName: "P5_employees",
            Key: {
                "emp_id": emp_id
                
            },
            UpdateExpression: "SET #ImageUrl = :img",
            ExpressionAttributeNames: {
                "#ImageUrl": "ImageUrl"
              
                
            },
            ExpressionAttributeValues: {
                ":img": updatedImageLink
               
            },
        };
        console.log(param);
        await dynamoDb.update(param).promise();

        return {
            statusCode: 200,
            body: "Employee data updated successfully",
        };
     } catch (e) {
        return {
            statusCode: 500,
            body: e.message,
        };
    }
};

  async function bucket(emp_id,name, image) {
    try {
        
        let bucket = "p5adminstorage";

       
         const decode = Buffer.from(image.replace(/^data:image\/\w+;base64,/, ""), 'base64');

     
      var file = `joinee/${emp_id}/image/${name}`;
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
    throw new Error("Failed to upload image to S3");
}
}
