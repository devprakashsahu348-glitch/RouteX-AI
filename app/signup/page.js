import Link from 'next/link';
import Form from '@/components/Form';
import AuthShell from '@/components/AuthShell';
import { meta } from '@/lib/site';
export const metadata = meta('Create account', 'Create a free RouteX AI account to save journeys and open them later.', '/signup', true);

export default function Signup() {
  return (
    <AuthShell><div className="card authcard">
      <h1>Start your journey with us</h1>
      <p className="muted">Create your account and explore unlimited travel possibilities.</p>
      <Form action="/api/auth/signup" submit="Create account" redirect="/login?registered=1" success="Account created."
        fields={[
          { name: 'name', label: 'Full name', auto: 'name' },
          { name: 'email', label: 'Email address', type: 'email', auto: 'email' },
          { name: 'phone', label: 'Mobile number', type: 'phone' },
          { name: 'password', label: 'Password', type: 'password', auto: 'new-password', min: 8, hint: '8 or more characters with upper case, lower case and a number.' },
          { name: 'confirm', label: 'Confirm password', type: 'password', auto: 'new-password', min: 8 },
          { name: 'terms', type: 'checkbox', required: true, label: <>I agree to the <Link href="/terms">terms and conditions</Link> and <Link href="/privacy">privacy policy</Link>.</> },
        ]}
        footer={<p className="sm authlinks"><span>Already have an account? <Link href="/login">Log in</Link></span><Link href="/plan">Continue as guest</Link></p>} />
    </div></AuthShell>
  );
}
