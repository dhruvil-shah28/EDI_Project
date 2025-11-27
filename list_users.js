import db from './database.js';

db.all(`SELECT id, username, role, name FROM users`, (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log(rows);
    }
});
