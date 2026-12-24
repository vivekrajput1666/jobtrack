'use client';
import { closeJob, deleteJob, saveJob } from '@/app/actions';
import { LIMITS } from '@/lib/config';
import Confirm from './Confirm';
import JobFields from './JobFields';
import { useAction, Message } from './useAction';

export function JobEditor({ job }) {
  const { onSubmit, pending, result } = useAction(saveJob.bind(null, job.id));
  return (
    <form onSubmit={onSubmit} className="stack">
      {/* Moving along the line can set these dates, so refresh the fields when they change. */}
      <JobFields key={`${job.applied_on}|${job.follow_up_on}`} job={job} />
      <label className="field">
        <span>Job description</span>
        <textarea name="description" rows={10} defaultValue={job.description} maxLength={LIMITS.description} />
      </label>
      <Message result={result} />
      <div className="row"><button disabled={pending}>{pending ? 'Saving' : 'Save changes'}</button></div>
    </form>
  );
}

export function JobEnd({ job }) {
  const close = useAction(closeJob);
  const remove = useAction(deleteJob);
  return (
    <div className="row">
      <button className="second" disabled={close.pending} onClick={() => close.run(job.id, !job.closed)}>
        {job.closed ? 'Reopen' : 'Close (rejected or not going ahead)'}
      </button>
      <Confirm label="Delete" question={`Delete ${job.company} and everything saved with it?`} yes="Delete job" pending={remove.pending} onYes={() => remove.run(job.id)} />
      <Message result={close.result?.error ? close.result : remove.result} />
    </div>
  );
}
