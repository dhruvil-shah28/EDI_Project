import db from './database.js';

console.log("Verifying database cleanup...");

db.serialize(() => {
    db.get(`SELECT COUNT(*) as count FROM events WHERE category IN ('Hackathon', 'Competition')`, (err, row) => {
        if (err) console.error(err);
        else console.log(`Remaining Hackathons/Competitions: ${row.count}`);
    });

    db.get(`SELECT COUNT(*) as count FROM internships`, (err, row) => {
        if (err) console.error(err);
        else console.log(`Remaining Internships: ${row.count}`);
    });

    db.get(`SELECT COUNT(*) as count FROM applications`, (err, row) => {
        if (err) console.error(err);
        else console.log(`Remaining Applications: ${row.count}`);
    });

    db.get(`SELECT COUNT(*) as count FROM registrations WHERE event_id IN (SELECT id FROM events WHERE category IN ('Hackathon', 'Competition'))`, (err, row) => {
        if (err) console.error(err);
        else console.log(`Remaining Registrations for Hackathons/Competitions: ${row.count}`);
    });
});

setTimeout(() => {
    process.exit(0);
}, 2000);
