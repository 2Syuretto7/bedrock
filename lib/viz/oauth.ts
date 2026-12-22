import type { Message } from "./sequence";

/**
 * Signing in to a site with another service, step by step, and the two
 * attacks its random values are there to stop. The tests work the shown
 * challenge out of the verifier again.
 */
export const THREATS = ["none", "a forged callback", "a stolen code"] as const;
export type Threat = (typeof THREATS)[number];
export const PARTIES = ["Browser", "Your site", "Provider"];

/** The site's secret for one sign-in, and the SHA-256 of it, in base64url, that it shows beforehand. */
export const VERIFIER = "k7Qd2vXw9LmZ";
export const CHALLENGE = "b_NC0Nwkig9XBKqcu2gjrRVfrLN3OTPfUe6Tyrx_bTw";
export const STATE = "s81f";

export type SignIn = { messages: Message[]; signedIn: boolean };

export function signIn(threat: Threat): SignIn {
  if (threat === THREATS[1])
    return {
      signedIn: false,
      messages: [
        {
          from: 0,
          to: 1,
          text: "/callback?code=evil&state=?",
          note: "Another page sends the browser to your callback with a code of the attacker's, to sign the person in to the attacker's account unnoticed.",
        },
        {
          from: 1,
          to: 1,
          text: "state not in this session",
          note: "Your site gave this browser no such state. It never began a sign-in, so it stops here.",
        },
        { from: 1, to: 0, text: "400", note: "The code is not even looked at." },
      ],
    };
  const start: Message[] = [
    { from: 0, to: 1, text: "GET /login", note: "The person presses Sign in with the provider." },
    {
      from: 1,
      to: 0,
      text: `302, state=${STATE}`,
      note: `Your site makes up a state and a verifier, keeps both in the session, and sends the browser to the provider with the state and the verifier's hash, ${CHALLENGE.slice(0, 8)}…`,
    },
    {
      from: 0,
      to: 2,
      text: "signs in, agrees",
      note: "The password goes to the provider's own page, and your site never sees it. The provider says what your site asks for.",
    },
    {
      from: 2,
      to: 0,
      text: "302, code=c4e9",
      note: "The provider sends the browser back to your callback with a code. The code is good for one use, for a minute or so, and is no key by itself.",
    },
  ];
  if (threat === THREATS[2])
    return {
      signedIn: false,
      messages: [
        ...start,
        {
          from: 2,
          to: 2,
          text: "thief: code=c4e9, verifier?",
          note: "The code went through the browser, where another app or a log may have read it. The thief sends it to the provider first.",
        },
        {
          from: 2,
          to: 2,
          text: "hash does not match: 400",
          note: "The provider hashes the verifier it is given and compares it with the hash it was shown at the start. The thief never had the verifier, so the code is worth nothing.",
        },
      ],
    };
  return {
    signedIn: true,
    messages: [
      ...start,
      {
        from: 0,
        to: 1,
        text: `/callback, state=${STATE}`,
        note: "The browser brings the code to your site, which checks first that the state is the one in this browser's session.",
      },
      {
        from: 1,
        to: 2,
        text: "code + verifier + secret",
        note: "Your server asks the provider directly, with the code, the verifier and its own client secret. None of this passes through the browser.",
      },
      {
        from: 2,
        to: 1,
        text: "access token, id token",
        note: "The id token says who the person is, signed by the provider. The access token lets your site ask for what was agreed to, and no more.",
      },
      {
        from: 1,
        to: 0,
        text: "Set-Cookie: session",
        note: "Your site finds or makes its own user and starts an ordinary session. The provider's part is over.",
      },
    ],
  };
}
