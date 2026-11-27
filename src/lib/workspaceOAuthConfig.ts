/**
 * Public client-side Firebase Auth / OAuth configuration for the Google Workspace
 * (Google Sheets) project provisioned via set_up_oauth.
 *
 * Keeping this isolated as a named FirebaseApp lets the app stay connected to the
 * primary Firestore CRM project (`firebase-applet-config.json`) while requesting
 * least-privilege Google Sheets OAuth tokens from the authorized Workspace project.
 */
export const WORKSPACE_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
] as const;

export const WORKSPACE_FIREBASE_CONFIG = {
  projectId: 'gen-lang-client-0046182396',
  appId: '1:654531400863:web:0fc64dcaeb9a7565bebeaa',
  apiKey: 'AIzaSyAg4aCcn4katDKfux956oZt4MVNqoiSGkE',
  authDomain: 'gen-lang-client-0046182396.firebaseapp.com',
  storageBucket: 'gen-lang-client-0046182396.firebasestorage.app',
  messagingSenderId: '654531400863',
  oAuthClientId:
    '654531400863-7gl007utej3seecqf72b6v9nvd101joh.apps.googleusercontent.com',
} as const;
