'use client';
import { useState } from 'react';
import { readPdf, saveResume } from '@/app/actions';
import { LIMITS } from '@/lib/config';
import { useAction, Message } from './useAction';

export default function ResumeForm({ saved }) {
  const [body, setBody] = useState(saved);
  const save = useAction(saveResume);
  const pdf = useAction(async (file) => {
    // Checked here too, because the server refuses larger uploads outright.
    if (file.size > LIMITS.pdfBytes) return { error: 'That file is over 3.5 MB. Export a smaller PDF or paste the text.' };
    const form = new FormData();
    form.set('file', file);
    const answer = await readPdf(form);
    if (answer.text) setBody(answer.text);
    return answer.text ? { ok: 'PDF read. Check the text, then save.' } : answer;
  });

  function choose(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) pdf.run(file);
  }

  return (
    <form onSubmit={save.onSubmit} className="stack">
      <div className="row">
        <label className="file">
          <input type="file" accept="application/pdf,.pdf" onChange={choose} disabled={pdf.pending} />
          <span>{pdf.pending ? 'Reading the PDF' : 'Upload a PDF'}</span>
        </label>
        <Message result={pdf.result} />
      </div>
      <label className="field">
        <span>Resume text</span>
        <textarea name="body" rows={20} value={body} onChange={(e) => setBody(e.target.value)} maxLength={LIMITS.resume} placeholder="Or paste your resume here" />
      </label>
      <p className="hint">
        The AI tools send this text to Google Gemini. Email addresses and phone numbers are removed first. On Google&apos;s free plan,
        Google may use the text to improve its products, so leave out anything private, such as your home address.
      </p>
      <Message result={save.result} />
      <div className="row"><button disabled={save.pending}>{save.pending ? 'Saving' : 'Save resume'}</button></div>
    </form>
  );
}
