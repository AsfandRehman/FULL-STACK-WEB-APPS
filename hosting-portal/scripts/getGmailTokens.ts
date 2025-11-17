// scripts/getGmailTokens.ts
import "dotenv/config";
import { google } from "googleapis";
import readline from "readline";

const CLIENT_ID = process.env.GMAIL_CLIENT_ID!;
const CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET!;
const REDIRECT_URI = "http://localhost:3000/api/gmail/redirect";

if (!CLIENT_ID || !CLIENT_SECRET) {
  throw new Error("Missing CLIENT_ID or CLIENT_SECRET in env");
}

const oAuth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

const SCOPES = ["https://www.googleapis.com/auth/gmail.send"];

const authUrl = oAuth2Client.generateAuthUrl({
  access_type: "offline",
  scope: SCOPES,
  prompt: "consent",
});

console.log("👉 Open this URL:\n", authUrl);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("\n🔐 Paste the code here: ", async (code) => {
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    console.log("\n✅ Access Token:", tokens.access_token);
    console.log("✅ Refresh Token:", tokens.refresh_token);
  } catch (err) {
    console.error("❌ Failed to get tokens:", err);
  } finally {
    rl.close();
  }
});
