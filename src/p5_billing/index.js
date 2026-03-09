exports.handler = async (event) => {
  try{
    let api=[
      {
        "project_name":"Samriddhi",
        "link":"https://81zj99m8y7.execute-api.ap-south-1.amazonaws.com/samriddhi/whatsapp_usage",
        "method":"post",
        "body":{
              "month":"8",
               "year":"2023"
               } 
      },
       {
        "project_name":"Erp",
        "link":"https://e03z6w1g0c.execute-api.ap-south-1.amazonaws.com/erp/erp_filesize_all_data",
        "method":"post",
        "body": {
            "month": 7,
            "year": 2023
        }
      },
       {
        "project_name":"sanford", 
        "link":"https://lyci0i0cnf.execute-api.ap-south-1.amazonaws.com/sanford/sanford_billing_all_data",
        "method":"POST",
        "body": {
            "month": 8,
            "year": 2023
        }
      },
       {
        "project_name":"",
        "link":"",
        "method":"",
        "body":""
      },
      ]
      return{
        statusCode:200,
        body:api
      }
  }catch(e){
    return{
      statusCode:500,
      body:e.message
    }
  }
};
