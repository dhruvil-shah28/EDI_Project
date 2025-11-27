import db from './database.js';

db.all("SELECT id, username, role FROM users", (err, rows) => {
    if (err) console.error(err);
    else rows.forEach(row => console.log(JSON.stringify(row)));
});
