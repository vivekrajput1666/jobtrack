import 'server-only';
import { isId } from './jobs';
import { one, query } from './db';

export const listInterviews = (userId, jobId) =>
  query(
    `select id, questions, answers, result, created_at from interviews
     where user_id = $1 and job_id = $2 order by created_at desc limit 20`,
    [userId, jobId],
  );

// Always filters by owner, like getJob.
export const getInterview = (userId, id) =>
  isId(id) ? one('select id, job_id, questions, answers, result from interviews where user_id = $1 and id = $2', [userId, id]) : null;
