import db from './database.js';

// Create a company user if not exists
const companyId = 1; // Assuming ID 1 exists or will be used

// Insert relevant internships matching 'JavaScript', 'Node.js', 'Python'
const internships = [
    { title: 'Junior Node.js Developer', description: 'Looking for a Node.js developer with SQL skills.', company_id: companyId },
    { title: 'Python Data Analyst Intern', description: 'Data analysis using Python and Pandas.', company_id: companyId },
    { title: 'Frontend Developer (React)', description: 'JavaScript and React expertise required.', company_id: companyId }
];

internships.forEach(i => {
    db.run(`INSERT INTO internships (title, description, company_id) VALUES (?, ?, ?)`,
        [i.title, i.description, i.company_id],
        (err) => {
            if (err) console.error("Error inserting internship:", err);
            else console.log(`Inserted internship: ${i.title}`);
        });
});

// Insert relevant events
const collegeId = 2; // Assuming ID 2 exists or will be used
const events = [
    { title: 'JavaScript Hackathon 2024', description: 'Build amazing apps with JS.', date: '2024-12-01', category: 'Hackathon', college_id: collegeId },
    { title: 'Python Workshop', description: 'Learn Python from scratch.', date: '2024-11-30', category: 'Workshop', college_id: collegeId }
];

events.forEach(e => {
    db.run(`INSERT INTO events (title, description, date, category, college_id) VALUES (?, ?, ?, ?, ?)`,
        [e.title, e.description, e.date, e.category, e.college_id],
        (err) => {
            if (err) console.error("Error inserting event:", err);
            else console.log(`Inserted event: ${e.title}`);
        });
});
