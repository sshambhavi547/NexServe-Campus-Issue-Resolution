import { RegisterForm } from '@/components/auth/RegisterForm';
import { AuthIllustration } from '@/components/auth/AuthIllustration';

export function RegisterPage() {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <AuthIllustration />
      <div className="flex items-center justify-center bg-surface dark:bg-ink-950 px-6 py-12">
        <div className="w-full max-w-sm">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
