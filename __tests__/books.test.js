process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../app");
const db = require("../db");

// sample book data for testing
const testBook = {
    isbn: "0691161518",
    amazon_url: "http://a.co/eobPtX2",
    author: "Test Author",
    language: "english",
    pages: 264,
    publisher: "Princeton University Press",
    title: "Test Title",
    year: 2017
};

beforeEach(async function () {
    await db.query("DELETE FROM books"); // Clear the books table before each test
    await db.query(`
    INSERT INTO books (isbn, amazon_url, author, language, pages, publisher, title, year)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING isbn, amazon_url, author, language, pages, publisher, title, year`, [
        testBook.isbn,
        testBook.amazon_url,
        testBook.author,
        testBook.language,
        testBook.pages,
        testBook.publisher,
        testBook.title,
        testBook.year
    ]);
});

afterAll(async function () {
    await db.end(); // End the database connection after all tests
});

describe("GET /books", function () {
    test("Gets a list of 1 book", async function () {
        const response = await request(app).get(`/books`);
        const books = response.body.books;
        expect(response.statusCode).toBe(200);
        expect(books).toHaveLength(1);
        expect(books[0]).toEqual(testBook);
    });
});

describe("GET /books/:isbn", function () {
    test("Gets a single book", async function () {
        const response = await request(app).get(`/books/${testBook.isbn}`);
        const book = response.body.book;
        expect(response.statusCode).toBe(200);
        expect(book).toEqual(testBook);
    });

    test("Responds with 404 if can't find book", async function () {
        const response = await request(app).get(`/books/999`);
        expect(response.statusCode).toBe(404);
    });
});

describe("POST /books", function () {
    test("Creates a new book with valid data", async function () {
        const newBook = {
            isbn: "9999999999",
            amazon_url: "http://test.com",
            author: "New Author",
            language: "spanish",
            pages: 100,
            publisher: "New Publisher",
            title: "New Title",
            year: 2024
        };
        const response = await request(app)
            .post(`/books`)
            .send(newBook);
        expect(response.statusCode).toBe(201);
        expect(response.body.book).toEqual(newBook);
    });

    test("Prevents creating a book with invalid data", async function () {
        const invalidBook = {
            isbn: "invalid-isbn",
            amazon_url: "not-a-url",
            author: "",
            language: "",
            pages: -10,
            publisher: "",
            title: "",
            year: 1
        };
        const response = await request(app)
            .post(`/books`)
            .send(invalidBook);
        expect(response.statusCode).toBe(400);
    });
});

describe("PUT /books/:isbn", function () {
    test("Updates a single book with valid data", async function () {
        const updateData = {
            author: "Updated Author",
            pages: 300,
            year: 2020
        };
        const response = await request(app)
            .put(`/books/${testBook.isbn}`)
            .send(updateData);
        expect(response.statusCode).toBe(200);
        expect(response.body.book.author).toBe("Updated Author");
        expect(response.body.book.pages).toBe(300);
        expect(response.body.book.year).toBe(2020);
    });

    test("Prevents updating a book with invalid data", async function () {
        const invalidUpdate = {
            pages: "not-a-number",
            year: -10
        };
        const response = await request(app)
            .put(`/books/${testBook.isbn}`)
            .send(invalidUpdate);
        expect(response.statusCode).toBe(400);
    });

    test("Responds with 404 if can't find book", async function () {
        const response = await request(app)
            .put(`/books/999`)
            .send({ title: "Non-existent Book" });
        expect(response.statusCode).toBe(404);
    });
});

describe("DELETE /books/:isbn", function () {
    test("Deletes a single book", async function () {
        const response = await request(app)
            .delete(`/books/${testBook.isbn}`);
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({ message: "Book deleted" });
    });

    test("Responds with 404 if can't find book", async function () {
        const response = await request(app).delete(`/books/999`);
        expect(response.statusCode).toBe(404);
    });
});
