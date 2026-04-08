import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OTPVerify } from './OTPVerify';

export const metadata: Metadata = { title: 'Verify Email' };

export default function VerifyOTPPage() {
  return (
    <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>Loading...</div>}>
      <OTPVerify />
    </Suspense>
  );
}
