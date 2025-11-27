
const API_URL = 'http://localhost:3000/api';

async function testFiltering() {
    console.log("Starting verification...");

    // 1. Register/Login as College
    const collegeUser = {
        username: 'test_college_' + Date.now(),
        password: 'password123',
        role: 'college',
        name: 'Test College'
    };

    console.log(`Registering college: ${collegeUser.username}`);
    let response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(collegeUser)
    });
    let data = await response.json();

    if (!response.ok) {
        // Try login if already exists (unlikely with timestamp)
        console.log("Registration failed, trying login...");
        response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: collegeUser.username, password: collegeUser.password })
        });
        data = await response.json();
        if (!response.ok) {
            console.error("Login failed:", data);
            return;
        }
    }

    const collegeId = data.id || data.user.id;
    console.log(`College ID: ${collegeId}`);

    // 2. Post a Competition
    const competition = {
        title: 'Test Competition ' + Date.now(),
        description: 'This is a test competition',
        date: '2024-12-31',
        category: 'competition',
        college_id: collegeId
    };

    console.log("Posting competition...");
    response = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(competition)
    });

    if (!response.ok) {
        console.error("Failed to post competition");
        return;
    }
    console.log("Competition posted.");

    // 3. Fetch 'event' category (Should NOT contain the competition)
    console.log("Fetching category='event'...");
    response = await fetch(`${API_URL}/events?category=event`);
    const events = await response.json();
    const foundInEvents = events.find(e => e.title === competition.title);

    if (foundInEvents) {
        console.error("FAIL: Competition found in 'event' category!");
    } else {
        console.log("PASS: Competition NOT found in 'event' category.");
    }

    // 4. Fetch 'competition' category (Should contain the competition)
    console.log("Fetching category='competition'...");
    response = await fetch(`${API_URL}/events?category=competition`);
    const competitions = await response.json();
    const foundInCompetitions = competitions.find(e => e.title === competition.title);

    if (foundInCompetitions) {
        console.log("PASS: Competition found in 'competition' category.");
    } else {
        console.error("FAIL: Competition NOT found in 'competition' category!");
    }
}

testFiltering().catch(console.error);
