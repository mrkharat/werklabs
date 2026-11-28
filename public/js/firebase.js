// Shared Firebase setup for the WerkLabs website and admin page.
// These values identify the web app; they are not secrets. Access is controlled by firestore.rules.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app-check.js";

export const firebaseConfig = {
  apiKey: "AIzaSyB0YAe2zXoGYaU5yjoMEIe-FAXd0g7PmH8",
  authDomain: "werklabs-site-2026.firebaseapp.com",
  projectId: "werklabs-site-2026",
  storageBucket: "werklabs-site-2026.firebasestorage.app",
  messagingSenderId: "744728722027",
  appId: "1:744728722027:web:b273d77f2b13c12cce0f2e"
};

export const app = initializeApp(firebaseConfig);

// App Check with Google Fraud Defense (reCAPTCHA Enterprise) helps block spam and automated abuse.
// The site key is public by design.
initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider("6LebmDYuAAAAAPOl8QDGhA_Ol-j5x9awotyavnQ4"),
  isTokenAutoRefreshEnabled: true
});

export const db = getFirestore(app);
export const auth = getAuth(app);
