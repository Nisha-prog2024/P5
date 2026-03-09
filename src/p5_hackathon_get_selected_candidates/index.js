const aws=require('aws-sdk');
const dynamodb=new aws.DynamoDB.DocumentClient();
exports.handler = async (event) => {
try{
  console.log(event);   

   const params={
           TableName:"p5_hackathon",
           IndexName: "pk-tstamp-index",
           
           KeyConditionExpression: 'pk = :pk AND tstamp <= :st',
            FilterExpression: "(isselected=:isselected)",
           ExpressionAttributeValues: {
               ':pk' : "1",
               ':st' : Number(Date.now()),
                 ':isselected': true

           },
          ProjectionExpression: "team_code,team_name,team_details",
           ScanIndexForward:false, 
        };
        let data=await dynamodb.query(params).promise();
  console.log(params);
  let fData=[],sum=0;
  for(let i=0;i<data['Items'].length;i++){
    sum+=data['Items'][i]['team_details'].length;
    fData[i]={
      "team_name":data['Items'][i]['team_name'],
      "team_code":data['Items'][i]['team_code'],
      "number_of_members":data['Items'][i]['team_details'].length,
      
    }
    console.log(fData);
  }
  return {
    statusCode:200,
    body:fData,
    total_person:sum
  }
}catch(e){
  return{
    statusCode:500,
    body:e.message
  }
}
};
