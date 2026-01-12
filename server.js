const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');

// Generate JWT for Backend OAuth
function generateJWT() {
  const now = Math.floor(Date.now() / 1000);
  
  const header = {
    alg: 'RS384',
    typ: 'JWT'
  };

  const payload = {
    iss: config.clientId,
    sub: config.clientId,
    aud: config.tokenEndpoint,
    jti: crypto.randomUUID(),
    exp: now + 300, // 5 minutes
    iat: now
  };

  const base64Header = Buffer.from(JSON.stringify(header)).toString('base64url');
  const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  
  const privateKey = fs.readFileSync(config.privateKeyPath, 'utf8');
  const sign = crypto.createSign('RSA-SHA384');
  sign.update(`${base64Header}.${base64Payload}`);
  const signature = sign.sign(privateKey, 'base64url');

  return `${base64Header}.${base64Payload}.${signature}`;
}

// Get access token from EPIC
async function getAccessToken() {
  const jwt = generateJWT();
  
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
    client_assertion: jwt
  });

  const response = await fetch(config.tokenEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: body.toString()
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token request failed: ${error}`);
  }

  return response.json();
}

// Fetch patient by FHIR ID
async function fetchPatient(patientId, accessToken) {
  const url = `${config.fhirBaseUrl}/Patient/${patientId}`;
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/fhir+json'
    }
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Patient fetch failed: ${error}`);
  }

  return response.json();
}

// Parse request body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(e);
      }
    });
  });
}

// HTTP Server
const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Serve index.html
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
    return;
  }

  // API endpoint to lookup patient
  if (req.method === 'POST' && req.url === '/api/patient') {
    try {
      const { patientId } = await parseBody(req);
      
      if (!patientId) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Patient ID is required' }));
        return;
      }

      // Get access token
      const tokenResponse = await getAccessToken();
      
      // Fetch patient
      const patient = await fetchPatient(patientId, tokenResponse.access_token);
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(patient));
    } catch (error) {
      console.error('Error:', error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: error.message }));
    }
    return;
  }

  // 404 for everything else
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(config.port, () => {
  console.log(`Server running at http://localhost:${config.port}`);
  console.log('Configure your EPIC credentials in config.js');
});
