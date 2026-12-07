'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useCourse } from '@/lib/course/content';
import { useDeadline } from '@/lib/course/useDeadline';
import { trackLead } from '@/lib/analytics';

const MINI = [
  <span className="mini" key="1"><i /><i /><i /></span>,
  <span className="mini" key="2"><i className="bub">Hello, I want to join</i></span>,
  <span className="mini" key="3"><i className="key">🔑</i></span>,
];

export default function Join() {
  const { join, waLink } = useCourse();
  const [ok, setOk] = useState('');
  const [hasBmdc, setHasBmdc] = useState<'yes' | 'no' | ''>('');
  const { phase } = useDeadline(60000);
  const fl = join.fields;
  const [sending, setSending] = useState(false);
  // name of the person who just applied; set only after a successful save
  const [doneName, setDoneName] = useState('');
  const doneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (doneName) doneRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [doneName]);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const img = f.get('idimg');
    const hasImg = img instanceof File && img.size > 0;
    if (hasImg && img.size > 5 * 1024 * 1024) {
      setOk('Your ID image is bigger than 5 MB. Please choose a smaller image.');
      return;
    }
    const lines = [
      'Hello, I want to join the Digital Residency Program.',
      `${fl.name}: ${f.get('name')}`,
      `${fl.whatsapp}: ${f.get('whatsapp')}`,
      `${fl.fb}: ${f.get('fb')}`,
      `${fl.college}: ${f.get('college')}`,
      `${fl.session}: ${f.get('session')}`,
      hasBmdc === 'yes' ? `${fl.bmdc}: ${f.get('bmdc')}` : `Student, ${f.get('year')}`,
      hasImg ? 'I uploaded my ID image with the form.' : '',
      'I have read the details and the refund rules, and I agree.',
    ].filter(Boolean);
    setSending(true);
    setOk('Sending…');
    let saved = false;
    let err = '';
    try {
      const r = await fetch('/api/course/apply', { method: 'POST', body: f });
      const j = await r.json().catch(() => ({}));
      saved = r.ok && j.ok;
      err = j.error ?? '';
    } catch {
      err = 'Network problem.';
    }
    setSending(false);
    if (saved) {
      trackLead('course');
      setOk('');
      setDoneName(String(f.get('name') ?? '').trim());
      form.reset();
      setHasBmdc('');
      return;
    }
    // the save failed: open WhatsApp with every detail, so the person is never lost
    setOk(`${err} WhatsApp is opening, please send the message there.`.trim());
    window.location.href = waLink(lines.join('\n'));
  };
  const done = join.done;
  return (
    <section className="grid-bg" id="join">
      <div className="wrap">
        <p className="label rv">{join.label}</p>
        <h2 className="rv">{join.title}</h2>
        <div className="steps">
          {join.steps.map(([h, t], i) => (
            <div className={`card step rv d${i}`} key={h}>
              {MINI[i]}
              <div className="num">{i + 1}</div>
              <h3>{h}</h3>
              <p>{t}</p>
            </div>
          ))}
        </div>
        {doneName ? (
          <div className="card corner jdone" ref={doneRef} role="status">
            <p className="label">{done.label}</p>
            <h3>
              {done.title}, <span className="accent">{doneName}</span>!
            </h3>
            {done.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <a className="btn btn-main" href={waLink(done.waText.replace('{name}', doneName))} target="_blank" rel="noopener noreferrer">
              {done.cta}
            </a>
            <p className="sm">{done.note}</p>
          </div>
        ) : (
        <form className="card corner jform rv" onSubmit={onSubmit} autoComplete="off">
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} />
          <label>
            {fl.name}
            <input name="name" required maxLength={80} placeholder="Dr. / Name" />
          </label>
          <label>
            {fl.whatsapp}
            <input name="whatsapp" type="tel" required inputMode="tel" minLength={10} maxLength={20} placeholder="01XXXXXXXXX" />
          </label>
          <label>
            {fl.email}
            <input name="email" type="email" required maxLength={120} placeholder="you@example.com" />
          </label>
          <label>
            {fl.fb}
            <input name="fb" required maxLength={80} placeholder="Your Facebook profile name" />
          </label>
          <label>
            {fl.college}
            <input name="college" required maxLength={120} placeholder="e.g. Dhaka Medical College" />
          </label>
          <label>
            {fl.session}
            <input name="session" required maxLength={20} placeholder="e.g. 2019-20" />
          </label>
          <fieldset className="bmdc-q">
            <legend>{fl.hasBmdc}</legend>
            <label className="chk">
              <input type="radio" name="hasbmdc" value="yes" required checked={hasBmdc === 'yes'} onChange={() => setHasBmdc('yes')} /> Yes
            </label>
            <label className="chk">
              <input type="radio" name="hasbmdc" value="no" checked={hasBmdc === 'no'} onChange={() => setHasBmdc('no')} /> No, I am a student
            </label>
          </fieldset>
          {hasBmdc === 'yes' && (
            <label>
              {fl.bmdc}
              <input name="bmdc" required inputMode="numeric" maxLength={20} placeholder="Your BMDC registration number" />
            </label>
          )}
          {hasBmdc === 'no' && (
            <label>
              {fl.year}
              <select name="year" required defaultValue="">
                <option value="">Choose your year</option>
                {join.years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            {fl.idImg}
            <input type="file" name="idimg" required accept="image/jpeg,image/png,image/webp" />
          </label>
          <p className="sm">{join.idNote}</p>
          <label className="chk">
            <input type="checkbox" name="agree" required /> {join.agree}
          </label>
          {phase === 'closed' ? (
            <p className="ok">{join.closedNote}</p>
          ) : (
            <button className="btn btn-main" type="submit" disabled={sending}>
              {sending ? 'Sending…' : join.submit}
            </button>
          )}
          <p className="ok" role="status">{ok}</p>
        </form>
        )}
      </div>
    </section>
  );
}
