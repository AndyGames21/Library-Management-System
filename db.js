const mysql = require('mysql2');
const credentials = require('./credentials');
const pool = mysql.createPool({
    host: credentials.db.host,
    user: credentials.db.user,
    password: credentials.db.password,
    database: credentials.db.database
});
module.exports = pool;