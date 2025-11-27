import db from './database.js';
import bcrypt from 'bcryptjs';

const password = bcrypt.hashSync('password123', 8);

db.run(`INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)`,
    ['newstudent', password, 'student', 'New Student'],
    function (err) {
        if (err) {
            console.error("Error creating user:", err);
        } else {
            console.log("User 'newstudent' created with password 'password123'");
        }
    });
