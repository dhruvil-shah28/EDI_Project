import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function debugDb() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    console.log('--- Events ---');
    const events = await db.all('SELECT id, title, category FROM events');
    console.log(events);

    console.log('--- Internships ---');
    const internships = await db.all('SELECT id, title FROM internships');
    console.log(internships);
}

debugDb();
