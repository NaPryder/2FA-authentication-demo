# Part 3: API Implementation + Unit Test (2FA)

Implement a simple API endpoint related to 2FA and provide unit tests for both a success and a failure case.
Choose one flow from the 2FA process you designed earlier (e.g., requesting an OTP or verifying an OTP). The API should handle basic validation and return appropriate HTTP status codes.

---

## _Created by Nachai Paramesthanakorn_

Using NodeJs, Express as API server
node v20.16+

There're 2FA services (setup and verification)

I used **in-memory storage** 

I use **clean architechture** based in this project, the purpose is for easily switching dependecies.

## Run Server

### 1. Install packages and dependencies
```bash
# /part3
npm install
```

### 2. Build project
```bash
npm run build
```


### 2. Running on Port 8888

```bash
npm run start
```

---

## API Endpoints
You can check test endpoint in `part3/src/infrastructures/route.http`

### Register
for create new user account
```http
POST http://localhost:8888/api/v1/register HTTP/1.1
content-type: application/json

{
    "email": "user@example.com",
    "password": "password123"
}
```
Response: status 200
```json
// example
{
  "id": "uuid",
  "email": "user@example.com",
  "createdAt": "2025-08-16T12:30:22.408Z",
  "lastLoggedInAt": null,
  "updatedAt": "2025-08-16T12:30:22.408Z"
}
```
Response: status 400
```json
{
  "message": "Error: User already exists"
}
```


### Setup 2FA
Assume user has logged in and user already have `access token`

In this case use `access token` = `user id`

```http
# Example 

POST http://localhost:8888/api/v1/2fa/setup HTTP/1.1
content-type: application/json
Authorization: Bearer b0a043dd-0200-4e79-af3f-da2a70889797 
# Mock user token = user id (need to replace token every time user id changes)

{
    "userId": "b0a043dd-0200-4e79-af3f-da2a70889797",
    "providerName": "Google Authenticator",
    "providerType": "TOTP"
} 
```

Response: status 201
```json
{
  "secretKey": "FXOFKYMZDVWO5QULSYETT36K6U3XUHX5",
  "purpose": "SETUP_DEVICE",
  "refId": "8cc89a76-fb8e-423e-898b-19b61386a933",
  "exp": "2025-08-16T12:34:22.855Z"
}
```

then you can use `secretKey` and `refId` to get OTP for verification



#### Generate OTP
This endpoint act lick 3rd party 2FA provider

You need to parse secret in body (created when set up 2FA provider)
```http
POST http://localhost:8888/api/v1/2fa-provider/otp HTTP/1.1
content-type: application/json

{
    "secretToken": "RVHKCQH6CDQ6CGDMN6IQ43LUMOSER5ML"
}
```
Response: status code 201
```json
{
  "otp": "271511"
}
```


### Verify OTP
```http
POST http://localhost:8888/api/v1/2fa/verify HTTP/1.1
content-type: application/json
Authorization: Bearer 74ecd5b0-766c-4b78-bff8-74cda5a075cd

{
   "otp": "099983",
   "refId": "964cdac4-958f-43cc-afa1-87e385561e39", 
   "purpose": "SETUP_DEVICE"
}
```
Response: status code 201
```json
{
  "id": "d1e3ca86-1731-47d3-a12e-6c95af6dcb03",
  "userId": "0df8796c-32b0-4b09-9eac-9104e2202953",
  "providerId": "685c733c-9141-49c2-80cd-e9bbdbd66303",
  "purpose": "SETUP_DEVICE",
  "secretToken": "FAG2S2SEHAE327Y2SWGYGJ3JUGI3E5VQ",
  "createdAt": "2025-08-16T14:00:32.929Z",
  "expiredAt": "2025-08-16T14:00:32.929Z",
  "usedAt": "2025-08-16T14:01:09.726Z"
}
```
Response: status code 400
```json
{
  "message": "Error: Invalid OTP"
}
```

### Helpers
As mentioned before,
I use In-memory storage, 

In case of need to check how data looklike in storage,
I have prepared bypass endpoint for you


#### Get all user
```http
GET http://localhost:8888/api/v1/users HTTP/1.1
content-type: application/json
```
Response: status code 200
```json
[
  {
    "id": "a3131309-1e83-400e-8f36-d74043985a20",
    "email": "user2@example.com",
    "hashedPassword": "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f",
    "hashedRefreshToken": null,
    "createdAt": "2025-08-16T12:44:07.667Z",
    "lastLoggedInAt": null,
    "updatedAt": "2025-08-16T12:44:07.667Z"
  },
  ...
]
```

#### Get All User Session
**Required** `accessToken` = `user id`
```http
GET http://localhost:8888/api/v1/2fa/sessions HTTP/1.1
content-type: application/json
Authorization: Bearer b0a043dd-0200-4e79-af3f-da2a70889797

```
Response: status code 200
```json
{
  "sessions": [
    {
      "id": "4eaff1ac-a325-4795-8125-089630221907",
      "userId": "b0a043dd-0200-4e79-af3f-da2a70889797",
      "providerId": "656095a3-3f53-4e95-b312-fcfa2ec107d6",
      "purpose": "SETUP_DEVICE",
      "secretToken": "YPKB2RK2VNYPT3KOV7H7MSYI4AJXZBBW",
      "createdAt": "2025-08-16T12:45:57.770Z",
      "expiredAt": "2025-08-16T12:45:57.770Z",
      "usedAt": null
    }
  ],
  "userId": "b0a043dd-0200-4e79-af3f-da2a70889797"
}
```

#### Get All User 2FA Providers
**Required** `accessToken` = `user id`

```http
GET http://localhost:8888/api/v1/2fa/providers HTTP/1.1
content-type: application/json
Authorization: Bearer b0a043dd-0200-4e79-af3f-da2a70889797

```
Response: status code 200
```json
{
  "providers": [
    {
      "id": "656095a3-3f53-4e95-b312-fcfa2ec107d6",
      "userId": "b0a043dd-0200-4e79-af3f-da2a70889797",
      "providerName": "Google Authenticator",
      "providerType": "TOTP",
      "secretKey": "YPKB2RK2VNYPT3KOV7H7MSYI4AJXZBBW",
      "isActive": true,
      "created_at": "2025-08-16T12:45:57.770Z",
      "updated_at": "2025-08-16T12:45:57.770Z"
    }
  ],
  "userId": "b0a043dd-0200-4e79-af3f-da2a70889797"
}
```



## Test
I use _Jest_ as unit testing library

### Run all test
```bash
npm run test
```

*Remark:* You can check unittest file which has `*.test.ts` keyword in file name.

---