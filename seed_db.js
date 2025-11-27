import db from './database.js';

console.log("Seeding database...");

db.serialize(() => {
    // 1. Create Users (College and Company)
    db.run(`INSERT INTO users (name, username, password, role) VALUES 
        ('Tech University', 'techuniv', 'password', 'college'),
        ('Innovate Corp', 'innovate', 'password', 'company')
    `, function (err) {
        if (err) {
            console.log("Users might already exist, skipping...");
        } else {
            console.log("Users created.");

            // Fetch IDs
            db.get("SELECT id FROM users WHERE username = 'techuniv'", (err, college) => {
                if (college) {
                    // 2. Create Events
                    const stmt = db.prepare("INSERT INTO events (title, description, date, category, college_id) VALUES (?, ?, ?, ?, ?)");
                    stmt.run("Annual Tech Symposium", "A gathering of tech enthusiasts.", "2023-12-15", "Event", college.id);
                    stmt.run("CodeWars Hackathon", "24-hour coding battle.", "2023-11-30", "Hackathon", college.id);
                    stmt.run("Robotics Competition", "Build and battle robots.", "2024-01-20", "Competition", college.id);
                    stmt.finalize();
                    console.log("Events created.");
                }
            });

            db.get("SELECT id FROM users WHERE username = 'innovate'", (err, company) => {
                if (company) {
                    // 3. Create Internships
                    const stmt = db.prepare("INSERT INTO internships (title, description, company_id) VALUES (?, ?, ?)");
                    stmt.run("Frontend Developer Intern", "Work on our main product UI.", company.id);
                    stmt.run("Data Science Intern", "Analyze user data.", company.id);
                    stmt.finalize();
                    console.log("Internships created.");
                }
            });
        }
    });
});

// Close after a short delay to ensure async ops finish
setTimeout(() => {
    // We don't close the DB here because it's shared, but since this is a script, 
    // the process will exit. However, db.close() might be good practice if we owned it.
    // But since we imported it, let's just let the process exit.
    console.log("Database seeded.");
    process.exit(0);
}, 2000);
