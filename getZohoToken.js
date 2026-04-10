const https = require('https');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const getEnv = (key) => envFile.split('\n').find(line => line.startsWith(key + '='))?.split('=')[1]?.trim() || '';

const clientId = getEnv('ZOHO_CLIENT_ID');
const clientSecret = getEnv('ZOHO_CLIENT_SECRET');
const authCode = process.argv[2];

if (!authCode) {
    console.error('Error: Please provide the Authorization Code you generated from the Zoho Console.');
    console.log('Usage: node getZohoToken.js YOUR_AUTHORIZATION_CODE');
    process.exit(1);
}

const postData = `client_id=${clientId}&client_secret=${clientSecret}&grant_type=authorization_code&code=${authCode}`;

const options = {
    hostname: 'accounts.zoho.in', // Ensure this matches your Zoho region (.in vs .com)
    port: 443,
    path: '/oauth/v2/token',
    method: 'POST',
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': postData.length
    }
};

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const parsed = JSON.parse(data);
        console.log('\n--- ZOHO TOKEN RESPONSE ---');
        console.log(parsed);
        if (parsed.refresh_token) {
            console.log('\n✅ SUCCESS! Paste this exactly into your .env.local:');
            console.log(`ZOHO_REFRESH_TOKEN=${parsed.refresh_token}`);
        } else {
            console.log('\n❌ FAILED! Check the error message above. If it says invalid_code, you need to generate a new Authorization Code from the Zoho Console because it expires in 10 minutes.');
        }
    });
});

req.on('error', (e) => console.error(e));
req.write(postData);
req.end();
