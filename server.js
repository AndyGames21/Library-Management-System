// Import all modules
const mysql = require('mysql2');
const express = require('express');
const pool = require('./db');
const port = 2022 ;

// Initialize Express app
const app = express();
app.use(express.json());

// Landing Point
app.get('/', (req, res) => {
  res.send('Welcome to the Library API');
});

// Define Routes
  // Create Routes
    // Add a New Book
      app.post('/books', (req, res) => {
        const { title, author, genre } = req.body;
        pool.query('INSERT INTO books (title, author, genre) VALUES (?, ?, ?)', [title, author, genre], (err, results) => {
          if (err) {
            console.error('Error creating book:', err);
            return res.status(500).json({ error: `Internal Server Error : ${err.message}` });
          }
          res.status(201).json({ id: results.insertId, title, author, genre });
        });
      });
    // Add a New User
    app.post('/users', (req, res) => {
      const { name, email, phoneNumber } = req.body;
      pool.query('INSERT INTO borrowers (name, email, phoneNumber) VALUES (?, ?, ?)', [name, email, phoneNumber], (err, results) => {
        if (err) {
          console.error('Error creating user:', err);
          return res.status(500).json({ error: `Internal Server Error : ${err.message}` });
        }
        res.status(201).json({ id: results.insertId, name, email, phoneNumber });
      });
    });
    // Borrow a Book
    app.post('/borrow', (req, res) => {
      const { borrower_id, book_id } = req.body;

      if (!borrower_id || !book_id) {
        return res.status(400).json({ error: 'borrower_id and book_id are required' });
      }

      //  Check if book exists
      pool.query('SELECT * FROM books WHERE book_id = ?', [book_id], (err, books) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!books.length) return res.status(404).json({ error: 'Book not found' });

        // Check if borrower exists
        pool.query('SELECT * FROM borrowers WHERE id = ?', [borrower_id], (err, users) => {
          if (err) return res.status(500).json({ error: err.message });
          if (!users.length) return res.status(404).json({ error: 'Borrower not found' });

          // Insert into borrowed_books
          const sql = 'INSERT INTO borrowed_books (borrower_id, book_id, borrow_date) VALUES (?, ?, CURDATE())';
          pool.query(sql, [borrower_id, book_id], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Book borrowed successfully', borrow_id: result.insertId });
          });
        });
      });
    });


  // Read Routes
    // Get All Books
    app.get('/books', (req, res) => {
      pool.query('SELECT * FROM books', (err, results) => {
        if (err) {
          console.error('Error retrieving books:', err);
          return res.status(500).json({ error: 'Internal Server Error' });
        }
        res.json(results);
      });
    });

    // Get All Users
    app.get('/users', (req, res) => {
      pool.query('SELECT * FROM borrowers', (err, results) => {
        if (err) {
          console.error('Error retrieving users:', err);
          return res.status(500).json({ error: 'Internal Server Error' });
        }
        res.json(results);
      });
    });

    // Get A Particular Book
    app.get('/books/:id', (req, res) => {
      const bookId = req.params.id;
      pool.query('SELECT * FROM books WHERE book_id = ?', [bookId], (err, results) => {
        if (err) {
          console.error('Error retrieving book:', err);
          return res.status(500).json({ error: 'Internal Server Error' });
        }
        if (results.length === 0) {
          return res.status(404).json({ error: 'Book not found' });
        }
        res.json(results[0]);
      });
    });

    // Get A Particular User
    app.get('/users/:id', (req, res) => {
      const userId = req.params.id;
      pool.query('SELECT * FROM borrowers WHERE id = ?', [userId], (err, results) => {
        if (err) {
          console.error('Error retrieving user:', err);
          return res.status(500).json({ error: 'Internal Server Error' });
        }
        if (results.length === 0) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.json(results[0]);
      });
    });

    // Get all borrowed books with borrower details
    app.get('/borrowed-books', (req, res) => {
      const sql = `
        SELECT 
          borrowed_books.id AS borrow_id,
          books.book_id,
          books.title,
          books.author,
          books.genre,
          borrowers.id AS borrower_id,
          borrowers.name AS borrower_name,
          borrowers.email AS borrower_email,
          borrowers.phoneNumber AS borrower_phone,
          borrowed_books.borrow_date,
          borrowed_books.return_date
        FROM borrowed_books
        JOIN books ON borrowed_books.book_id = books.book_id
        JOIN borrowers ON borrowed_books.borrower_id = borrowers.id
      `;

      pool.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
      });
    });
    // Get all the borrowed books of a particular user
    app.get('/borrowed-books/:id', (req, res) => {
      const userId = req.params.id;
      const sql = `
        SELECT 
          borrowed_books.id AS borrow_id,
          books.book_id,
          books.title,
          books.author,
          books.genre,
          borrowers.id AS borrower_id,
          borrowers.name AS borrower_name,
          borrowers.email AS borrower_email,
          borrowers.phoneNumber AS borrower_phone,
          borrowed_books.borrow_date,
          borrowed_books.return_date
        FROM borrowed_books
        JOIN books ON borrowed_books.book_id = books.book_id
        JOIN borrowers ON borrowed_books.borrower_id = borrowers.id
        WHERE borrowers.id = ?
      `;

      pool.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
      });
    });
    // Get book availability
    app.get('/books/:id/availability', (req, res) => {
      const bookId = req.params.id;
      pool.query('SELECT available FROM books WHERE book_id = ?', [bookId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ error: 'Book not found' });
        res.json({ available: results[0].available });
      });
    });
  // Update Routes
    // Update a book (Partially)
      app.patch('/books/:id', (req, res) => {
        const bookId = req.params.id;
        const updatedData = req.body;

        pool.query('UPDATE books SET ? WHERE book_id = ?', [updatedData, bookId], (err, results) => {
          if (err) {
            console.error('Error updating book:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
          }
          res.json({ message: 'Book updated successfully' });
        });
      });
      // Update a user (partially)
      app.patch('/users/:id', (req, res) => {
        const userId = req.params.id;
        const updatedData = req.body;

        pool.query('UPDATE borrowers SET ? WHERE id = ?', [updatedData, userId], (err, results) => {
          if (err) {
            console.error('Error updating user:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
          }
          res.json({ message: 'User updated successfully' });
        });
      });
      // Set book availability
      app.patch('/books/:id/availability', (req, res) => {
        const bookId = req.params.id;
        const { available } = req.body;

        pool.query('UPDATE books SET available = ? WHERE book_id = ?', [available, bookId], (err, results) => {
          if (err) {
            console.error('Error updating book availability:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
          }
          res.json({ message: 'Book availability updated successfully' });
        });
      });
      // Return a book
      app.patch('/books/:id/return', (req, res) => {
        const bookId = req.params.id;

        pool.query('UPDATE borrowed_books SET return_date = NOW() WHERE book_id = ? AND return_date IS NULL', [bookId], (err, results) => {
          if (err) {
            console.error('Error returning book:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
          }
          res.json({ message: 'Book returned successfully' });
        });
      });
  // Delete routes
    // Delete a book
    app.delete('/books/:id', (req, res) => {
      const bookId = req.params.id;

      pool.query('DELETE FROM books WHERE book_id = ?', [bookId], (err, results) => {
        if (err) {
          console.error('Error deleting book:', err);
          return res.status(500).json({ error: 'Internal Server Error' });
        }
        res.json({ message: 'Book deleted successfully' });
      });
    });

    // Delete a user
    app.delete('/users/:id', (req, res) => {
      const userId = req.params.id;

      pool.query('DELETE FROM borrowers WHERE id = ?', [userId], (err, results) => {
        if (err) {
          console.error('Error deleting user:', err);
          return res.status(500).json({ error: 'Internal Server Error' });
        }
        res.json({ message: 'User deleted successfully' });
      });
    });

  // Start the server
  app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
