'use client';
export default function Error({ reset }) {
  return (<div className="wrap sec"><h1>Something went wrong</h1><p>The page could not load. Try again, and if it keeps happening write to us from the contact page.</p><button className="btn" onClick={reset}>Try again</button></div>);
}
