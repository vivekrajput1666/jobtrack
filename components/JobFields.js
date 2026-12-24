import { LIMITS } from '@/lib/config';

function Field({ label, name, hint, ...rest }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} {...rest} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

// The same fields are used to add and to edit a job.
export default function JobFields({ job = {} }) {
  return (
    <>
      <div className="pair">
        <Field label="Company" name="company" defaultValue={job.company} required maxLength={120} autoComplete="off" />
        <Field label="Job title" name="title" defaultValue={job.title} required maxLength={120} autoComplete="off" />
        <Field label="Location" name="location" defaultValue={job.location} maxLength={120} autoComplete="off" />
        <Field label="Salary" name="salary" defaultValue={job.salary} maxLength={120} autoComplete="off" />
        <Field label="Applied on" name="applied_on" type="date" defaultValue={job.applied_on ?? ''} />
        <Field label="Follow up on" name="follow_up_on" type="date" defaultValue={job.follow_up_on ?? ''} />
      </div>
      <Field label="Link to the job" name="url" defaultValue={job.url} maxLength={1000} inputMode="url" autoComplete="off" />
      <label className="field">
        <span>Notes</span>
        <textarea name="notes" rows={4} defaultValue={job.notes} maxLength={LIMITS.notes} />
      </label>
    </>
  );
}
