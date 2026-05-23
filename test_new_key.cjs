const https = require('https');

const API_KEY = process.argv[2] || 'AIzaSyDm9PeAHgOJiysiYuF-Dq3rEpaqzq5R0Eg';

const data = JSON.stringify({
    email: 'test@example.com',
    password: 'password123',
    returnSecureToken: true
});

const options = {
    hostname: 'identitytoolkit.googleapis.com',
    port: 443,
    path: `/v1/accounts:signUp?key=${API_KEY}`,
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

console.log(`Testing Key: ${API_KEY}`);

const req = https.request(options, (res) => {
    let responseBody = '';
    res.on('data', (d) => {
        responseBody += d;
    });

    res.on('end', () => {
        console.log('Final Status:', res.statusCode);
        try {
            const jsonResponse = JSON.parse(responseBody);
            console.log('Response:', JSON.stringify(jsonResponse, null, 2));
        } catch (e) {
            console.log('Parsing Error:', e.message);
            console.log('Raw Response:', responseBody);
        }
    });
});

req.on('error', (error) => {
    console.error('Test failed:', error);
});

req.write(data);
req.end();
