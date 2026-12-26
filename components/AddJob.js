'use client';
import { useState } from 'react';
import EmailAdd from './EmailAdd';
import NewJob from './NewJob';

export default function AddJob({ aiReady, left }) {
  const [email, setEmail] = useState(false);
  return (
    <>
      {aiReady && (
        <div className="filters" role="group" aria-label="How to add the job">
          <button type="button" aria-pressed={!email} onClick={() => setEmail(false)}>Job post or by hand</button>
          <button type="button" aria-pressed={email} onClick={() => setEmail(true)}>Paste an email</button>
        </div>
      )}
      <div className="panel" hidden={email}><NewJob aiReady={aiReady} /></div>
      {aiReady && <div className="panel" hidden={!email}><EmailAdd /></div>}
      {aiReady && <p className="hint">{left === 0 ? 'No AI uses left today. You can still fill in the form by hand.' : `${left} AI ${left === 1 ? 'use' : 'uses'} left today.`}</p>}
    </>
  );
}
