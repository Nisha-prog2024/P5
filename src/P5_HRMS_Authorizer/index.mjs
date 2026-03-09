import jwt from 'jsonwebtoken';

const secretKey = process.env.SECRET_KEY;
// console.log(secretKey);
export const handler = async (event) => {
    try {
        console.log(event);

        const auth_token = event.headers.Authorization || event.headers.authorization;

        const verify = jwt.verify(auth_token, secretKey);
        console.log(verify);

        const decode_token = jwt.decode(auth_token);
        console.log(decode_token);

        const role = decode_token?.role?.toLowerCase();
        console.log(`${role} ${event.methodArn}`);

        let policy = {};

        switch (role) {
            case "admin":
                policy = generatePolicy('user', 'Allow', event.methodArn);
                console.log(policy);
                break;
            case "employee":
                policy = generatePolicy('user', 'Allow', event.methodArn);
                console.log(policy);
                break;
            case "intern":
                policy = generatePolicy('user', 'Deny', event.methodArn);
                console.log(policy);
                break;
            default:
                policy = generatePolicy('user', 'Deny', event.methodArn);
                console.log(policy);
                break;
        }
        
        return policy;
    } catch (e) {
        console.error(e);
        throw new Error(e.message);
    }
};

// Function to generate IAM policy
function generatePolicy(principalId, effect, resource) {
    const policyDocument = {
        Version: '2012-10-17',
        Statement: [
            {
                Action: 'execute-api:Invoke',
                Effect: effect,
                Resource: resource,
            },
        ],
    };

    return {
        principalId,
        policyDocument,
    };
}
