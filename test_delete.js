import http from 'http';

// Helper to make requests
function request(path, method) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, data }));
        });

        req.on('error', (e) => reject(e));
        req.end();
    });
}

async function testDelete() {
    console.log("Testing Delete Endpoints...");

    // 1. Create a dummy event to delete
    // We need a college ID. Let's assume ID 1 exists (Tech University).
    // Actually, let's just try to delete a non-existent ID first to check 500/200 handling, 
    // or better, create one if possible. 
    // Since we don't have an easy create script handy that returns ID without parsing, 
    // let's just try to delete ID 99999. It should return 200 with 0 changes or error depending on implementation.
    // Our implementation returns 200 even if nothing deleted, which is fine for now.

    // Let's try to delete the internship we created earlier (ID 5 from previous step).
    try {
        const res = await request('/api/internships/5', 'DELETE');
        console.log(`Delete Internship Status: ${res.statusCode}`);
        console.log(`Delete Internship Response: ${res.data}`);
    } catch (e) {
        console.error("Error deleting internship:", e);
    }
}

testDelete();
