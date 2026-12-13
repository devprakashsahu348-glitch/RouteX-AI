import Link from 'next/link';
import Form from '@/components/Form';
import { meta } from '@/lib/site';
export const metadata = meta('Create account', 'Create a free RouteX AI account to save journeys and open them later.', '/signup', true);

export default function Signup() {
  return (
    <div className="auth"><div className="card">
      <h1 style={{ fontSize: '2rem' }}>Create your account</h1>
      <p className="muted sm">By signing up you agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p>
      <Form action="/api/auth/signup" submit="Create account" redirect="/login?registered=1" success="Account created."
        fields={[
          { name: 'name', label: 'Full name', auto: 'name' },
          { name: 'email', label: 'Email address', type: 'email', auto: 'email' },
          { name: 'password', label: 'Password', type: 'password', auto: 'new-password', min: 8, hint: '8 or more characters with upper case, lower case and a number.' },
          { name: 'confirm', label: 'Confirm password', type: 'password', auto: 'new-password', min: 8 },
        ]}
        footer={<p className="sm" style={{ marginTop: 14 }}>Already registered? <Link href="/login">Log in</Link></p>} />
    </div></div>
  );
}
