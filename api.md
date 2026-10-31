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

## Signup

- Method: POST
- Endpoint: /api/auth/signup

### Request Body

{
"email": "niki@example.com",
"username": "niki123",
"password": "Niki12345"
}

### Success Response — 200

{
"success": true,
"message": "Account created successfully"
}

### Error Response — 400

{
"success": false,
"message": "Invalid input"
}

### Error Response — 409

{
"success": false,
"message": "Email or username already exists"
}

### Error Response — 500

{
"success": false,
"message": "Internal server error"
}

---

## Login — Send OTP

- **Method:** POST
- **Endpoint:** `/api/auth/send-otp`

### Request Body

```json
{
  "email": "user@example.com"
}
```

### Success Response — 200

```json
{
  "message": "Otp sent successfully"
}
```

### Error Response

```json
{
  "message": "Invalid credentials"
}
```

---

## Login — Verify OTP

- **Method:** POST
- **Endpoint:** `/api/auth/verify-otp`

### Request Body

```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

### Success Response — 200

```json
{
  "message": "Otp verified successfully",
  "token": "JWT_TOKEN"
}
```

### Error Response

```json
{
  "message": "Invalid code"
}
```

## Reset Password — Update Password

**Method:** `PATCH`

**Endpoint:** `/api/reset/newpass`

### Request Headers

```http
Content-Type: application/json
```

### Request Body

```json
{
  "email": "niki@example.com",
  "otp_code": "123456",
  "password": "New#Pass9"
}
```

### Request Fields

| Field    | Type   | Required | Description                                             |
| -------- | ------ | -------- | ------------------------------------------------------- |
| email    | string | Yes      | User's registered email address                         |
| otp_code | string | Yes      | Six-digit verification code                             |
| password | string | Yes      | New password following signup password validation rules |

### Success Response — 200

```json
{
  "message": "Password successfully updated"
}
```

### Error Response — 400

```json
{
  "message": "Invalid input"
}
```
