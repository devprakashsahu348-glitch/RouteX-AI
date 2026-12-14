import Link from 'next/link';
import Form from '@/components/Form';
import AuthShell from '@/components/AuthShell';
import { meta } from '@/lib/site';
export const metadata = meta('Choose a new password', 'Set a new password for your RouteX AI account.', '/reset-password', true);

export default function Reset({ searchParams }) {
  const token = typeof searchParams.token === 'string' ? searchParams.token : '';
  return (
    <AuthShell><div className="card authcard">
      <h1>Choose a new password</h1>
      {/^[a-f0-9]{64}$/.test(token) ? (
        <Form action="/api/auth/reset" submit="Update password" redirect="/login?reset=1" success="Password updated." hidden={{ token }}
          fields={[{ name: 'password', label: 'New password', type: 'password', auto: 'new-password', min: 8 }, { name: 'confirm', label: 'Confirm new password', type: 'password', auto: 'new-password', min: 8 }]} />
      ) : <p className="msg err" role="alert">This reset link is missing or broken. <Link href="/forgot-password">Request a new one</Link>.</p>}
    </div></AuthShell>
  );
}
