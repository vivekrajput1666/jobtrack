'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { allow, checkPassword, clientIp, endSession, getUser, hashPassword, requireUser, startSession } from '@/lib/auth';
import { AiError, aiUsesLeft, extractJob, interviewQuestions, matchResume, writeCoverLetter } from '@/lib/ai';
import { FOLLOW_UP_DAYS, LIMITS, STOP_IDS, addDays, today } from '@/lib/config';
import { one, query, transaction } from '@/lib/db';
import { GmailError, disconnectGmail, getGmail } from '@/lib/gmail';
import { checkInbox } from '@/lib/inbox';
import { getJob, getResume } from '@/lib/jobs';
import { SAMPLE_RESUME, sampleJobs } from '@/lib/sample';
import { clean, validDate } from '@/lib/text';

// Every function here can be called by anyone over the network, so each one
// checks the login and the input itself. Problems come back as { error }.

const field = (form, name, max = 200) => clean(form.get(name), max);
const TOO_MANY = { error: 'Too many tries. Wait 15 minutes and try again.' };

// ---------- Accounts ----------

export async function signUp(form) {
  const name = field(form, 'name', 80);
  const email = field(form, 'email', 200).toLowerCase();
  const password = String(form.get('password') ?? '');
  if (!name) return { error: 'Enter your name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email address.' };
  if (password.length < 8 || password.length > 200) return { error: 'Use a password with at least 8 characters.' };
  if (!(await allow(`signup:${await clientIp()}`, 10, 60))) return TOO_MANY;

  const hash = await hashPassword(password);
  const guest = await getUser();
  let id;
  try {
    if (guest?.is_guest) {
      // Keep what the person added in the demo, drop the made-up data.
      await transaction(async (db) => {
        await db.query('update users set name = $2, email = $3, password_hash = $4, is_guest = false where id = $1', [guest.id, name, email, hash]);
        await db.query('delete from jobs where user_id = $1 and is_sample', [guest.id]);
        await db.query('delete from resumes where user_id = $1 and body = $2', [guest.id, SAMPLE_RESUME]);
        await db.query('delete from sessions where user_id = $1', [guest.id]);
      });
      id = guest.id;
    } else {
      id = (await one('insert into users (name, email, password_hash) values ($1, $2, $3) returning id', [name, email, hash])).id;
    }
  } catch (err) {
    if (err.code === '23505') return { error: 'That email already has an account. Log in instead.' };
    throw err;
  }
  await startSession(id);
  redirect('/jobs');
}

export async function logIn(form) {
  const email = field(form, 'email', 200).toLowerCase();
  const password = String(form.get('password') ?? '').slice(0, 200);
  const ip = await clientIp();
  if (!(await allow(`login:${ip}`, 30, 15)) || !(await allow(`login:${ip}:${email}`, 8, 15))) return TOO_MANY;

  const user = await one('select id, password_hash from users where email = $1', [email]);
  if (!(await checkPassword(password, user?.password_hash))) return { error: 'Email or password is wrong.' };
  const guest = await getUser();
  await endSession();
  if (guest?.is_guest) await moveDemoWork(guest.id, user.id);
  await startSession(user.id);
  redirect('/jobs');
}

// Someone who tried the demo and then logs in keeps the jobs they added there.
async function moveDemoWork(guestId, userId) {
  await transaction(async (db) => {
    await db.query(
      `update jobs set user_id = $2 where id in (
         select id from jobs where user_id = $1 and not is_sample order by created_at
         limit greatest(0, $3::int - (select count(*)::int from jobs where user_id = $2)))`,
      [guestId, userId, LIMITS.jobsPerUser],
    );
    await db.query(
      `insert into resumes (user_id, body) select $2, body from resumes where user_id = $1 and body <> $3
       on conflict (user_id) do nothing`,
      [guestId, userId, SAMPLE_RESUME],
    );
    await db.query('delete from users where id = $1 and is_guest', [guestId]);
  });
}

export async function logOut() {
  await endSession();
  redirect('/');
}

export async function startDemo() {
  if (await getUser()) redirect('/jobs');
  if (!(await allow(`demo:${await clientIp()}`, 5, 60))) return { error: 'Too many demos from here. Create a free account instead.' };

  await query("delete from users where is_guest and created_at < now() - interval '7 days'");
  await query('delete from sessions where expires_at < now()');
  await query("delete from rate_limits where resets_at < now() - interval '1 day'");

  const id = await transaction(async (db) => {
    const user = (await db.query("insert into users (name, is_guest) values ('Aarav Demo', true) returning id")).rows[0];
    await db.query('insert into resumes (user_id, body) values ($1, $2)', [user.id, SAMPLE_RESUME]);
    for (const j of sampleJobs()) {
      const job = (
        await db.query(
          `insert into jobs (user_id, company, title, location, salary, description, notes, status, closed, applied_on, follow_up_on, match, is_sample)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true) returning id`,
          [user.id, j.company, j.title, j.location, j.salary, j.description, j.notes, j.status, j.closed, j.applied_on, j.follow_up_on, j.match && JSON.stringify(j.match)],
        )
      ).rows[0];
      await db.query('insert into events (job_id, kind) values ($1, $2)', [job.id, j.closed ? 'closed' : j.status]);
    }
    return user.id;
  });
  await startSession(id);
  redirect('/jobs');
}

export async function changePassword(form) {
  const user = await requireUser();
  if (user.is_guest) return { error: 'Create an account first.' };
  if (!(await allow(`password:${user.id}`, 8, 15))) return TOO_MANY;
  const next = String(form.get('next') ?? '');
  if (next.length < 8 || next.length > 200) return { error: 'Use a new password with at least 8 characters.' };
  const row = await one('select password_hash from users where id = $1', [user.id]);
  if (!(await checkPassword(String(form.get('current') ?? '').slice(0, 200), row.password_hash))) {
    return { error: 'Your current password is wrong.' };
  }
  await query('update users set password_hash = $2 where id = $1', [user.id, await hashPassword(next)]);
  await query('delete from sessions where user_id = $1', [user.id]); // logs out other devices
  await startSession(user.id);
  return { ok: 'Password changed. Other devices are logged out.' };
}

export async function deleteAccount() {
  const user = await requireUser();
  await endSession();
  await disconnectGmail(user.id); // also cancels the access at Google
  await query('delete from users where id = $1', [user.id]); // jobs, resume and history go with it
  redirect('/');
}

// ---------- Jobs ----------

function readJob(form) {
  const url = field(form, 'url', 1000);
  const job = {
    company: field(form, 'company', 120),
    title: field(form, 'title', 120),
    location: field(form, 'location', 120),
    salary: field(form, 'salary', 120),
    url: url && !/^https?:\/\//i.test(url) ? `https://${url}` : url,
    description: field(form, 'description', LIMITS.description),
    notes: field(form, 'notes', LIMITS.notes),
    applied_on: field(form, 'applied_on', 10) || null,
    follow_up_on: field(form, 'follow_up_on', 10) || null,
  };
  if (!job.company) return { error: 'Enter the company name.' };
  if (!job.title) return { error: 'Enter the job title.' };
  // Only web links: anything like "javascript:" must never reach the page.
  if (job.url && !URL.canParse(job.url)) return { error: 'The link does not look right. Copy it again from the job page.' };
  for (const d of [job.applied_on, job.follow_up_on]) {
    if (d && !validDate(d)) return { error: 'One of the dates is not a real day. Check both dates.' };
  }
  return { job };
}

export async function addJob(form) {
  const user = await requireUser();
  const { job, error } = readJob(form);
  if (error) return { error };
  const status = STOP_IDS.includes(form.get('status')) ? form.get('status') : 'saved';
  if (status !== 'saved') {
    job.applied_on ||= today();
    job.follow_up_on ||= addDays(today(), FOLLOW_UP_DAYS);
  }
  const { count } = await one('select count(*)::int as count from jobs where user_id = $1', [user.id]);
  if (count >= LIMITS.jobsPerUser) return { error: `You can keep up to ${LIMITS.jobsPerUser} jobs. Delete some old ones first.` };

  const id = await transaction(async (db) => {
    const row = (
      await db.query(
        `insert into jobs (user_id, company, title, location, salary, url, description, notes, status, applied_on, follow_up_on)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
        [user.id, job.company, job.title, job.location, job.salary, job.url, job.description, job.notes, status, job.applied_on, job.follow_up_on],
      )
    ).rows[0];
    await db.query('insert into events (job_id, kind) values ($1, $2)', [row.id, status]);
    return row.id;
  });
  revalidatePath('/jobs');
  redirect(`/jobs/${id}`);
}

export async function saveJob(id, form) {
  const user = await requireUser();
  const old = await getJob(user.id, id);
  if (!old) return { error: 'This job no longer exists.' };
  const { job, error } = readJob(form);
  if (error) return { error };
  // An old score would be wrong for a changed job description.
  const changed = job.description !== old.description;
  await query(
    `update jobs set company=$3, title=$4, location=$5, salary=$6, url=$7, description=$8, notes=$9, applied_on=$10, follow_up_on=$11,
       match = case when $12::boolean then null else match end,
       post_changed_at = case when $12::boolean then now() else post_changed_at end, updated_at = now()
     where user_id = $1 and id = $2`,
    [user.id, id, job.company, job.title, job.location, job.salary, job.url, job.description, job.notes, job.applied_on, job.follow_up_on, changed],
  );
  revalidatePath('/jobs', 'layout');
  return { ok: 'Saved.' };
}

export async function moveJob(id, status) {
  const user = await requireUser();
  const job = await getJob(user.id, id);
  if (!job) return { error: 'This job no longer exists.' };
  if (!STOP_IDS.includes(status)) return { error: 'Unknown stop.' };
  if (job.status === status && !job.closed) return { ok: true };

  const day = today();
  const followUp = addDays(day, FOLLOW_UP_DAYS);
  // Moving back to Saved drops the automatic reminder, and leaving Saved again sets a new one.
  // A date the person chose stays.
  const back = status === 'saved';
  const leaving = job.status === 'saved' && !back;
  await transaction(async (db) => {
    await db.query(
      `update jobs set status = $3, closed = false, applied_on = coalesce(applied_on, $4::date),
         follow_up_on = case when $6::boolean and follow_up_on = applied_on + $7::int then null
           else coalesce(follow_up_on, $5::date) end,
         updated_at = now() where user_id = $1 and id = $2`,
      [user.id, id, status, back ? null : day, leaving ? followUp : null, back, FOLLOW_UP_DAYS],
    );
    await db.query('insert into events (job_id, kind) values ($1, $2)', [id, status]);
  });
  revalidatePath('/jobs', 'layout');
  return { ok: true };
}

export async function closeJob(id, closed) {
  const user = await requireUser();
  const job = await getJob(user.id, id);
  if (!job) return { error: 'This job no longer exists.' };
  if (job.closed === Boolean(closed)) return { ok: true };
  await transaction(async (db) => {
    await db.query('update jobs set closed = $3, updated_at = now() where user_id = $1 and id = $2', [user.id, id, Boolean(closed)]);
    await db.query('insert into events (job_id, kind) values ($1, $2)', [id, closed ? 'closed' : 'reopened']);
  });
  revalidatePath('/jobs', 'layout');
  return { ok: true };
}

// "Done" on a follow-up asks again in a week.
export async function followedUp(id) {
  const user = await requireUser();
  const job = await getJob(user.id, id);
  if (!job) return { error: 'This job no longer exists.' };
  const next = addDays(today(), FOLLOW_UP_DAYS);
  await query('update jobs set follow_up_on = $3 where user_id = $1 and id = $2', [user.id, id, next]);
  await query("insert into events (job_id, kind) values ($1, 'followed up')", [id]);
  revalidatePath('/jobs', 'layout');
  return { ok: true };
}

export async function deleteJob(id) {
  const user = await requireUser();
  const job = await getJob(user.id, id);
  if (job) await query('delete from jobs where user_id = $1 and id = $2', [user.id, id]);
  revalidatePath('/jobs');
  redirect('/jobs');
}

// ---------- Resume ----------

export async function saveResume(form) {
  const user = await requireUser();
  const body = field(form, 'body', LIMITS.resume);
  if (body.length < 100) return { error: 'That is too short to compare with a job. Paste your full resume.' };
  await query(
    `insert into resumes (user_id, body) values ($1, $2)
     on conflict (user_id) do update set body = excluded.body, updated_at = now()
     where resumes.body <> excluded.body`,
    [user.id, body],
  );
  revalidatePath('/jobs', 'layout');
  return { ok: 'Resume saved.' };
}

export async function readPdf(form) {
  await requireUser();
  const file = form.get('file');
  if (!(file instanceof File) || !file.size) return { error: 'Choose a PDF file.' };
  if (file.size > LIMITS.pdfBytes) return { error: 'That file is over 3.5 MB. Export a smaller PDF or paste the text.' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder('latin1').decode(bytes.subarray(0, 1024)).indexOf('%PDF-') === -1) return { error: 'That is not a PDF file.' };
  try {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(bytes);
    if (pdf.numPages > 10) return { error: 'Resumes can have up to 10 pages.' };
    const { text } = await extractText(pdf, { mergePages: false });
    const body = text.join('\n').replace(/\u0000/g, '').trim().slice(0, LIMITS.resume);
    if (body.length < 100) return { error: 'No text found. This PDF may be a scanned image: paste the text instead.' };
    return { text: body };
  } catch (err) {
    console.error('PDF read failed:', err?.message);
    return { error: 'This PDF could not be read. Paste the text instead.' };
  }
}

// ---------- AI ----------

async function run(fn) {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof AiError || err instanceof GmailError) return { error: err.message };
    throw err;
  }
}

export async function fillFromPost(description) {
  const user = await requireUser();
  const post = clean(description, LIMITS.description);
  if (post.length < 40) return { error: 'Paste the full job post first.' };
  return run(async () => ({ job: await extractJob(user, post), left: await aiUsesLeft(user) }));
}

// ---------- Gmail ----------

export async function checkEmail() {
  const user = await requireUser();
  if (!(await getGmail(user.id))) return { error: 'Connect Gmail on the Account page first.' };
  if (!(await allow(`inbox:${user.id}`, 40, 1440))) return { error: 'Your inbox was checked many times today. Try again tomorrow.' };
  const answer = await run(() => checkInbox(user));
  revalidatePath('/jobs', 'layout');
  return answer;
}

export async function removeGmail() {
  const user = await requireUser();
  await disconnectGmail(user.id);
  revalidatePath('/jobs', 'layout');
  revalidatePath('/account');
  return { ok: 'Gmail disconnected.' };
}

const AI_TASKS = {
  match: async (user, resume, job) => {
    const match = await matchResume(user, resume, job);
    await query('update jobs set match = $3::jsonb, match_at = now() where user_id = $1 and id = $2', [user.id, job.id, JSON.stringify(match)]);
  },
  letter: async (user, resume, job) => {
    const letter = await writeCoverLetter(user, resume, job);
    await query('update jobs set cover_letter = $3, letter_at = now() where user_id = $1 and id = $2', [user.id, job.id, letter]);
  },
  questions: async (user, resume, job) => {
    const questions = await interviewQuestions(user, resume, job);
    await query('update jobs set questions = $3::jsonb, questions_at = now() where user_id = $1 and id = $2', [user.id, job.id, JSON.stringify(questions)]);
  },
};

export async function runAi(id, task) {
  const user = await requireUser();
  if (!Object.hasOwn(AI_TASKS, task)) return { error: 'Unknown AI task.' };
  const job = await getJob(user.id, id);
  if (!job) return { error: 'This job no longer exists.' };
  if (job.description.length < 40) return { error: 'Add the job description to this job first.' };
  const resume = await getResume(user.id);
  if (!resume) return { error: 'Add your resume first.' };
  return run(async () => {
    await AI_TASKS[task](user, resume.body, job);
    revalidatePath(`/jobs/${id}`);
    return { ok: true };
  });
}

export async function saveLetter(id, letter) {
  const user = await requireUser();
  const job = await getJob(user.id, id);
  if (!job) return { error: 'This job no longer exists.' };
  const body = String(letter ?? '').replace(/\u0000/g, '').slice(0, LIMITS.coverLetter).toWellFormed();
  await query('update jobs set cover_letter = $3 where user_id = $1 and id = $2', [user.id, id, body]);
  revalidatePath(`/jobs/${id}`);
  return { ok: 'Letter saved.' };
}
