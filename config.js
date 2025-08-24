/** Common config for bookstore. */

// Get the password and user from environment variables
const PG_PASSWORD = process.env.PG_PASSWORD;
const PG_USER = process.env.PG_USER;

// Fallback to a default connection string if env vars are not set
// (This is useful for other developers who might have a different setup)
let DB_URI = `postgresql://${PG_USER}:${PG_PASSWORD}@localhost/`;

// Adjust the DB URI based on the environment
if (process.env.NODE_ENV === "test") {
  DB_URI = `${DB_URI}books-test`;
} else {
  DB_URI = process.env.DATABASE_URL || `${DB_URI}books`;
}

// Export the database URI
module.exports = { DB_URI };
