import { useMemo, useRef, useState } from 'react';
import { TRACKS, PROOF_POINTS, planById, gbp, type Plan, type TrackId } from '../../data/services';

// The 2 minute scorecard at /scorecard. The first question asks the size of the
// business and routes people to the sole trader or the established firm plans.
// Results show straight away; leaving details sends everything to Sam through
// /api/contact, so it lands in his inbox and on the projects page.

const PILLARS = [
  {
    id: 'found',
    name: 'Getting found locally',
    questions: [
      'When someone in your area searches Google for what you do, does your own mobile-friendly website come up (not just a Facebook page)?',
      'Is your Google Business Profile up to date, with recent photos, the areas you cover and a steady flow of recent reviews?',
      'Do you know how many calls or enquiries your website and Google profile brought in over the last 30 days?',
    ],
  },
  {
    id: 'bookings',
    name: 'Bookings and enquiries',
    questions: [
      'Can a new customer book, ask for a quote or send full job details online at 9pm, without waiting for you to pick up the phone?',
      'Does every enquiry get an instant reply (and a deposit or calendar link where it fits), so it does not go cold?',
      'Do past customers get asked automatically for a review, a repeat booking or their annual service?',
    ],
  },
  {
    id: 'automation',
    name: 'Admin and AI',
    questions: [
      'Do your enquiry forms, quotes, invoices and calendar talk to each other, so you never type the same customer details twice?',
      'Are you or your team using AI tools or automations to save at least 3 hours a week on quotes, emails or paperwork?',
      'Could you take on 20% more work without more admin in the evenings?',
    ],
  },
  {
    id: 'resilience',
    name: 'Running without you',
    questions: [
      'Do you own your customer list (emails and phone numbers in a simple system or spreadsheet), rather than relying on Facebook followers?',
      'Are your enquiry, booking and handover steps written down, so someone else could run them if you took two weeks off?',
      'If you wanted to step back or sell in the next few years, would a buyer find systems that run on their own, rather than everything in your head?',
    ],
  },
] as const;

type PillarId = (typeof PILLARS)[number]['id'];
const QUESTION_COUNT = PILLARS.reduce((n, p) => n + p.questions.length, 0);
const ANSWER_OPTIONS = [
  { value: 2, label: 'Yes' },
  { value: 1, label: 'Partly' },
  { value: 0, label: 'No' },
];

const OUTCOMES = [
  'More steady local enquiries from Google',
  'Stop playing phone tag over bookings or quotes',
  'Cut admin and quoting time with automation or AI',
  'Systems that let the business run without me',
];
const BLOCKERS = [
  'Too busy working or serving customers',
  'Not sure who to trust or what actually works',
  'Worried about big upfront agency fees',
  'Tried before and did not see a return',
];
const BUDGETS: Record<TrackId, string[]> = {
  solo: ['Under £30 a month', '£30 to £50 a month', '£50 to £100 a month', 'Over £100 a month'],
  sme: ['Under £200 a month', '£200 to £450 a month', '£450 to £950 a month', '£950 or more a month'],
};
const STEPPING_BACK = ['Yes', 'Maybe', 'No'];

const WHATSAPP = 'https://wa.me/447516330379';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Context {
  outcome: string;
  blocker: string;
  budget: string;
  steppingBack: string;
  other: string;
}

interface Recommendation {
  plan: Plan;
  reason: string;
}

function recommend(track: TrackId, total: number, scores: Record<PillarId, number>, ctx: Context): Recommendation {
  const pick = (id: string, reason: string): Recommendation => ({ plan: planById(id)!, reason });
  const saleFocus = ctx.steppingBack === 'Yes' || /without me/i.test(ctx.outcome);

  if (track === 'solo') {
    if (saleFocus) {
      return pick('booked', 'You want the business to keep bringing in work without you chasing every call. Booked gives you a website, online booking or enquiries, and automatic Google review requests for one fixed monthly price.');
    }
    if (total < 45 || scores.found < 50) {
      if (/^Over/.test(ctx.budget)) {
        return pick('essential', 'Right now people searching Google in your area are finding other businesses first. Essential gets you a proper mobile-friendly website for one fixed build price and a low monthly cost.');
      }
      return pick('all-in', 'Right now people searching Google in your area are finding other businesses first. All-In gets you a proper website with nothing to pay upfront.');
    }
    if (scores.bookings < 60) {
      return pick('booked', 'Your basics are in place, but calls and messages while you are working are easy to miss. Booked adds online booking or enquiries and automatic review requests.');
    }
    return pick('all-in', 'You are in good shape. All-In keeps your website, hosting, updates and Google profile looked after for one low monthly price.');
  }

  if (saleFocus) {
    return pick('saleable', 'Your answers point to getting the business ready to run, and possibly sell, without everything living in one person\'s head.');
  }
  if (/automation|AI/.test(ctx.outcome) && scores.automation < 60) {
    return pick('staff-ai', 'Your biggest win looks like admin time. This sets up practical AI helpers and automations for your team, then keeps improving them every month.');
  }
  if (total < 45 || scores.found < 50) {
    return pick('bronze', 'Buyers and customers check you online before they call. A stronger website and local search presence is the quickest payback.');
  }
  if (total < 75 || scores.bookings < 60 || scores.automation < 50) {
    return pick('silver', 'You have a decent presence, but enquiries, bookings and follow-ups are still handled by hand. Silver closes those gaps.');
  }
  return pick('gold', 'Your foundations are solid. The next step up comes from owning more of the searches that bring in work, and automating office admin.');
}

function headlineFor(total: number) {
  if (total < 40) return {
    title: 'Plenty of quick wins',
    text: 'Good news: the work is out there. People just are not finding you, or their enquiries are slipping through. A clean website and an automatic enquiry flow pay back fast.',
  };
  if (total < 70) return {
    title: 'Good business, leaky pipeline',
    text: 'Customers like what you do, but manual bookings, phone tag and no follow-up are costing you time and local jobs.',
  };
  return {
    title: 'Strong foundations',
    text: 'You are ahead of most local competitors. The next gains come from ranking for more searches and taking admin off your plate.',
  };
}

const chip = (selected: boolean) =>
  `rounded-lg border-2 px-3 py-3 text-sm font-semibold transition-colors ${
    selected ? 'border-amber-500 bg-amber-50 text-slate-900' : 'border-gray-200 bg-white text-slate-700 hover:border-amber-300'
  }`;
const selectClass = 'w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-purple-500 focus:border-transparent';
const inputClass = 'w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent';

export default function Scorecard() {
  const [track, setTrack] = useState<TrackId | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [ctx, setCtx] = useState<Context>({ outcome: '', blocker: '', budget: '', steppingBack: '', other: '' });
  const [error, setError] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [lead, setLead] = useState({ name: '', business: '', email: '' });
  const [honeypot, setHoneypot] = useState('');
  const [leadError, setLeadError] = useState('');
  const [sendStatus, setSendStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const mountedAt = useRef(typeof performance !== 'undefined' ? performance.now() : 0);
  const resultRef = useRef<HTMLDivElement>(null);

  const answered = Object.keys(answers).length;
  const progress = Math.round(((answered + (track ? 1 : 0)) / (QUESTION_COUNT + 1)) * 100);

  const result = useMemo(() => {
    if (!track || answered < QUESTION_COUNT) return null;
    let raw = 0;
    let q = 0;
    const scores = {} as Record<PillarId, number>;
    for (const pillar of PILLARS) {
      let pillarRaw = 0;
      for (let i = 0; i < pillar.questions.length; i++) pillarRaw += answers[q++] ?? 0;
      raw += pillarRaw;
      scores[pillar.id] = Math.round((pillarRaw / (pillar.questions.length * 2)) * 100);
    }
    const total = Math.round((raw / (QUESTION_COUNT * 2)) * 100);
    return { total, scores, rec: recommend(track, total, scores, ctx), headline: headlineFor(total) };
  }, [track, answers, answered, ctx]);

  const chooseTrack = (id: TrackId) => {
    setTrack(id);
    if (!BUDGETS[id].includes(ctx.budget)) setCtx(c => ({ ...c, budget: '' }));
    setShowResult(false);
  };

  const seeResult = () => {
    if (!track) {
      setError('Please choose the size of your business at the top first.');
      document.getElementById('scorecard-size')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (answered < QUESTION_COUNT) {
      setError(`Please answer all ${QUESTION_COUNT} questions (${answered} of ${QUESTION_COUNT} answered so far).`);
      return;
    }
    setError('');
    setShowResult(true);
    window.gtag?.('event', 'scorecard_complete', { track });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const reset = () => {
    setTrack(null);
    setAnswers({});
    setCtx({ outcome: '', blocker: '', budget: '', steppingBack: '', other: '' });
    setShowResult(false);
    setSendStatus('idle');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result || !track) return;
    if (!lead.name.trim()) return setLeadError('Please enter your name.');
    if (!EMAIL_RE.test(lead.email.trim())) return setLeadError('Please enter a valid email address, like name@example.com.');
    setLeadError('');
    setSendStatus('sending');

    let q = 0;
    const answerLines = PILLARS.flatMap(pillar => [
      `${pillar.name} (${result.scores[pillar.id]}%)`,
      ...pillar.questions.map(text => {
        const value = answers[q++];
        const label = ANSWER_OPTIONS.find(o => o.value === value)?.label ?? '?';
        return `  ${label}: ${text}`;
      }),
    ]);
    const plan = result.rec.plan;
    const message = [
      'Scorecard result',
      `Track: ${TRACKS[track].label}`,
      `Business: ${lead.business.trim() || '(not given)'}`,
      `Score: ${result.total}/100`,
      `Recommended: ${plan.name}, ${gbp(plan.monthly)} a month (${plan.terms})`,
      '',
      `Main outcome wanted: ${ctx.outcome || '(not given)'}`,
      `Held back by: ${ctx.blocker || '(not given)'}`,
      `Monthly budget: ${ctx.budget || '(not given)'}`,
      `Stepping back or selling soon: ${ctx.steppingBack || '(not given)'}`,
      `Anything else: ${ctx.other.trim() || '(nothing)'}`,
      '',
      ...answerLines,
    ].join('\n');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: lead.name.trim(),
          email: lead.email.trim(),
          message,
          company_website: honeypot,
          elapsedMs: Math.round(performance.now() - mountedAt.current),
          page: window.location.pathname,
        }),
      });
      const body = await res.json().catch(() => ({ ok: false }));
      if (!res.ok || !body.ok) throw new Error(body.error || `HTTP ${res.status}`);
      window.gtag?.('event', 'generate_lead', { method: 'scorecard', track });
      setSendStatus('sent');
    } catch {
      setSendStatus('error');
    }
  };

  let qIndex = 0;

  return (
    <div className="space-y-8">
      <div className="sticky top-20 z-20 bg-white/90 backdrop-blur rounded-full p-1 shadow-sm" aria-hidden="true">
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div className="h-full bg-amber-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <fieldset id="scorecard-size" className="bg-white rounded-2xl border border-gray-200 p-6 scroll-mt-32">
        <legend className="sr-only">Business size</legend>
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-2">Start here</p>
        <p className="text-lg font-semibold text-slate-900 mb-4">Which best describes your business?</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {(['solo', 'sme'] as TrackId[]).map(id => (
            <button key={id} type="button" aria-pressed={track === id} onClick={() => chooseTrack(id)} className={chip(track === id)}>
              {id === 'solo' ? 'Just me, or me and one other' : 'An established business with 3 or more staff'}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-3">This makes sure the recommendation and prices fit the size of your business.</p>
      </fieldset>

      {PILLARS.map(pillar => (
        <fieldset key={pillar.id} className="bg-white rounded-2xl border border-gray-200 p-6">
          <legend className="sr-only">{pillar.name}</legend>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-4">{pillar.name}</p>
          <div className="space-y-6">
            {pillar.questions.map(text => {
              const i = qIndex++;
              return (
                <div key={i}>
                  <p id={`sq-${i}`} className="font-medium text-slate-900 mb-3">{i + 1}. {text}</p>
                  <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby={`sq-${i}`}>
                    {ANSWER_OPTIONS.map(option => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={answers[i] === option.value}
                        onClick={() => setAnswers(a => ({ ...a, [i]: option.value }))}
                        className={chip(answers[i] === option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-1">Last step</p>
          <p className="text-lg font-semibold text-slate-900">A little about what you want</p>
          <p className="text-sm text-gray-500">Optional, but it makes the recommendation fit better.</p>
        </div>
        <div>
          <label htmlFor="sc-outcome" className="block text-sm font-medium text-slate-700 mb-1">What do you most want in the next 90 days?</label>
          <select id="sc-outcome" className={selectClass} value={ctx.outcome} onChange={e => setCtx({ ...ctx, outcome: e.target.value })}>
            <option value="">Choose one</option>
            {OUTCOMES.map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="sc-blocker" className="block text-sm font-medium text-slate-700 mb-1">What has held you back from sorting it so far?</label>
          <select id="sc-blocker" className={selectClass} value={ctx.blocker} onChange={e => setCtx({ ...ctx, blocker: e.target.value })}>
            <option value="">Choose one</option>
            {BLOCKERS.map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="sc-budget" className="block text-sm font-medium text-slate-700 mb-1">If it clearly paid for itself, what monthly budget feels comfortable?</label>
          <select id="sc-budget" className={selectClass} value={ctx.budget} disabled={!track} onChange={e => setCtx({ ...ctx, budget: e.target.value })}>
            <option value="">{track ? 'Choose one' : 'Choose your business size first'}</option>
            {track && BUDGETS[track].map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <p id="sc-stepping" className="block text-sm font-medium text-slate-700 mb-2">Are you thinking of stepping back or selling in the next 1 to 3 years?</p>
          <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby="sc-stepping">
            {STEPPING_BACK.map(o => (
              <button key={o} type="button" aria-pressed={ctx.steppingBack === o} onClick={() => setCtx({ ...ctx, steppingBack: o })} className={chip(ctx.steppingBack === o)}>
                {o}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="sc-other" className="block text-sm font-medium text-slate-700 mb-1">Anything else? The towns you cover, the work you do, or what frustrates you most.</label>
          <textarea id="sc-other" rows={3} className={inputClass} value={ctx.other} onChange={e => setCtx({ ...ctx, other: e.target.value })} />
        </div>

        <button type="button" onClick={seeResult} className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-4 rounded-lg transition-colors">
          See my score
        </button>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </div>

      {showResult && result && track && (
        <div ref={resultRef} className="scroll-mt-32 space-y-6" aria-live="polite">
          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-400 mb-4">Your result: {TRACKS[track].label}</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="flex-shrink-0 w-28 h-28 rounded-full border-4 border-amber-400 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">{result.total}</span>
                <span className="text-xs text-gray-300">out of 100</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">{result.headline.title}</h2>
                <p className="text-gray-200">{result.headline.text}</p>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {PILLARS.map(pillar => (
                <div key={pillar.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{pillar.name}</span>
                    <span>{result.scores[pillar.id]}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${result.scores[pillar.id]}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border-2 border-amber-500 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-2">Recommended for you</p>
            <h3 className="text-2xl font-bold text-slate-900">
              {result.rec.plan.name}: {gbp(result.rec.plan.monthly)} a month
            </h3>
            <p className="text-sm text-gray-500 mb-4">{result.rec.plan.terms}</p>
            <p className="text-slate-700 mb-4">{result.rec.reason}</p>
            <ul className="space-y-2 text-sm text-gray-700 mb-4">
              {result.rec.plan.includes.map(item => (
                <li key={item} className="flex gap-2">
                  <svg className="w-4 h-4 mt-0.5 text-success-green flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-amber-800 bg-amber-50 rounded-lg p-3">{result.rec.plan.unlock}</p>
            {track === 'sme' && (
              <ul className="mt-4 grid sm:grid-cols-3 gap-3">
                {PROOF_POINTS.map(point => (
                  <li key={point.client} className="bg-gray-50 rounded-lg p-3 text-sm">
                    <span className="block font-semibold text-slate-900">{point.client}</span>
                    <span className="text-gray-600">{point.result}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm">
              <a href={`/pricing#${track === 'solo' ? 'sole-traders' : 'established'}`} className="text-ai-purple font-semibold hover:underline">
                Compare all the {track === 'solo' ? 'sole trader' : 'established firm'} plans &rarr;
              </a>
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
            {sendStatus === 'sent' ? (
              <div role="status">
                <h3 className="text-xl font-bold text-slate-900 mb-2">Thanks, {lead.name.trim().split(' ')[0]}</h3>
                <p className="text-slate-600">Sam has your results and will reply to {lead.email.trim()} personally, usually within a working day.</p>
              </div>
            ) : (
              <form onSubmit={send} noValidate className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Want Sam to go through this with you?</h3>
                  <p className="text-slate-600 text-sm">Leave your details and he will reply personally with what he would fix first. Free, and no sales spam.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="sc-name" className="block text-sm font-medium text-slate-700 mb-1">Your name</label>
                    <input id="sc-name" autoComplete="name" className={inputClass} value={lead.name} onChange={e => setLead({ ...lead, name: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="sc-business" className="block text-sm font-medium text-slate-700 mb-1">Business name and town</label>
                    <input id="sc-business" autoComplete="organization" placeholder="e.g. Smith Plumbing, Norwich" className={inputClass} value={lead.business} onChange={e => setLead({ ...lead, business: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label htmlFor="sc-email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input id="sc-email" type="email" inputMode="email" autoComplete="email" className={inputClass} value={lead.email} onChange={e => setLead({ ...lead, email: e.target.value })} />
                </div>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="sc-website">Leave this empty</label>
                  <input id="sc-website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
                </div>
                {leadError && <p className="text-sm text-red-600" role="alert">{leadError}</p>}
                {sendStatus === 'error' && (
                  <p className="text-sm text-red-600" role="alert">
                    That did not send. Please try again, or <a className="underline" href={`${WHATSAPP}?text=${encodeURIComponent(`Hi Sam, I did your scorecard and got ${result.total}/100. It recommended ${result.rec.plan.name}.`)}`}>message Sam on WhatsApp</a>.
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button type="submit" disabled={sendStatus === 'sending'} className="bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                    {sendStatus === 'sending' ? 'Sending...' : 'Send my results to Sam'}
                  </button>
                  <a
                    href={`${WHATSAPP}?text=${encodeURIComponent(`Hi Sam, I did your scorecard and got ${result.total}/100. It recommended ${result.rec.plan.name}. Could we have a quick chat?`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-center border-2 border-slate-200 hover:border-slate-300 text-slate-900 font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    Or message on WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>

          <button type="button" onClick={reset} className="text-sm text-gray-500 hover:text-slate-900 underline">
            Start again
          </button>
        </div>
      )}
    </div>
  );
}
