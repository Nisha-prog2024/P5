const aws=require('aws-sdk');
const dynamodb=new aws.DynamoDB.DocumentClient();
 var nodemailer= require('nodemailer');
exports.handler = async (event) => {
try{
  console.log(event);
  return{
      statusCode:500,
      body:"Registration Closed" 
  }
  
  if(event['team_details'].length>5||event['team_details'].length==0){ 
    return{
      statusCode:400,
      body:"team_details should be greater than 0 and less than or equal to 5"    
    }
  }
                      
     let id = "P5H2023" + Math.floor(Math.random() * (999999 - 100000 + 1) + 100000);
     
    var time = new Date();
    var dateTime = new Date(time).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' });
  const params={
    TableName:"p5_hackathon",
    Item:{
      "team_code":id, 
      "pk":"1",
      "tstamp":Number(Date.now()), 
      "team_name":event['team_name'],
      "description":event['description'],
      "theme":event['theme'],
      "address_line":event['address_line'], 
       "team_details":event['team_details'],  
       "dateTime":dateTime 
    } 
  }
  console.log(params);
  await dynamodb.put(params).promise();     

let len=event['team_details'].length;
console.log(len);
for(let i=0;i<len;i++){
    let email=event['team_details'][i]['email'];
    console.log(email);
    let name=event['team_details'][i]['name'];
    console.log(name);
    console.log(id);
    let mail=await user_mail(email,id,name);
    console.log(mail);
}
let adminMail=await mail(event,id);


  return{
    statusCode:200,
    body:"Uploade success"
  }
  
}catch(e){
  return{
    statusCode:500,
    body:e.message
  }
}
};

  async function user_mail(email,id,name){
        try{
 var transporter = nodemailer.createTransport({
    service: 'gmail',
    auth:{
        user:'no.reply.p5Digitalsolutions@gmail.com',
        pass:'gjceaisayuujrkbh'
    }
  }); 
//   console.log(transporter);
  var mailOptions = {
    from: 'P5 Digital Solutions<no.reply.p5Digitalsolutions@gmail.com>',
    to: email,
    subject: 'Registration Confirmation - Hackathon',
    // text: 'Your query is submitted Successfully'
    html:`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome Email</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        h1 {
            color: #333;
        }
        p {
            color: #555;
        }
        .button {
            display: inline-block;
            padding: 10px 20px;
            background-color: #007BFF;
            color: #ffffff;
            text-decoration: none;
            border-radius: 5px;
        }
         .button1 {
            display: inline-block;
            padding: 5px 10px;
            background-color:black;
            color: #fff;
            text-decoration: none;
            border-radius: 5px;
        }
        #title{
        font-size:15px;
        }
        #txt{
          font-size:13px; 
          font-weight:600;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to Hackathon</h1>
        <p>Dear  <span  class="button1"> ${name}<span>,</p>
        <p>Your Team Code is  <span class="button1">${id}<span/>,</P>
        <p>You have successfully registered for the Hackathon.</p>
        <p>Thank you for joining. We're excited to have you on board!</p>
        <h3>Event Details:<h3>
        <span id="title">Date: </span><span id="txt">08 Novemver, 2023<span><br/>
         <span id="title">Time: </span><span id="txt">10:00 A.M<span><br/>
          <span id="title">Location: </span><span id="txt">AISECT UNIVERSITY, Tarwa-Kharwa, Hazaribag<span>
        <p>If you have any questions or need assistance, feel free to reach out to our support team.</p>
        <a href="" class="button">chandankumar6204995@gmail.com</a>   
        <a href="" class="button">sag197348@gmail.com</a>   
        <a href="" class="button">imsushantnm@gmail.com</a>   

        <p>Best regards,</p>
        <p>P5 Digital Solutions</p>
    </div>
</body>
</html>
`
  };
  console.log(mailOptions);
  const res=await new Promise((rsv,rjt)=>{
      transporter.sendMail(mailOptions,function(error, info){
    if (error) {
      console.log(error);
      return rjt(error);
    } else {
      console.log('Email sent: ' + info.response);
     return rsv(info.response);
    }
 
  });
  });
 return{
      statusCode:200,
      body:{
          input:res
      }
  };
}catch(e){
    return{
        statusCode:500,
        body:e.message
    };
}
    }





async function mail(event, id) {
    try {
        var params = {
            Destination: { 
                ToAddresses: [
                    'chandankumar799228@gmail.com', 
                    'sag197348@gmail.com',
                    'rishikantku@gmail.com', 
                    'nishantkr.haz@gmail.com',
                    'imsushantnm@gmail.com',
                    'mrtanweer99@gmail.com'
                ]
            },   
            Message: {
                Body: {
                    Html: {
                        Charset: "UTF-8",
                        Data:`<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Team Information</title>
    <style>
        body {
            font-family: Arial, sans-serif; 
            background-color: #f4f4f4;
            padding: 20px;
            text-align: center;
        }

        h1 {
            color: #333;
        }

        p {
            color: #666;
        }

        .team-member {
            background-color: #fff;
            border: 1px solid #ccc;
            padding: 10px;
            margin: 10px;
        }
    </style>
</head>
<body>
    <h1>Meet the Team</h1>
    <p>Here is some information about our team:</p>
    
   
    <div class="team-member">
        <p><strong>Team Name:${event['team_name']}<strong/></p>
         <p><strong>Theme:</strong>${event['theme']}</p>
        <p><strong>Team Code:</strong>${id}</p>
        <p><strong>Address:</strong>${event['address_line']}</p>
       <p><strong>Description:</strong>${event['description']}</p>
       <p><strong>Number of Members:</strong> ${event['team_details'].length}</p>
    </div>
    
</body>
</html>
`
                    },
                },
                Subject: {
                    Charset: 'UTF-8',
                    Data: 'Hackathon Team Registration'
                }
            },
            Source: 'info@p5digital.in'
        };
        var sendPromise = await new aws.SES({ apiVersion: '2010-12-01' }).sendEmail(params).promise();
        console.log(sendPromise);
        return sendPromise;
    } catch (e) {
        return e.message;
    }
  
}