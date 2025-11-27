import db from './database.js';

db.serialize(() => {
    db.run(`DELETE FROM user_badges`, (err) => {
        if (err) {
            console.error("Error clearing badges:", err);
        } else {
            console.log("All badges cleared.");
        }
    });
});
