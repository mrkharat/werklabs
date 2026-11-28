# WerkLabs Website

Marketing site for **WerkLabs Technologies**, home of WerkBook (werkbook.in).

The site is a single static page in `public/index.html`, served by Firebase Hosting.

## Project layout

```
public/index.html   The website (HTML, CSS and JS in one file)
firebase.json       Firebase Hosting configuration
.firebaserc         Firebase project alias
```

## Preview locally

Open `public/index.html` in a browser, or run:

```bash
npx firebase-tools serve --only hosting
```

## Deploy to Firebase Hosting

One-time setup (already done for this repo):

```bash
npm install -g firebase-tools
firebase login
```

Deploy:

```bash
firebase deploy --only hosting
```

## Notes

- The legal text (Terms of Service and Privacy Policy) is in the modal on the page. Update the "Last updated" date there when the text changes.
- Contact details appear in the "Get in Touch" section and in the legal text.
