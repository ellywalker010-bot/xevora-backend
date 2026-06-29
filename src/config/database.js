const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

// Create connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Promisify for async/await
const db = pool.promise();

// Test connection
const testConnection = async () => {
    try {
        const [rows] = await db.query('SELECT 1');
        console.log('✅ MySQL Connected Successfully');
        return true;
    } catch (error) {
        console.error('❌ MySQL Connection Failed:', error.message);
        return false;
    }
};

module.exports = { db, testConnection };