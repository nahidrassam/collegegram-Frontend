## Send OTP

- Method: POST
- Endpoint: /api/send-otp

### Request Body

{
"email": "test@example.com"
}

### Success Response — 200

{
"success": true,
"message": "OTP sent successfully"
}

### Error Response — 400

{
"success": false,
"message": "Invalid email address"
}
