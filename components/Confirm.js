'use client';
import { useState } from 'react';

export default function Confirm({ label, question, yes, onYes, pending }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className="danger" onClick={() => setOpen(true)}>{label}</button>;
  return (
    <div className="confirm" role="group" aria-label={question}>
      <p>{question}</p>
      <button type="button" className="danger solid" disabled={pending} onClick={onYes}>{pending ? 'Deleting' : yes}</button>
      <button type="button" className="second" autoFocus onClick={() => setOpen(false)}>Keep</button>
    </div>
  );
}
