# miniCMS Phase 1 API Documentation

Authentication and User Management endpoints for the miniCMS platform. All requests and responses should communicate via `application/json` format.

---

## 1. Authentication Endpoints

### 1.1 User Registration
Registers a new public user. The role defaults to `Student`.

* **Endpoint**: `POST /api/auth/register`
* **Access**: Public
* **Request Body**:
```json
{
  "username": "student1",
  "email": "student1@minicms.local",
  "password": "SecurePassword123",
  "confirmPassword": "SecurePassword123",
  "displayName": "John Doe Student"
}
```
* **Success Response (200 OK)**:
```json
{
  "accessToken": "ey...",
  "refreshToken": "abcdef...",
  "user": {
    "id": "e441cb58-29cb-4719-bcd2-6ff6279cdbad",
    "username": "student1",
    "email": "student1@minicms.local",
    "displayName": "John Doe Student",
    "role": "Student",
    "isActive": true
  }
}
```

---

### 1.2 User Login
Authenticates user using username or email and returns access + refresh tokens.

* **Endpoint**: `POST /api/auth/login`
* **Access**: Public
* **Request Body**:
```json
{
  "usernameOrEmail": "student1",
  "password": "SecurePassword123"
}
```
* **Success Response (200 OK)**: Same as **1.1 Registration**.

---

### 1.3 Refresh Token
Acquires a new pair of tokens using a valid, active refresh token. Rotates refresh token in the backend database.

* **Endpoint**: `POST /api/auth/refresh`
* **Access**: Public
* **Request Body**:
```json
{
  "token": "abcdef..."
}
```
* **Success Response (200 OK)**: Same as **1.1 Registration**.

---

### 1.4 Logout
Revokes the refresh token and terminates the session.

* **Endpoint**: `POST /api/auth/logout`
* **Access**: Public (requires active refresh token payload)
* **Request Body**:
```json
{
  "token": "abcdef..."
}
```
* **Success Response (200 OK)**:
```json
{
  "message": "Tokens revoked and logged out successfully"
}
```

---

### 1.5 Get Current User Profile (Me)
Retrieves the logged-in user profile from active JWT signature.

* **Endpoint**: `GET /api/auth/me`
* **Access**: Authenticated (Bearer Token required)
* **Success Response (200 OK)**:
```json
{
  "id": "e441cb58-29cb-4719-bcd2-6ff6279cdbad",
  "username": "student1",
  "email": "student1@minicms.local",
  "displayName": "John Doe Student",
  "role": "Student",
  "isActive": true
}
```

---

## 2. User Management Endpoints

### 2.1 Get Users List
Returns all users in the system.

* **Endpoint**: `GET /api/users`
* **Access**: Restricted (`SuperAdmin`, `Admin` only)
* **Success Response (200 OK)**:
```json
[
  {
    "id": "e441cb58-29cb-4719-bcd2-6ff6279cdbad",
    "username": "student1",
    "email": "student1@minicms.local",
    "displayName": "John Doe Student",
    "role": "Student",
    "isActive": true
  }
]
```

---

### 2.2 Get User by ID
Returns specific user parameters.

* **Endpoint**: `GET /api/users/{id}`
* **Access**: Authenticated (Bearer Token)
* **Success Response (200 OK)**: Same as individual user object.

---

### 2.3 Update User Details
Updates display name or email address.

* **Endpoint**: `PUT /api/users/{id}`
* **Access**: Restricted (`Owner` of the account, or `Admin`/`SuperAdmin`)
* **Request Body**:
```json
{
  "displayName": "Updated John Doe",
  "email": "john.updated@example.com"
}
```
* **Success Response (200 OK)**: Updated user object.

---

### 2.4 Delete User
Permanently removes account from the database. Prevention policy block self-deletion.

* **Endpoint**: `DELETE /api/users/{id}`
* **Access**: Restricted (`SuperAdmin`, `Admin` only)
* **Success Response (204 No Content)**: (Empty response body)
