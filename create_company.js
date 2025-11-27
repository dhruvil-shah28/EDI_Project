import db from './database.js';

db.run(`INSERT INTO users (name, username, password, role) VALUES ('Test Company', 'testcomp', 'password', 'company')`, function (err) {
    if (err) {
        console.error(err.message);
    } else {
        console.log(`Created company with ID: ${this.lastID}`);
    }
});
