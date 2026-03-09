var AWS = require('aws-sdk');
 var nodemailer= require('nodemailer');
var dynamodb = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
    try {
        var time = new Date();
        var dateTime = new Date(time).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
        var timeList = dateTime.split(',');
        var time1 = timeList[1].trim();
        var date = timeList[0].trim();
        const auto = "enq" + await auto_num();
        console.log(auto);

        var params = {
            TableName: 'p5_contact',
            Item: {
                "conid": auto,
                "name": event['name'],
                "email": event['email'],
                "phone": event['phone'],
                "services": event['services'],
                "message": event['message'],
                "Date": date,
                "time": time1
            }
        };
        console.log(params);
        await dynamodb.put(params).promise();
        var email = await mail(event, auto);
        console.log(email);
        var user_email=await user_mail(event);
        console.log(user_email);
        return {
            statusCode: 200,
            body: {
                "message": "contact us created",
                "conid": auto
            }
        };

    } catch (e) {
        return {
            statusCode: 500,
            body: e.message
        };
    }
};

async function auto_num() {
    try {
        const auto_num = Math.floor(Math.random() * (999999 - 100000 + 1) + 100000);
        return auto_num;
    } catch (e) {
        return e.message;
    }
}

async function mail(event, id) {
    try {
        var params = {
            Destination: {
                ToAddresses: [
                    'info@p5digital.in',
                    'rishikantku@gmail.com',
                    'nishantkr.haz@gmail.com',
                    'mrtanweer99@gmail.com'
                ]
            },
            Message: {
                Body: {
                    Html: {
                        Charset: "UTF-8",
                        Data: "<h3>" + event['email'] + "</h3><h1>" + event['name'] + "</h1><br/><p>" + event['message'] + "</p><br/><h4>Phone Number " + event['phone'] + " Request Id: " + id + "</h4>"
                    },
                },
                Subject: {
                    Charset: 'UTF-8',
                    Data: 'P5 Digital Solutions Service Request for ' + event['services']
                }
            },
            Source: 'info@p5digital.in'
        };
        var sendPromise = await new AWS.SES({ apiVersion: '2010-12-01' }).sendEmail(params).promise();
        console.log(sendPromise);
        return sendPromise;
    } catch (e) {
        return e.message;
    }
  
}
  async function user_mail(event){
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
    from: 'no.reply.p5Digitalsolutions@gmail.com',
    to: event['email'],
    subject: 'Query',
    // text: 'Your query is submitted Successfully'
    html:"<h3>Hello "+event['name']+"</h3><br/><p>We received your query and will get back to you with a response as soon as possible. We will contact you during business hours 9 A.M to 4 P.M. Thanks for contacting us. </p><br/><h3 style='color:red'>This is auto generated mail. Please don't reply on this email.</h3><br/><h2>Thanks<h2><h1>P5 Digital Solutions<h1>"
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