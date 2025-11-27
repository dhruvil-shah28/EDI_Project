import db from './database.js';

const testTitles = [
    'Junior Node.js Developer',
    'Python Data Analyst Intern',
    'Frontend Developer (React)',
    'JavaScript Hackathon 2024',
    'Python Workshop'
];

testTitles.forEach(title => {
    db.run(`DELETE FROM internships WHERE title = ?`, [title], (err) => {
        if (!err) console.log(`Deleted internship: ${title}`);
    });
    db.run(`DELETE FROM events WHERE title = ?`, [title], (err) => {
        if (!err) console.log(`Deleted event: ${title}`);
    });
});
