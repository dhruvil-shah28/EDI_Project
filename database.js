import { createRequire } from "module";
const require = createRequire(import.meta.url);
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./orbitup.db');

db.serialize(() => {
  // Users Table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT,
    name TEXT
  )`);

  // Events Table
  db.run(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    date TEXT,
    category TEXT,
    college_id INTEGER,
    FOREIGN KEY(college_id) REFERENCES users(id)
  )`);

  // Attempt to add category column if it doesn't exist (migration for existing DB)
  db.run(`ALTER TABLE events ADD COLUMN category TEXT`, (err) => {
    // Ignore error if column already exists
  });

  // Add profile fields to users table
  const profileFields = [
    'about TEXT',
    'resume_path TEXT',
    'skills TEXT',
    'experience TEXT',
    'education TEXT',
    'certificates_path TEXT',
    'achievements TEXT',
    'social_links TEXT',
    'profile_picture_path TEXT'
  ];

  profileFields.forEach(field => {
    db.run(`ALTER TABLE users ADD COLUMN ${field}`, (err) => {
      // Ignore error if column already exists
    });
  });

  // Internships Table
  db.run(`CREATE TABLE IF NOT EXISTS internships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    company_id INTEGER,
    FOREIGN KEY(company_id) REFERENCES users(id)
  )`);

  // Registrations Table (Student -> Event)
  db.run(`CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    event_id INTEGER,
    FOREIGN KEY(student_id) REFERENCES users(id),
    FOREIGN KEY(event_id) REFERENCES events(id)
  )`);

  // Applications Table (Student -> Internship)
  db.run(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    internship_id INTEGER,
    FOREIGN KEY(student_id) REFERENCES users(id),
    FOREIGN KEY(internship_id) REFERENCES internships(id)
  )`);

  // Badges Table
  db.run(`CREATE TABLE IF NOT EXISTS user_badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    badge_name TEXT,
    badge_icon TEXT,
    awarded_at TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);
});

export default db;
