import db from './database.js';

console.log("Starting database cleanup...");

db.serialize(() => {
    // 1. Delete Registrations for Hackathons and Competitions
    // We need to find event IDs for Hackathons and Competitions first, or just delete where event_id matches
    db.run(`DELETE FROM registrations WHERE event_id IN (SELECT id FROM events WHERE category IN ('Hackathon', 'Competition'))`, function (err) {
        if (err) {
            console.error("Error deleting registrations:", err.message);
        } else {
            console.log(`Deleted ${this.changes} registrations for Hackathons/Competitions.`);
        }
    });

    // 2. Delete Events (Hackathons and Competitions)
    db.run(`DELETE FROM events WHERE category IN ('Hackathon', 'Competition')`, function (err) {
        if (err) {
            console.error("Error deleting events:", err.message);
        } else {
            console.log(`Deleted ${this.changes} Hackathons and Competitions.`);
        }
    });

    // 3. Delete Applications (for Internships)
    db.run(`DELETE FROM applications`, function (err) {
        if (err) {
            console.error("Error deleting applications:", err.message);
        } else {
            console.log(`Deleted ${this.changes} internship applications.`);
        }
    });

    // 4. Delete Internships
    db.run(`DELETE FROM internships`, function (err) {
        if (err) {
            console.error("Error deleting internships:", err.message);
        } else {
            console.log(`Deleted ${this.changes} internships.`);
        }
    });
});

// Close after a short delay to ensure async ops finish
setTimeout(() => {
    console.log("Cleanup complete.");
    process.exit(0);
}, 2000);
