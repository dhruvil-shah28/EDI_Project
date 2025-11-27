import db from './database.js';

db.serialize(() => {
    db.run("DELETE FROM events", (err) => {
        if (err) console.error("Error clearing events:", err);
        else console.log("Events cleared.");
    });
    db.run("DELETE FROM internships", (err) => {
        if (err) console.error("Error clearing internships:", err);
        else console.log("Internships cleared.");
    });
    db.run("DELETE FROM registrations", (err) => {
        if (err) console.error("Error clearing registrations:", err);
        else console.log("Registrations cleared.");
    });
    db.run("DELETE FROM applications", (err) => {
        if (err) console.error("Error clearing applications:", err);
        else console.log("Applications cleared.");
    });
});
