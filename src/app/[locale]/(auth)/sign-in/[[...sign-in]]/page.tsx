import { SignIn } from "@clerk/nextjs";

// Clerk's component on our own route. Email code + Google are enabled in the Clerk dashboard.
export default function SignInPage({ params }: { params: { locale: string } }) {
  return (
    <SignIn
      path={`/${params.locale}/sign-in`}
      routing="path"
      signUpUrl={`/${params.locale}/sign-up`}
      fallbackRedirectUrl={`/${params.locale}/auth-callback`}
    />
  );
}
