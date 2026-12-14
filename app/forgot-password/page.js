import Link from 'next/link';
import Form from '@/components/Form';
import AuthShell from '@/components/AuthShell';
import { meta } from '@/lib/site';
export const metadata = meta('Forgot password', 'Request a link to reset your RouteX AI password.', '/forgot-password', true);

export default function Forgot() {
  return (
    <AuthShell><div className="card authcard">
      <h1>Reset your password</h1>
      <p className="muted sm">Enter your registered email. We will send a one-time link.</p>
      <Form action="/api/auth/forgot" submit="Send reset link" success="Check your email."
        fields={[{ name: 'email', label: 'Email address', type: 'email', auto: 'email' }]}
        footer={<p className="sm" style={{ marginTop: 14 }}><Link href="/login">Back to log in</Link></p>} />
    </div></AuthShell>
  );
}
