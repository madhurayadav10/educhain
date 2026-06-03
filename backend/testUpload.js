const fs = require('fs');
const http = require('http');
const path = require('path');

const FormData = require('form-data');

const token = process.env.EDUCHAIN_TOKEN || '';
const filePath = process.argv[2];

console.log('Using token:', token ? 'YES' : 'NO');

const docName = process.argv[3] || 'Test Document';

if (!filePath) {
  console.error('Usage: node testUpload.js <filePath> [docName]');
  process.exit(1);
}

const resolved = path.resolve(filePath);
if (!fs.existsSync(resolved)) {
  console.error('File not found:', resolved);
  process.exit(1);
}

const form = new FormData();
form.append('file', fs.createReadStream(resolved));
form.append('name', docName);
form.append('description', '');
form.append('course', 'C1');
form.append('instituteName', 'Institute');
form.append('email', 'test@test.com');
form.append('studentName', docName);

const req = http.request(
  {
    hostname: 'localhost',
    port: 5000,
    path: '/api/documents/upload',
    method: 'POST',
    headers: {
      ...form.getHeaders(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  },
  (res) => {
    let body = '';
    res.on('data', (d) => (body += d));
    res.on('end', () => {
      console.log('status:', res.statusCode);
      console.log(body);
    });
  }
);

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

form.pipe(req);

