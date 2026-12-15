import { SignUp } from "@clerk/nextjs";

export default async function SignUpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <SignUp
      path={`/${locale}/sign-up`}
      routing="path"
      signInUrl={`/${locale}/sign-in`}
      fallbackRedirectUrl={`/${locale}/auth-callback`}
    />
  );
}
