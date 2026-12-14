import Link from 'next/link';
import Form from '@/components/Form';
import AuthShell from '@/components/AuthShell';
import { meta } from '@/lib/site';
export const metadata = meta('Log in', 'Log in to RouteX AI to see and manage your saved trips.', '/login', true);

export default function Login({ searchParams }) {
  const next = typeof searchParams.next === 'string' && /^\/[a-zA-Z0-9\-_/?=&%.,+]*$/.test(searchParams.next) && !searchParams.next.startsWith('//') ? searchParams.next : '/dashboard';
  return (
    <AuthShell><div className="card authcard">
      <h1>Welcome back</h1>
      <p className="muted">Your next journey is just one login away.</p>
      {searchParams.registered && <p className="msg ok" role="status">Account created. Log in to continue.</p>}
      {searchParams.reset && <p className="msg ok" role="status">Password updated. Log in with your new password.</p>}
      <Form action="/api/auth/login" submit="Log in" redirect={next} success="Logged in."
        fields={[{ name: 'email', label: 'Email address', type: 'email', auto: 'email' }, { name: 'password', label: 'Password', type: 'password', auto: 'current-password' }, { name: 'remember', type: 'checkbox', label: 'Remember me' }]}
        footer={<p className="sm authlinks"><Link href="/forgot-password">Forgot password?</Link><span>Don’t have an account? <Link href="/signup">Sign up</Link></span><Link href="/plan">Continue as guest</Link></p>} />
    </div></AuthShell>
  );
}
