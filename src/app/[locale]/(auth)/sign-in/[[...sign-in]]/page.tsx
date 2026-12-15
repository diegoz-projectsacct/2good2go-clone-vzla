import { SignIn } from "@clerk/nextjs";

// Clerk's component on our own route. Email code + Google are enabled in the Clerk dashboard.
export default async function SignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <SignIn
      path={`/${locale}/sign-in`}
      routing="path"
      signUpUrl={`/${locale}/sign-up`}
      fallbackRedirectUrl={`/${locale}/auth-callback`}
    />
  );
}
