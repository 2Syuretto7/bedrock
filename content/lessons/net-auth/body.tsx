import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { CrossOrigin, OAuthSignIn } from "@/components/viz/lazy";

/** Networking and web APIs, lesson 8: authentication. */
export default function Body() {
  return (
    <>
      <p>
        Two questions hide in the word: who are you, <strong className="font-medium">authentication</strong>, and may
        you do this, <strong className="font-medium">authorisation</strong>. The first fails with a 401 and the second
        with a 403. This lesson is about the first, and about the attacks that have shaped every answer to it.
      </p>

      <h2 className="text-h4">Passwords</h2>
      <Principle name="Store what can check a password, not the password">
        <p>
          Databases get stolen. If the table holds passwords, the thief has every account, and the same people&rsquo;s
          accounts elsewhere. So keep a <strong className="font-medium">hash</strong>, which is easy to work out from
          the password and gives no way back. When someone signs in, hash what they typed and compare.
        </p>
      </Principle>
      <TryIt id="nu-try-password">
        <p>
          Asha and Ravi have the same password and yet different hashes, because each has a random{" "}
          <strong className="font-medium">salt</strong>. Each guess costs as long as a sign-in does. Make the rounds ten
          times fewer, and the thief guesses ten times as fast.
        </p>
      </TryIt>
      <Principle name="A salt for each, and slow on purpose">
        <p>
          Without a salt, one table of the hashes of common passwords opens every account at once, and equal passwords
          show. A salt makes the thief start again for each person. And SHA-256 alone is far too fast: one graphics card
          tries billions a second. Argon2id and bcrypt are slow by design, and hard on memory too. Use one of those from
          a library, and never a loop of your own like the one above.
        </p>
      </Principle>
      <Slot id="pa-passwords" />

      <h2 className="text-h4">Staying signed in</h2>
      <Definition term="Session">
        <p>
          A row on the server that says who a browser belongs to, under a long random id. The browser is given the id in
          a <strong className="font-medium">cookie</strong>, a small text that it sends back with every request to that
          site by itself. The id means nothing without the row, and deleting the row signs the browser out at once.
        </p>
      </Definition>
      <TryIt id="nu-try-session">
        <p>
          The test client keeps cookies as a browser does. <Code>current_user</Code> turns the cookie into a name or
          raises a 401, and any handler that needs a user depends on it. Once the server forgets the session, the cookie
          is worth nothing.
        </p>
      </TryIt>
      <Table
        label="What to say about a session's cookie"
        columns={["Word", "The browser then"]}
        rows={[
          [<Code key="w">HttpOnly</Code>, "keeps it from the page's scripts, so an injected one cannot read it"],
          [<Code key="w">Secure</Code>, "sends it only over TLS"],
          [
            <Code key="w">SameSite=Lax</Code>,
            "leaves it out of requests that other sites cause, except when a link is followed",
          ],
          [<Code key="w">Max-Age=604800</Code>, "forgets it after a week"],
        ]}
      />
      <Gap>
        <p>
          Do not say &ldquo;no such user&rdquo; to one stranger and &ldquo;wrong password&rdquo; to another: that tells
          them who has an account. Say the same thing in the same time. And limit the tries, since a slow hash does
          little against <Code>123456</Code>.
        </p>
      </Gap>
      <Slot id="pa-sessions" />

      <h2 className="text-h4">Tokens that speak for themselves</h2>
      <Definition term="Signed token">
        <p>
          Claims, such as who and until when, followed by a signature that only the holder of a key can make. Any server
          that has the key can check it without asking a database. A <strong className="font-medium">JWT</strong> is the
          usual form: a header, the claims and the signature, each in base64url, joined by dots.
        </p>
      </Definition>
      <TryIt id="nu-try-token">
        <p>
          The middle part is not encrypted. Paste it into any decoder and it is there to read, so nothing secret belongs
          in it. But with the name changed, the signature no longer fits, and only <Code>KEY</Code> can make a new one.
        </p>
      </TryIt>
      <Table
        label="A session or a signed token"
        columns={["", "Session", "Signed token"]}
        rows={[
          ["Checked by", "looking the id up", "working out the signature"],
          ["Ends", "whenever the row is deleted", "when it expires, and not before"],
          ["Good for", "one site and its pages", "many services that share a key"],
        ]}
      />
      <Gap>
        <p>
          Check the signature first, and with the algorithm you chose. The header of a JWT names one, and early
          libraries believed it: a token that said <Code>&quot;alg&quot;: &quot;none&quot;</Code> needed no signature at
          all. A token cannot be taken back either, so let it live for minutes, and give out new ones from a session.
        </p>
      </Gap>
      <Slot id="tk-signed" />

      <Definition term="API key">
        <p>
          A password for a program: a long random text, sent as <Code>Authorization: Bearer shop_9f2c…</Code>. The
          server shows it once and keeps only a hash, and a fast hash is enough, since nobody can guess 32 random bytes.
          Give each program its own, with only the rights it needs, so that one can be replaced without the others.
        </p>
      </Definition>
      <Principle name="A key in a page is public">
        <p>
          Whatever reaches a browser can be read by its owner. A key also leaks from an address, since servers log
          those, and from a repository, where its history keeps it after you delete it. Keep keys on the server, in the
          environment, and let the page call your server, which calls the API.
        </p>
      </Principle>
      <Slot id="tk-keys" />

      <h2 className="text-h4">Whose page is asking</h2>
      <Definition term="Origin">
        <p>
          The scheme, the host and the port of a page. A page may send a request to any address, but its scripts may
          read the reply only if it comes from the page&rsquo;s <strong className="font-medium">own origin</strong>, or
          if the reply says otherwise in <Code>Access-Control-Allow-Origin</Code>. That is CORS. Otherwise any page you
          visit could read your bank&rsquo;s, with your cookies.
        </p>
      </Definition>
      <p>
        In the visual below a page of <Code>shop.example</Code> calls an API. Change where the API is, what is sent and
        what the API says, and watch what the browser does with it.
      </p>
      <Interactive name="The browser in between">
        <p className="text-body text-ink-secondary">
          Find the case where the API does the work and the page never learns of it, and the case where the browser asks
          first.
        </p>
        <CrossOrigin />
      </Interactive>
      <Slot id="or-origins" />

      <Principle name="CORS protects the visitor, not the server">
        <p>
          The rule is kept by browsers. A Python script or <Code>curl</Code> sends what it likes and reads what comes
          back. So CORS is no way to keep strangers out of an API: that is what the 401 is for.
        </p>
      </Principle>
      <Definition term="Forged request">
        <p>
          A page elsewhere holds a hidden form that posts to <Code>bank.example/pay</Code>, and submits it by itself.
          The browser adds the bank&rsquo;s cookie, and the bank sees a signed-in customer. The attacker cannot read the
          reply and does not need to. It is called cross-site request forgery, or CSRF.
        </p>
      </Definition>
      <Principle name="Three ways to stop it">
        <p>
          <Code>SameSite=Lax</Code> leaves the cookie out of such a request, and browsers now assume it. A random value
          in each form, which the other page cannot read, shows that the form was yours. And the browser&rsquo;s{" "}
          <Code>Origin</Code> header, which no page can set, says where a POST came from. A token that your own script
          puts in <Code>Authorization</Code> is never sent by itself, so it cannot be forged this way. And let no GET
          change anything, since a picture&rsquo;s address is enough to send one.
        </p>
      </Principle>
      <Slot id="or-forged" />

      <h2 className="text-h4">Signing in with another service</h2>
      <Definition term="OAuth">
        <p>
          A way to let a site do something for you at another service without giving it your password. You sign in at
          the <strong className="font-medium">provider</strong>, which asks whether the site may have the{" "}
          <strong className="font-medium">scopes</strong> it asks for, and gives the site a token good for those alone.
        </p>
      </Definition>
      <p>Follow it below, first as it should go, and then with someone interfering.</p>
      <Interactive name="Sign in with a provider">
        <p className="text-body text-ink-secondary">
          Note what passes through the browser and what does not. Then try the two attacks, and find the value that
          stops each.
        </p>
        <OAuthSignIn />
      </Interactive>
      <Example name="The address the browser is sent to">
        <CodeBlock label="authorise.txt">{`https://provider.example/authorize
  ?response_type=code
  &client_id=shop
  &redirect_uri=https://shop.example/callback
  &scope=openid email
  &state=s81f
  &code_challenge=b_NC0Nwkig9XBKqcu2gj…
  &code_challenge_method=S256`}</CodeBlock>
        <p>
          Nothing in it is secret, since the browser shows it. The provider sends codes only to addresses the site
          registered beforehand, so a changed <Code>redirect_uri</Code> gets nothing.
        </p>
      </Example>
      <Principle name="A key is not a name">
        <p>
          An access token opens an API and says nothing about who brought it, as a hotel key says nothing about the
          guest. To know who signed in, use the <strong className="font-medium">id token</strong> of OpenID Connect,
          which is OAuth with names: it is signed, says who, and says which site it is for. Check all three.
        </p>
      </Principle>
      <Check>
        <p>
          A developer keeps a user&rsquo;s JWT in <Code>localStorage</Code>, good for 30 days, with the user&rsquo;s
          role in it. Name two things that could go wrong.
        </p>
        <Answer>
          <p>
            Any script on the page can read <Code>localStorage</Code>, so one injected script takes the token away,
            where an HttpOnly cookie would have stayed. And for 30 days nothing can end it: not signing out, not a
            changed password, and not taking the role away, since the token still says it.
          </p>
        </Answer>
      </Check>
      <Slot id="oa-flow" />

      <Next>
        <NextLesson id="net-performance">
          What happens when many ask at once: where the time goes, what need not be asked again, how a server says no,
          and how a client takes it.
        </NextLesson>
        <p>
          <strong className="font-medium">Keys for models.</strong> An API key to a language model is money, for anyone
          who holds it. Keeping it on a server of yours, with a limit for each user, is the first thing an application
          built on one has to do.
        </p>
      </Next>
    </>
  );
}
