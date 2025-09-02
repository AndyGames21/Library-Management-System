# 📚 Library API

A RESTful API built with **Express.js** and **MySQL** to manage a library system.  
Supports books, users (borrowers), and borrowing/returning operations.

---

## 🚀 Features
- 📚 Manage books (CRUD)
- 👤 Manage borrowers (CRUD)
- 🔄 Borrow and return books
- 📊 Track availability and borrowed books

---

## 🛠️ Tech Stack
- **Node.js** with **Express** for API server  
- **MySQL** with `mysql2` for database  
---

## ⚙️ Installation

### 1️⃣ Clone the repository
```bash
git clone [https://github.com/AndyGames21/Library-Management-System.git]
cd Library-Management-System
```
### 2️⃣ Install dependencies
```bash
npm install mysql2 express
```
### 3️⃣ Configure db.js file to your MySQL server credentials
```bash
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'your_password',
  database: 'libraryManagementDB'
});

module.exports = pool;
```
### 4️⃣ Run the server
```bash
node server.js
```
The server will run on
```bash
http://localhost:2022
```
---
## 🔗 API Endpoints
| Method | Endpoint | Description |
|----------|----------|----------|
| GET     | /        | Welcome Message  |
| POST    | /books   | Add A New Book   |
| POST    | /users   | Add A New User   |
| POST    | /borrow  | Borrow A Book    |
| GET     | /books   | Get All Books    |
| GET     | /users   | Get All Users    |
| GET     | /books/id| Get A Book       |
| GET     | /users/id| Get A User       |
| GET     | /borrowed-books| Get All Borrowed Books And Borrowers Details|
| GET     | /borrowed-books/id| Get A Borrowed Book With The Borrowers Details
| GET     | /books/id/availability| Check A Book's Availability|
| PATCH   | /books/id| Update A Book's Details|
| PATCH   | /users/id| Update A User's Details|
| PATCH   | /books/id/availability| Update A Book's Availability|
| PATCH   | /books/id/return| Return A Book|
| DELETE  | /books/id | Delete A Book|
| DELETE  | /users/id | Delete A User|
---
## 🗄️Database Schemas
### Books Table
```bash
CREATE TABLE books (
  book_id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255),
  author VARCHAR(255),
  genre VARCHAR(100),
  available BOOLEAN DEFAULT TRUE
);
```
### Borrowers Table
```bash
CREATE TABLE borrowers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255),
  email VARCHAR(255),
  phoneNumber VARCHAR(20)
);
```

### Borrowed Books Table
```bash
create table borrowed_books (
	id int primary key auto_increment,
    borrower_id int,
    book_id int,
    borrow_date date,
    return_date date,
    
    constraint fk_borrower_id_fk
    foreign key (borrower_id)
    references borrowers(id)
    on update cascade
    on delete cascade,
    
    constraint fk_book_id_fk
    foreign key (book_id)
    references books(book_id)
    on update cascade
    on delete cascade
);
```
#### You can test out the API endpoints using bruno or postman. But i would recommend bruno since i have included some bruno files in the repository





