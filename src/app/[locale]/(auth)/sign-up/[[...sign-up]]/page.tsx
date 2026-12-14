import { SignUp } from "@clerk/nextjs";

export default function SignUpPage({ params }: { params: { locale: string } }) {
  return (
    <SignUp
      path={`/${params.locale}/sign-up`}
      routing="path"
      signInUrl={`/${params.locale}/sign-in`}
      fallbackRedirectUrl={`/${params.locale}/auth-callback`}
    />
  );
}
