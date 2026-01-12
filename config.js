// EPIC FHIR API Configuration
// Fill in your credentials from the EPIC App Orchard developer portal

module.exports = {
  // Your EPIC App's Client ID
  clientId: '5a4d5e00-ca07-4bde-92fc-6c0c468db11e',

  // Path to your private key file (PEM format)
  // This is the private key paired with the public key you registered with EPIC
  privateKeyPath: './private_key.pem',

  // EPIC FHIR Base URL
  // Sandbox: https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4
  // Production: Your organization's EPIC FHIR endpoint
  fhirBaseUrl: 'https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4',

  // EPIC Token Endpoint
  // Sandbox: https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token
  tokenEndpoint: 'https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token',

  // Server port
  port: 3000
};
