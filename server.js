import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import db from './database.js';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use((req, res, next) => {
    console.log(`[Request] ${req.method} ${req.url}`);
    next();
});
app.use(express.static(path.join(__dirname, 'public')));

// --- Authentication ---
app.post('/api/register', (req, res) => {
    const { username, password, role, name } = req.body;
    const hashedPassword = bcrypt.hashSync(password, 8);

    db.run(`INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)`,
        [username, hashedPassword, role, name],
        function (err) {
            if (err) return res.status(500).send("User registration failed.");
            res.status(200).send({ id: this.lastID, message: "User registered successfully!" });
        });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, user) => {
        if (err) return res.status(500).send('Error on the server.');
        if (!user) return res.status(404).send('No user found.');

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) return res.status(401).send({ auth: false, token: null });

        res.status(200).send({ auth: true, user: { id: user.id, username: user.username, role: user.role, name: user.name } });
    });
});

app.put('/api/users/:id', (req, res) => {
    const id = req.params.id;
    const { name, password } = req.body;

    let query = `UPDATE users SET name = ?`;
    let params = [name];

    if (password) {
        const hashedPassword = bcrypt.hashSync(password, 8);
        query += `, password = ?`;
        params.push(hashedPassword);
    }

    query += ` WHERE id = ?`;
    params.push(id);

    db.run(query, params, function (err) {
        if (err) return res.status(500).send("Error updating user.");
        res.status(200).send({ message: "Profile updated successfully!" });
    });
});

app.get('/api/users/:id', (req, res) => {
    const id = req.params.id;
    db.get(`SELECT * FROM users WHERE id = ?`, [id], (err, user) => {
        if (err) return res.status(500).send("Error fetching user.");
        if (!user) return res.status(404).send("User not found.");
        res.status(200).send(user);
    });
});

// --- Events (Colleges & Students) ---
app.post('/api/events', (req, res) => {
    const { title, description, date, category, college_id } = req.body;
    db.run(`INSERT INTO events (title, description, date, category, college_id) VALUES (?, ?, ?, ?, ?)`,
        [title, description, date, category, college_id],
        function (err) {
            if (err) return res.status(500).send("Error creating event.");
            res.status(200).send({ id: this.lastID, message: "Event created." });
        });
});

app.get('/api/events', (req, res) => {
    const { category } = req.query;
    let query = `SELECT events.*, users.name as college_name FROM events JOIN users ON events.college_id = users.id`;
    let params = [];

    if (category) {
        query += ` WHERE events.category = ?`;
        params.push(category);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).send("Error fetching events.");
        res.status(200).send(rows);
    });
});

app.post('/api/register-event', (req, res) => {
    const { student_id, event_id } = req.body;
    db.run(`INSERT INTO registrations (student_id, event_id) VALUES (?, ?)`, [student_id, event_id], function (err) {
        if (err) return res.status(500).send("Error registering for event.");

        // Award Badge: Event Explorer
        const badgeName = "Event Explorer";
        const badgeIcon = "🎫";
        const date = new Date().toISOString().split('T')[0];

        db.get(`SELECT id FROM user_badges WHERE user_id = ? AND badge_name = ?`, [student_id, badgeName], (err, row) => {
            if (!row) {
                db.run(`INSERT INTO user_badges (user_id, badge_name, badge_icon, awarded_at) VALUES (?, ?, ?, ?)`,
                    [student_id, badgeName, badgeIcon, date], function (err) {
                        if (err) console.error(err);
                        res.status(200).send({
                            message: "Registered successfully.",
                            badgeAwarded: true,
                            badge: { name: badgeName, icon: badgeIcon }
                        });
                    });
            } else {
                res.status(200).send({ message: "Registered successfully.", badgeAwarded: false });
            }
        });
    });
});

app.get('/api/my-registrations/:studentId', (req, res) => {
    const studentId = req.params.studentId;
    db.all(`SELECT events.*, users.name as college_name FROM registrations 
            JOIN events ON registrations.event_id = events.id 
            JOIN users ON events.college_id = users.id
            WHERE registrations.student_id = ?`, [studentId], (err, rows) => {
        if (err) return res.status(500).send("Error fetching registrations.");
        res.status(200).send(rows);
    });
});

app.get('/api/event-registrations/:collegeId', (req, res) => {
    const collegeId = req.params.collegeId;
    db.all(`SELECT registrations.*, users.name as student_name, events.title as event_title 
            FROM registrations 
            JOIN users ON registrations.student_id = users.id 
            JOIN events ON registrations.event_id = events.id
            WHERE events.college_id = ?`, [collegeId], (err, rows) => {
        if (err) return res.status(500).send("Error fetching registrations.");
        res.status(200).send(rows);
    });
});

app.delete('/api/events/:id', (req, res) => {
    const id = req.params.id;
    db.serialize(() => {
        db.run(`DELETE FROM registrations WHERE event_id = ?`, [id], (err) => {
            if (err) console.error("Error deleting registrations:", err);
        });
        db.run(`DELETE FROM events WHERE id = ?`, [id], function (err) {
            if (err) return res.status(500).send("Error deleting event.");
            res.status(200).send({ message: "Event deleted successfully." });
        });
    });
});

// --- Internships (Companies & Students) ---
app.post('/api/internships', (req, res) => {
    const { title, description, company_id } = req.body;
    db.run(`INSERT INTO internships (title, description, company_id) VALUES (?, ?, ?)`,
        [title, description, company_id],
        function (err) {
            if (err) {
                console.error("Insert Error:", err.message);
                return res.status(500).send("Error creating internship.");
            }
            res.status(200).send({ id: this.lastID, message: "Internship created." });
        });
});

app.get('/api/internships', (req, res) => {
    db.all(`SELECT internships.*, users.name as company_name FROM internships JOIN users ON internships.company_id = users.id`, (err, rows) => {
        if (err) return res.status(500).send("Error fetching internships.");
        res.status(200).send(rows);
    });
});

app.post('/api/apply-internship', (req, res) => {
    const { student_id, internship_id } = req.body;
    db.run(`INSERT INTO applications (student_id, internship_id) VALUES (?, ?)`, [student_id, internship_id], function (err) {
        if (err) return res.status(500).send("Error applying for internship.");

        // Award Badge: Career Starter
        const badgeName = "Career Starter";
        const badgeIcon = "🚀";
        const date = new Date().toISOString().split('T')[0];

        db.get(`SELECT id FROM user_badges WHERE user_id = ? AND badge_name = ?`, [student_id, badgeName], (err, row) => {
            if (!row) {
                db.run(`INSERT INTO user_badges (user_id, badge_name, badge_icon, awarded_at) VALUES (?, ?, ?, ?)`,
                    [student_id, badgeName, badgeIcon, date], function (err) {
                        if (err) console.error(err);
                        res.status(200).send({
                            message: "Applied successfully.",
                            badgeAwarded: true,
                            badge: { name: badgeName, icon: badgeIcon }
                        });
                    });
            } else {
                res.status(200).send({ message: "Applied successfully.", badgeAwarded: false });
            }
        });
    });
});

app.get('/api/my-applications/:studentId', (req, res) => {
    const studentId = req.params.studentId;
    db.all(`SELECT internships.*, users.name as company_name FROM applications 
            JOIN internships ON applications.internship_id = internships.id 
            JOIN users ON internships.company_id = users.id
            WHERE applications.student_id = ?`, [studentId], (err, rows) => {
        if (err) return res.status(500).send("Error fetching applications.");
        res.status(200).send(rows);
    });
});

app.get('/api/internship-applications/:companyId', (req, res) => {
    const companyId = req.params.companyId;
    db.all(`SELECT applications.*, users.name as student_name, internships.title as internship_title 
            FROM applications 
            JOIN users ON applications.student_id = users.id 
            JOIN internships ON applications.internship_id = internships.id
            WHERE internships.company_id = ?`, [companyId], (err, rows) => {
        if (err) return res.status(500).send("Error fetching applications.");
        res.status(200).send(rows);
    });
});

app.delete('/api/internships/:id', (req, res) => {
    const id = req.params.id;
    db.serialize(() => {
        db.run(`DELETE FROM applications WHERE internship_id = ?`, [id], (err) => {
            if (err) console.error("Error deleting applications:", err);
        });
        db.run(`DELETE FROM internships WHERE id = ?`, [id], function (err) {
            if (err) return res.status(500).send("Error deleting internship.");
            res.status(200).send({ message: "Internship deleted successfully." });
        });
    });
});

// --- Badges ---
app.get('/api/my-badges/:userId', (req, res) => {
    const userId = req.params.userId;
    db.all(`SELECT * FROM user_badges WHERE user_id = ?`, [userId], (err, rows) => {
        if (err) return res.status(500).send("Error fetching badges.");
        res.status(200).send(rows);
    });
});

// --- Profile & File Uploads ---

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public/uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf' || file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF, JPEG, and PNG files are allowed!'), false);
        }
    }
});

// Update Profile Endpoint
app.post('/api/profile/update', upload.fields([{ name: 'resume', maxCount: 1 }, { name: 'certificates', maxCount: 1 }, { name: 'profile_picture', maxCount: 1 }]), (req, res) => {
    const { id, name, password, about, skills, experience, education, achievements, social_links } = req.body;
    const resumePath = req.files['resume'] ? `/uploads/${req.files['resume'][0].filename}` : undefined;
    const certificatesPath = req.files['certificates'] ? `/uploads/${req.files['certificates'][0].filename}` : undefined;
    const profilePicturePath = req.files['profile_picture'] ? `/uploads/${req.files['profile_picture'][0].filename}` : undefined;

    let query = `UPDATE users SET name = ?, about = ?, skills = ?, experience = ?, education = ?, achievements = ?, social_links = ?`;
    let params = [name, about, skills, experience, education, achievements, social_links];

    if (password) {
        const hashedPassword = bcrypt.hashSync(password, 8);
        query += `, password = ?`;
        params.push(hashedPassword);
    }

    if (resumePath) {
        query += `, resume_path = ?`;
        params.push(resumePath);
    }

    if (certificatesPath) {
        query += `, certificates_path = ?`;
        params.push(certificatesPath);
    }

    if (profilePicturePath) {
        query += `, profile_picture_path = ?`;
        params.push(profilePicturePath);
    }

    query += ` WHERE id = ?`;
    params.push(id);

    db.run(query, params, function (err) {
        if (err) {
            console.error(err);
            return res.status(500).send("Error updating profile.");
        }
        res.status(200).send({ message: "Profile updated successfully!", resumePath, certificatesPath, profilePicturePath });
    });
});

// --- AI Profile Enhancer ---
app.post('/api/enhance-profile', (req, res) => {
    const { about, skills, experience, education } = req.body;
    let score = 0;
    const suggestions = [];

    // 1. Analyze About Section
    if (about && about.length > 50) {
        score += 20;
    } else {
        suggestions.push({
            field: 'about',
            message: "Your 'About' section is a bit short. Try adding 2-3 sentences about your career goals and what drives you."
        });
        if (about) score += 10;
    }

    // 2. Analyze Skills
    let skillList = [];
    if (skills) {
        try {
            skillList = JSON.parse(skills);
        } catch (e) {
            skillList = skills.split(',').map(s => s.trim());
        }
    }

    if (skillList.length >= 5) {
        score += 30;
    } else {
        score += (skillList.length * 5);
        suggestions.push({
            field: 'skills',
            message: `You only have ${skillList.length} skills listed. Adding more relevant skills (5+) significantly increases your visibility.`
        });
    }

    // Skill Gap Analysis (Simple Rule-Based)
    const normalizedSkills = skillList.map(s => s.toLowerCase());
    if (normalizedSkills.includes('react') && !normalizedSkills.includes('javascript')) {
        suggestions.push({ field: 'skills', message: "You listed 'React'. You should also add 'JavaScript' to your skills." });
    }
    if (normalizedSkills.includes('node.js') && !normalizedSkills.includes('javascript')) {
        suggestions.push({ field: 'skills', message: "You listed 'Node.js'. Don't forget to add 'JavaScript'!" });
    }
    if (normalizedSkills.includes('data science') && !normalizedSkills.includes('python')) {
        suggestions.push({ field: 'skills', message: "For 'Data Science', 'Python' is a must-have skill. Consider adding it." });
    }
    if (normalizedSkills.includes('machine learning') && !normalizedSkills.includes('python')) {
        suggestions.push({ field: 'skills', message: "Listing 'Python' is highly recommended with 'Machine Learning'." });
    }

    // 3. Analyze Experience
    if (experience && experience.length > 20) {
        score += 30;
    } else {
        suggestions.push({
            field: 'experience',
            message: "Your 'Experience' section looks empty. Even class projects or volunteer work count! Add them to boost your profile."
        });
    }

    // 4. Analyze Education
    if (education && education.length > 10) {
        score += 20;
    } else {
        suggestions.push({
            field: 'education',
            message: "Don't forget to add your university or college details in the 'Education' section."
        });
    }

    res.status(200).send({ score, suggestions });
});

// --- AI Recommendations ---
app.get('/api/recommendations/:studentId', (req, res) => {
    const studentId = req.params.studentId;

    // 1. Get Student Skills
    db.get(`SELECT skills FROM users WHERE id = ?`, [studentId], (err, user) => {
        if (err || !user) return res.status(500).send("Error fetching user skills.");

        let skills = [];
        try {
            // Try parsing as JSON first
            skills = JSON.parse(user.skills);
        } catch (e) {
            // Fallback to comma-separated string
            if (user.skills) {
                skills = user.skills.split(',').map(s => s.trim());
            }
        }

        if (!skills || skills.length === 0) {
            return res.status(200).send([]); // No skills, no recommendations
        }

        const normalizedSkills = skills.map(s => s.toLowerCase());

        // 2. Fetch all Events and Internships
        const recommendations = [];

        db.all(`SELECT * FROM events`, (err, events) => {
            if (err) return res.status(500).send("Error fetching events.");

            events.forEach(event => {
                let score = 0;
                const title = event.title.toLowerCase();
                const desc = event.description.toLowerCase();
                const category = event.category ? event.category.toLowerCase() : "";

                normalizedSkills.forEach(skill => {
                    if (title.includes(skill)) score += 10;
                    if (desc.includes(skill)) score += 5;
                    if (category.includes(skill)) score += 2;
                });

                if (score > 0) {
                    recommendations.push({ type: 'event', score, data: event });
                }
            });

            db.all(`SELECT * FROM internships`, (err, internships) => {
                if (err) return res.status(500).send("Error fetching internships.");

                internships.forEach(internship => {
                    let score = 0;
                    const title = internship.title.toLowerCase();
                    const desc = internship.description.toLowerCase();

                    normalizedSkills.forEach(skill => {
                        if (title.includes(skill)) score += 10;
                        if (desc.includes(skill)) score += 5;
                    });

                    if (score > 0) {
                        recommendations.push({ type: 'internship', score, data: internship });
                    }
                });

                // 3. Sort and Return Top Results
                recommendations.sort((a, b) => b.score - a.score);
                res.status(200).send(recommendations.slice(0, 5)); // Top 5
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
