const aws=require("aws-sdk");
const dynamodb=new aws.DynamoDB.DocumentClient();
exports.handler = async (event) => {
try{
  console.log(event);
  const params={
    TableName:"p5_hackathon",
    IndexName:"pk-tstamp-index",
    KeyConditionExpression:'pk= :pk and tstamp<= :tstamp',
    ExpressionAttributeValues:{
      ":pk":"1",
      ":tstamp":Number(Date.now())
    },
    ScanIndexForward:false
  };
  console.log(params);
  let data=await dynamodb.query(params).promise();
  console.log(data);
  return{
    statusCode:200,
    body:data
  }
}catch(e){
  return{
    statusCode:500,
    body:e.message
  }
}
};
