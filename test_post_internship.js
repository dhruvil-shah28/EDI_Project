import http from 'http';

const data = JSON.stringify({
    title: 'Test Internship',
    description: 'This is a test internship.',
    company_id: 10 // Using ID 10 (Test Company)
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/internships',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    console.log(`StatusCode: ${res.statusCode}`);

    res.on('data', (d) => {
        process.stdout.write(d);
    });
});

req.on('error', (error) => {
    console.error(error);
});

req.write(data);
req.end();
