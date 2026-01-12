# EPIC Patient Lookup

A simple application to look up patient details from EPIC using the FHIR API with Backend OAuth authentication.

## Setup

### 1. Register Your App with EPIC

1. Go to [EPIC App Orchard](https://fhir.epic.com/) and create an account
2. Register a new Backend System application
3. Generate a public/private key pair and upload the public key to EPIC
4. Note your **Client ID**

### 2. Generate Keys (if needed)

Generate an RSA key pair for JWT signing:

```bash
# Generate private key
openssl genrsa -out private_key.pem 2048

# Extract public key (upload this to EPIC)
openssl rsa -in private_key.pem -pubout -out public_key.pem
```

### 3. Configure the Application

Edit `config.js` with your credentials:

```javascript
module.exports = {
  clientId: 'your-client-id-from-epic',
  privateKeyPath: './private_key.pem',
  fhirBaseUrl: 'https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4',
  tokenEndpoint: 'https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token',
  port: 3000
};
```

### 4. Run the Server

```bash
node server.js
```

### 5. Open in Browser

Navigate to `http://localhost:3000`

## Usage

1. Enter a FHIR Patient ID in the search box
2. Click "Search" to retrieve patient details
3. View formatted patient information or toggle to see raw JSON

## Sandbox Test Patient IDs

If using the EPIC sandbox, try these test patient IDs:
- `erXuFYUfucBZaryVksYEcMg3` (Camila Lopez)
- `eq081-VQEgP8drUUqCWzHfw3` (Derrick Lin)

## Files

- `config.js` - Configuration file for EPIC credentials
- `server.js` - Node.js backend server handling OAuth and API calls
- `index.html` - Frontend UI with Tailwind CSS

## How Backend OAuth Works

1. The server generates a signed JWT using your private key
2. The JWT is sent to EPIC's token endpoint to get an access token
3. The access token is used to make FHIR API requests
4. Patient data is returned and displayed in the browser

## Requirements

- Node.js 18+ (uses native `fetch`)
- Private key registered with EPIC App Orchard
