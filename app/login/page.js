import Link from 'next/link';
import Form from '@/components/Form';
import { meta } from '@/lib/site';
export const metadata = meta('Log in', 'Log in to RouteX AI to see and manage your saved trips.', '/login', true);

export default function Login({ searchParams }) {
  const next = typeof searchParams.next === 'string' && /^\/[a-zA-Z0-9\-_/?=&%.,+]*$/.test(searchParams.next) && !searchParams.next.startsWith('//') ? searchParams.next : '/dashboard';
  return (
    <div className="auth"><div className="card">
      <h1 style={{ fontSize: '2rem' }}>Welcome back</h1>
      {searchParams.registered && <p className="msg ok" role="status">Account created. Log in to continue.</p>}
      {searchParams.reset && <p className="msg ok" role="status">Password updated. Log in with your new password.</p>}
      <Form action="/api/auth/login" submit="Log in" redirect={next} success="Logged in."
        fields={[{ name: 'email', label: 'Email address', type: 'email', auto: 'email' }, { name: 'password', label: 'Password', type: 'password', auto: 'current-password' }]}
        footer={<p className="sm" style={{ marginTop: 14 }}><Link href="/forgot-password">Forgot password?</Link><br />New here? <Link href="/signup">Create an account</Link></p>} />
    </div></div>
  );
}
