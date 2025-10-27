// API base URL
const API_BASE = '/api/books';

// DOM Elements
const bookForm = document.getElementById('bookForm');
const booksList = document.getElementById('booksList');

// Event Listeners
bookForm.addEventListener('submit', handleAddBook);

// Load books when page loads
document.addEventListener('DOMContentLoaded', loadBooks);

// Load all books from the server
async function loadBooks() {
    try {
        const response = await fetch(API_BASE);
        const books = await response.json();
        renderBooks(books);
    } catch (error) {
        console.error('Error loading books:', error);
        booksList.innerHTML = '<p>Error loading books. Please try again.</p>';
    }
}

// Handle adding a new book
async function handleAddBook(event) {
    event.preventDefault();
    
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const status = document.getElementById('status').value;
    
    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, author, status })
        });
        
        if (response.ok) {
            // Clear form
            bookForm.reset();
            
            // Reload books
            loadBooks();
        } else {
            const error = await response.json();
            alert('Error adding book: ' + error.error);
        }
    } catch (error) {
        console.error('Error adding book:', error);
        alert('Error adding book. Please try again.');
    }
}

// Render books to the DOM
function renderBooks(books) {
    if (books.length === 0) {
        booksList.innerHTML = '<p>No books in your collection yet. Add your first book!</p>';
        return;
    }
    
    booksList.innerHTML = books.map(book => `
        <div class="book-card" data-id="${book.id}">
            <div class="book-info">
                <div class="book-title">${escapeHtml(book.title)}</div>
                <div class="book-author">by ${escapeHtml(book.author)}</div>
                <div class="book-status status-${book.status}">${getStatusText(book.status)}</div>
            </div>
            <div class="book-actions">
                <button class="edit-btn" onclick="editBook(${book.id})">Edit</button>
                <button class="delete-btn" onclick="deleteBook(${book.id})">Delete</button>
            </div>
            <div class="edit-form" id="editForm-${book.id}" style="display: none;"></div>
        </div>
    `).join('');
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Get status text for display
function getStatusText(status) {
    switch (status) {
        case 'to-read': return 'To Read';
        case 'reading': return 'Reading';
        case 'completed': return 'Completed';
        default: return status;
    }
}

// Delete a book
async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            // Reload books
            loadBooks();
        } else {
            alert('Error deleting book. Please try again.');
        }
    } catch (error) {
        console.error('Error deleting book:', error);
        alert('Error deleting book. Please try again.');
    }
}

// Edit a book
async function editBook(id) {
    try {
        const response = await fetch(`${API_BASE}/${id}`);
        const book = await response.json();
        
        const editForm = document.getElementById(`editForm-${id}`);
        editForm.style.display = 'block';
        editForm.innerHTML = `
            <div class="form-group">
                <label for="editTitle-${id}">Title:</label>
                <input type="text" id="editTitle-${id}" value="${escapeHtml(book.title)}" required>
            </div>
            
            <div class="form-group">
                <label for="editAuthor-${id}">Author:</label>
                <input type="text" id="editAuthor-${id}" value="${escapeHtml(book.author)}" required>
            </div>
            
            <div class="form-group">
                <label for="editStatus-${id}">Status:</label>
                <select id="editStatus-${id}" required>
                    <option value="to-read" ${book.status === 'to-read' ? 'selected' : ''}>To Read</option>
                    <option value="reading" ${book.status === 'reading' ? 'selected' : ''}>Reading</option>
                    <option value="completed" ${book.status === 'completed' ? 'selected' : ''}>Completed</option>
                </select>
            </div>
            
            <button onclick="saveEdit(${id})">Save</button>
            <button onclick="cancelEdit(${id})">Cancel</button>
        `;
    } catch (error) {
        console.error('Error loading book for edit:', error);
        alert('Error loading book for edit. Please try again.');
    }
}

// Save edited book
async function saveEdit(id) {
    const title = document.getElementById(`editTitle-${id}`).value;
    const author = document.getElementById(`editAuthor-${id}`).value;
    const status = document.getElementById(`editStatus-${id}`).value;
    
    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, author, status })
        });
        
        if (response.ok) {
            // Hide edit form
            const editForm = document.getElementById(`editForm-${id}`);
            editForm.style.display = 'none';
            
            // Reload books
            loadBooks();
        } else {
            const error = await response.json();
            alert('Error updating book: ' + error.error);
        }
    } catch (error) {
        console.error('Error updating book:', error);
        alert('Error updating book. Please try again.');
    }
}

// Cancel edit
function cancelEdit(id) {
    const editForm = document.getElementById(`editForm-${id}`);
    editForm.style.display = 'none';
}