const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the "public" directory
app.use(express.static('public'));

// In-memory storage for books (in a real app, you would use a database)
let books = [];
let nextId = 1;

// Routes

// GET /api/books - Retrieve all books
app.get('/api/books', (req, res) => {
  res.json(books);
});

// GET /api/books/:id - Retrieve a specific book by ID
app.get('/api/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(book => book.id === id);
  
  if (!book) {
    return res.status(404).json({ error: 'Book not found' });
  }
  
  res.json(book);
});

// POST /api/books - Create a new book
app.post('/api/books', (req, res) => {
  const { title, author, status } = req.body;
  
  // Validation
  if (!title || !author || !status) {
    return res.status(400).json({ error: 'Title, author, and status are required' });
  }
  
  const book = {
    id: nextId++,
    title,
    author,
    status // e.g., 'to-read', 'reading', 'completed'
  };
  
  books.push(book);
  res.status(201).json(book);
});

// PUT /api/books/:id - Update a book
app.put('/api/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const bookIndex = books.findIndex(book => book.id === id);
  
  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }
  
  const { title, author, status } = req.body;
  
  // Validation
  if (!title || !author || !status) {
    return res.status(400).json({ error: 'Title, author, and status are required' });
  }
  
  books[bookIndex] = {
    id,
    title,
    author,
    status
  };
  
  res.json(books[bookIndex]);
});

// DELETE /api/books/:id - Delete a book
app.delete('/api/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const bookIndex = books.findIndex(book => book.id === id);
  
  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }
  
  books.splice(bookIndex, 1);
  res.status(204).send();
});

// Serve the frontend application
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});