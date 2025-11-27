import db from './database.js';

const studentId = 11; // Assuming 'newstudent' has ID 11 based on previous output
const eventId = 1; // Assuming an event exists

// Clear badges for this user first
db.run(`DELETE FROM user_badges WHERE user_id = ?`, [studentId], (err) => {
    if (err) console.error(err);
    else console.log("Badges cleared for user.");

    // Simulate registration
    const badgeName = "Event Explorer";
    const badgeIcon = "🎫";
    const date = new Date().toISOString().split('T')[0];

    db.get(`SELECT id FROM user_badges WHERE user_id = ? AND badge_name = ?`, [studentId, badgeName], (err, row) => {
        if (!row) {
            db.run(`INSERT INTO user_badges (user_id, badge_name, badge_icon, awarded_at) VALUES (?, ?, ?, ?)`,
                [studentId, badgeName, badgeIcon, date], function (err) {
                    if (err) console.error(err);
                    else console.log("Badge awarded successfully in DB.");
                });
        } else {
            console.log("User already has badge.");
        }
    });
});
