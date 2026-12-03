# Lab Assignment 2 – Student Management REST API

**Course:** Web Dev III (Node.js & Express Backend)  
**Unit:** 2 | **Marks:** 2.5 | In-Class Lab

A lightweight, modular RESTful API built with **Node.js** and **Express.js** to manage student records performing full CRUD (Create, Read, Update, Delete) operations.

---

## 📌 Project Features & Highlights

- **Express Server**: Configured with built-in JSON body parsing and modular routing.
- **In-Memory Data Store**: Pure array & JSON structure (no MongoDB/MySQL, no Mongoose as required by restrictions).
- **Modular Routing**: Clean separation of routes using `express.Router()` in `routes/studentRoutes.js`.
- **Custom Logger Middleware**: Logs HTTP Method, Request URL, and ISO Timestamps (`middleware/logger.js`).
- **Robust Error Handling**:
  - `200 OK` – Successful retrieval, update, or deletion.
  - `201 Created` – Successful creation of a new student.
  - `400 Bad Request` – Missing fields, invalid data types, or empty payloads.
  - `404 Not Found` – Student record or route not found.
  - `500 Internal Server Error` – Centralized global error handler.
- **Automated Test Suite**: Complete test script covering all 13 test scenarios.
- **Ready-to-Use Postman Collection**: Importable JSON collection included for instant Postman testing.

---

## 📁 Project Structure

```
student-management-api/
│
├── data/
│   └── students.js             # Initial in-memory student records (JSON array)
│
├── middleware/
│   └── logger.js               # Custom Logger Middleware (Method, URL, Timestamp)
│
├── routes/
│   └── studentRoutes.js        # Express Router for Student CRUD APIs
│
├── app.js                      # Main Express server entry point
├── package.json                # Project metadata and dependencies
├── test.js                     # Automated API testing suite (13 test cases)
├── postman_collection.json     # Pre-configured Postman test collection
└── README.md                   # Documentation & setup guide
```

---

## 🚀 How to Run the Project

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v16 or higher) installed on your system:
```bash
node -v
npm -v
```

### 2. Navigate to Project Directory
```bash
cd "C:\Users\shiva\.gemini\antigravity\scratch\student-management-api"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start the Server
- **Standard Mode:**
  ```bash
  npm start
  ```
- **Development Watch Mode (Auto-reloads on file changes):**
  ```bash
  npm run dev
  ```

The server will launch and display:
```
Server is running on http://localhost:3000
```

---

## 🧪 Running Automated Tests

Run the built-in automated test suite (verifies all 13 CRUD and error cases):
```bash
npm test
```

Expected Output:
```
====================================================
 Lab Assignment 2 - Student Management API Test Suite
====================================================

[PASS] GET /students -> Returns 200 OK with initial student list
[PASS] GET /students/2 -> Returns 200 OK with Priya's record
[PASS] GET /students/999 -> Returns 404 Not Found
[PASS] GET /students/invalid-id -> Returns 400 Bad Request
[PASS] POST /students -> Returns 201 Created and adds new student
[PASS] POST /students (missing course) -> Returns 400 Bad Request
[PASS] POST /students (empty strings) -> Returns 400 Bad Request
[PASS] PUT /students/4 -> Returns 200 OK with updated record
[PASS] PUT /students/999 -> Returns 404 Not Found
[PASS] PUT /students/4 (empty body) -> Returns 400 Bad Request
[PASS] DELETE /students/4 -> Returns 200 OK and removes student
[PASS] DELETE /students/999 -> Returns 404 Not Found
[PASS] GET /unknown-endpoint -> Returns 404 Route Not Found

----------------------------------------------------
 Summary: 13 Passed, 0 Failed out of 13 Tests
====================================================
```

---

## 📡 REST API Reference

### Initial Seed Data (`data/students.js`):
| ID | Name  | Course |
|:--:|:-----:|:------:|
| 1  | Rahul | BCA    |
| 2  | Priya | BTech  |
| 3  | Amit  | BCA    |

---

### 1. Get All Students
- **Method:** `GET`
- **URL:** `http://localhost:3000/students`
- **Status Code:** `200 OK`
- **Response:**
  ```json
  [
    { "id": 1, "name": "Rahul", "course": "BCA" },
    { "id": 2, "name": "Priya", "course": "BTech" },
    { "id": 3, "name": "Amit", "course": "BCA" }
  ]
  ```

---

### 2. Get Student by ID
- **Method:** `GET`
- **URL:** `http://localhost:3000/students/:id`
- **Success (`200 OK`):**
  - Example: `GET http://localhost:3000/students/1`
  ```json
  {
    "id": 1,
    "name": "Rahul",
    "course": "BCA"
  }
  ```
- **Error Cases:**
  - `400 Bad Request` (Invalid ID):
    ```json
    { "message": "Invalid student ID. ID must be a number." }
    ```
  - `404 Not Found` (ID does not exist):
    ```json
    { "message": "Student not found" }
    ```

---

### 3. Create a New Student
- **Method:** `POST`
- **URL:** `http://localhost:3000/students`
- **Headers:** `Content-Type: application/json`
- **Body:**
  ```json
  {
    "name": "Sneha",
    "course": "MCA"
  }
  ```
- **Success (`201 Created`):**
  ```json
  {
    "message": "New Student Created",
    "student": {
      "id": 4,
      "name": "Sneha",
      "course": "MCA"
    }
  }
  ```
- **Error Case (`400 Bad Request`):**
  ```json
  { "message": "Invalid input. Both \"name\" and \"course\" are required." }
  ```

---

### 4. Update Student Details
- **Method:** `PUT`
- **URL:** `http://localhost:3000/students/:id`
- **Headers:** `Content-Type: application/json`
- **Body:**
  ```json
  {
    "course": "MTech"
  }
  ```
- **Success (`200 OK`):**
  ```json
  {
    "message": "Student updated successfully",
    "student": {
      "id": 2,
      "name": "Priya",
      "course": "MTech"
    }
  }
  ```
- **Error Cases:**
  - `400 Bad Request` (Missing fields to update or invalid ID):
    ```json
    { "message": "Invalid input. Please provide a valid \"name\" or \"course\" to update." }
    ```
  - `404 Not Found` (Student not found):
    ```json
    { "message": "Student not found" }
    ```

---

### 5. Delete a Student
- **Method:** `DELETE`
- **URL:** `http://localhost:3000/students/:id`
- **Success (`200 OK`):**
  - Example: `DELETE http://localhost:3000/students/3`
  ```json
  {
    "message": "Student deleted successfully",
    "student": {
      "id": 3,
      "name": "Amit",
      "course": "BCA"
    }
  }
  ```
- **Error Case (`404 Not Found`):**
  ```json
  { "message": "Student not found" }
  ```

---

## 📮 Testing with Postman

1. Open **Postman**.
2. Click the **Import** button in the top-left corner.
3. Select and import the file:
   `student-management-api/postman_collection.json`
4. Make sure your server is running (`npm start`).
5. Run any of the pre-configured requests from the collection to test GET, POST, PUT, DELETE, and error scenarios.

---

## 💻 Testing with PowerShell / cURL

You can also test the endpoints directly from your command line:

```powershell
# 1. Get all students
Invoke-RestMethod -Uri "http://localhost:3000/students" -Method GET

# 2. Get student by ID
Invoke-RestMethod -Uri "http://localhost:3000/students/1" -Method GET

# 3. Create a student
Invoke-RestMethod -Uri "http://localhost:3000/students" -Method POST -ContentType "application/json" -Body '{"name":"Aarav","course":"BCA"}'

# 4. Update a student
Invoke-RestMethod -Uri "http://localhost:3000/students/1" -Method PUT -ContentType "application/json" -Body '{"course":"MCA"}'

# 5. Delete a student
Invoke-RestMethod -Uri "http://localhost:3000/students/1" -Method DELETE
```

---

## 📤 Submission Guidelines (GitHub)

To submit your assignment via GitHub link as required:
```bash
git init
git add .
git commit -m "Complete Lab Assignment 2 - Student Management REST API"
git branch -M main
git remote add origin https://github.com/<your-username>/student-management-rest-api.git
git push -u origin main
```
