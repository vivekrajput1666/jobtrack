# Jobtrack

A free AI job application tracker for students and fresh graduates, anywhere in the world. Live at https://jobtrack-rb6z.vercel.app. Every application moves along a line: Saved, Applied, Interview, Offer.

- Paste a job post and the AI fills in the company, title, location and salary
- Resume match score, missing skills and a practical step for each
- Cover letters and interview questions written from your own resume
- Mock interviews with a score, weak areas and a stronger answer for each question
- Paste an email and the AI suggests the company, role and stage. You confirm before it is saved.
- Follow-up reminders at the top of the list
- PDF resume upload, CSV download, full data download, dark mode, and a demo that needs no sign-up

**Built with** Next.js 16 (React 19, server actions), Postgres, the Gemini API and plain CSS. JavaScript only.

New here? [EXPLAIN.md](EXPLAIN.md) teaches how it works. [LAUNCH.md](LAUNCH.md) lists what to do before sharing it.

## Run it on your laptop

You need [Node.js](https://nodejs.org) 20.9 or newer.

On Windows, double-click `start.bat`. Or in a terminal:

```
npm install
npm run dev
```

Open http://localhost:3000. No database setup is needed: data is kept in the `.data` folder.

To turn the AI on, copy `.env.example` to `.env.local`, add a free key from https://aistudio.google.com/apikey after `GEMINI_API_KEY=`, and restart.

Before you push a change, run `npm run lint`, `npm test` and `npm run build`.

## Put it online (free)

1. **Database.** Create a project at https://neon.com and choose the Singapore region. Press Connect and copy the connection string.
2. **AI key.** Create one at https://aistudio.google.com/apikey.
3. **GitHub.** Open this folder in VS Code, go to Source Control and choose Publish to GitHub.
4. **Vercel.** At https://vercel.com/new, import the repository. Before you press Deploy, add two environment variables: `DATABASE_URL` and `GEMINI_API_KEY`. Add `BREVO_API_KEY` and `EMAIL_FROM` too if you want password reset emails.
5. **Check it.** Open `https://your-site.vercel.app/api/health`. It should say `{"database":true,"ai":true}`.

The tables are created the first time the site opens.

Keep both values secret: never put them in code or in a screenshot. `.gitignore` already keeps `.env.local` off GitHub.

## Connect Gmail (owner only)

Only the account in `ADMIN_EMAIL` sees Connect Gmail. `GMAIL_ENABLED=true` shows it to everyone. Do not set that before Google has reviewed the app, because Google turns away people who are not on your test list.

1. At https://console.cloud.google.com, create a project. Search for **Gmail API** and press Enable.
2. Open **Google Auth Platform** and press Get started. Enter an app name and your email, and choose **External**.
3. Under **Audience**, add your own Gmail address as a test user.
4. Under **Data Access**, add the scope `https://www.googleapis.com/auth/gmail.readonly`.
5. Under **Clients**, create a client of type **Web application**. Add these authorised redirect URIs, with your own site address in the second:
   - `http://localhost:3000/api/google/callback`
   - `https://your-site.vercel.app/api/google/callback`
6. Add the client ID and secret as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Vercel, then redeploy.

While the Google project is in Testing, only the test users you add (up to 100) can connect, and each connection lasts 7 days before it must be renewed. Opening it to everyone needs Google's review, which for reading Gmail can include a yearly security assessment.

## Settings

| Name | Needed | What it does |
|---|---|---|
| `DATABASE_URL` | Online | Postgres connection string |
| `GEMINI_API_KEY` | For AI | Turns the AI features on |
| `BREVO_API_KEY`, `EMAIL_FROM` | For emails | Password reset and confirm-your-email messages |
| `ADMIN_EMAIL` | For the admin page | The email of your own account. Once that email is confirmed, the account sees `/admin`. Everyone else gets "not found". |
| `GMAIL_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For Gmail | The ID and secret turn on Connect Gmail for the owner. `GMAIL_ENABLED=true` opens it to everyone. |
| `GEMINI_MODEL` | No | Model name, `gemini-3.8-flash` by default. If it is slow or busy, `gemini-3.5-flash-lite` is tried next. |
| `AI_DAILY_LIMIT` | No | AI uses per person per day, 15 by default. The demo gets 3. |
| `AI_SITE_DAILY_LIMIT` | No | AI uses per day for the whole site, 500 by default. This protects your bill. |

The app name, public address, other limits and follow-up gap are in `lib/config.js`. If you buy a domain, change `SITE_URL` there so Google sees the right address.

## Good to know

- **Free limits.** Google's free Gemini plan has per-minute and daily limits shared by everyone on your site. When they run out, people see a "try again" message.
- **Resume privacy.** On the free Gemini plan, Google may use the text to improve its products. The resume and privacy pages say so. The paid plan does not do this.
- **Numbers and feedback.** Set `ADMIN_EMAIL` and open `/admin` to see accounts, features used and feedback. From a terminal, `npm run stats` shows signups, people who came back, features used and feedback. It needs `DATABASE_URL` in `.env.local`.
- **Forgotten passwords.** People can reset their own once `BREVO_API_KEY` and `EMAIL_FROM` are set. Without them, put `DATABASE_URL` in `.env.local` and run `npm run reset-password -- their@email.com`. It prints a temporary password.
- **Vercel's free plan** is for personal, non-commercial projects.

## How the code is laid out

| Folder | What is in it |
|---|---|
| `app/` | Pages. `app/actions.js` holds everything that changes data. |
| `components/` | Parts of the screen. `RouteLine.js` is the line with four stops. |
| `lib/db.js`, `lib/schema.js` | Database connection and tables |
| `lib/auth.js` | Passwords, sessions and rate limits |
| `lib/gmail.js`, `lib/inbox.js` | Reading Gmail, and moving jobs from emails |
| `lib/ai.js` | Prompts, daily limits and checks on the AI's answers |
| `lib/text.js`, `tests/` | Text cleaning and hiding contact details, and the tests |
| `lib/time.js` | Each person's own time zone |

## Security choices worth explaining in an interview

- Passwords are hashed with scrypt. Only a hash of each session token is stored, and the cookie is HttpOnly.
- Every query filters by the logged-in user, so nobody can open another person's job by guessing its address.
- AI uses are counted in a single SQL statement, so parallel clicks cannot pass the limit. Failed calls are given back to the person, and a site-wide limit protects the bill.
- Job posts are treated as untrusted text. The AI is told to ignore instructions in them, and its answers are checked before they are saved.
