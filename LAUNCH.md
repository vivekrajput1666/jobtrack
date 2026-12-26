# Launch checklist

Things only you can do. Do the first part before you share the link.

## Before you share it

- [ ] **Switch Gemini to the paid plan and set a budget.** Google's terms require the paid plan if people in the EEA, the UK or Switzerland use the app. On the paid plan Google also does not use people's resumes to improve its products. Set a budget alert in Google Cloud Billing. An alert tells you, it does not stop the spending: the app's own limit (`AI_SITE_DAILY_LIMIT`, 500 AI calls a day) does that. Check the current terms at https://ai.google.dev/gemini-api/terms.
- [ ] **Turn on emails, so people can reset a forgotten password.** Make a free account at https://www.brevo.com, verify a sender address, and create an API key. In Vercel, add `BREVO_API_KEY` and `EMAIL_FROM` (that same address), then redeploy. Test it: log out, press "Forgot your password?" and check that the email arrives, also in spam.
- [ ] **Leave `GMAIL_ENABLED` unset.** Your own account (`ADMIN_EMAIL`) can use Gmail without it. Google must review the app before the public can connect.
- [ ] **Take a database backup.** In Neon, create a branch or snapshot before the first deploy of this version.
- [ ] **Read the Privacy and Terms pages.** They are written in plain English and are not legal advice. Make sure every sentence is true for you. If you are serious about users in many countries, ask a lawyer to look.
- [ ] **Check Vercel's plan.** The free Hobby plan is for personal, non-commercial use. If you earn money from the site, you need a paid plan.

## Right after deploying

- [ ] Open `/api/health`. It should say `{"database":true,"ai":true}`.
- [ ] On your phone: sign up, add your resume, add a job, check the match, write a letter, do one mock interview, then delete that test account.
- [ ] In Google Search Console, submit `sitemap.xml` again.

## Every week

- [ ] Open `/admin` (needs `ADMIN_EMAIL` in Vercel). It shows signups, people who came back, features used and feedback.
- [ ] Look at the Gemini cost in Google Cloud, and at errors in Vercel under Logs.

## Nice to have

- [ ] Your own domain. Change `SITE_URL` in `lib/config.js`, or links in emails will point to the old address. A domain also makes your emails less likely to land in spam.
- [ ] A separate Neon branch for your laptop, so testing never touches real users' data.
