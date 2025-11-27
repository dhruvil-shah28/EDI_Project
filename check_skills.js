import db from './database.js';

const username = 'newstudent';
const skills = JSON.stringify(['JavaScript', 'Node.js', 'Python', 'Data Analysis']);

db.get(`SELECT id, skills FROM users WHERE username = ?`, [username], (err, row) => {
    if (err) {
        console.error(err);
    } else {
        console.log("Current User:", row);
        if (!row.skills) {
            console.log("Adding skills to user...");
            db.run(`UPDATE users SET skills = ? WHERE id = ?`, [skills, row.id], (err) => {
                if (err) console.error(err);
                else console.log("Skills updated.");
            });
        }
    }
});
