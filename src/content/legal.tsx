/**
 * Privacy policy and Terms of use.
 * Written for India's IT Rules 2011 (privacy policy and grievance officer on the website) and the
 * Digital Personal Data Protection Act 2023 (notice, consent, rights; Rules fully in force 13 May 2027).
 * Have a lawyer review before launch.
 *
 * <Ph> marks details the client must supply or confirm (shown highlighted on the page until replaced).
 */
import Link from "next/link";
import { contact } from "./site";

export const Ph = ({ children }: { children: React.ReactNode }) => <span className="ph">{children}</span>;
const Mail = () => <a href={`mailto:${contact.email}`}>{contact.email}</a>;

export type LegalSection = { id: string; title: string; body: React.ReactNode };

export const privacy: LegalSection[] = [
  {
    id: "pp-who",
    title: "Who we are",
    body: (
      <>
        <p>
          Beyond Spaces is an interior and spatial design studio led by Krupa Shah, operated by{" "}
          <Ph>[legal entity name]</Ph>, <Ph>[registered address]</Ph> (&quot;Beyond Spaces&quot;, &quot;the
          studio&quot;, &quot;we&quot;, &quot;us&quot;).
        </p>
        <p>
          This policy explains what personal data we collect through this website and when you get in touch with us, why
          we collect it, and the choices and rights you have. For the purposes of India&apos;s Digital Personal Data
          Protection Act, 2023, we are the Data Fiduciary for this data.
        </p>
      </>
    ),
  },
  {
    id: "pp-collect",
    title: "What we collect",
    body: (
      <>
        <h3>What you give us</h3>
        <ul>
          <li>The reason for your enquiry</li>
          <li>Your name and email address</li>
          <li>Your phone number and city, if you choose to share them</li>
          <li>
            Your message, and anything you send us later, such as floor plans, photographs of your space, budgets and
            timelines
          </li>
        </ul>
        <h3>What is recorded automatically</h3>
        <p>
          Like most websites, our hosting provider keeps short-term technical logs (IP address, browser type, the pages
          requested and the time of each request) so the site stays secure and working. We do not use these logs to
          identify you.
        </p>
        <p>
          We do not ask for, and ask you not to send us, sensitive information such as financial account details, health
          information or government identity numbers through this website.
        </p>
      </>
    ),
  },
  {
    id: "pp-use",
    title: "How we use it",
    body: (
      <>
        <ul>
          <li>To reply to your enquiry and arrange a conversation</li>
          <li>To prepare a proposal for your project</li>
          <li>
            If you engage us, to deliver our services: design, project management, procurement, exports and
            collaborations
          </li>
          <li>To keep the records Indian law requires, such as tax and accounting records for clients</li>
          <li>To keep this website secure and prevent misuse</li>
        </ul>
        <p>
          We do not sell your personal data, use it for advertising, or make automated decisions about you. We will only
          send you news or updates if you have asked us to.
        </p>
      </>
    ),
  },
  {
    id: "pp-basis",
    title: "Your consent",
    body: (
      <>
        <p>
          When you send us an enquiry, you consent to us using the details you provide for the purposes above. If you
          become a client, we also process your data as needed to carry out our agreement with you and to comply with
          the law.
        </p>
        <p>
          You can withdraw your consent at any time, as easily as you gave it, by writing to <Mail />. Withdrawing
          consent does not affect anything we did before you withdrew it, but we may no longer be able to continue a
          conversation or project that depends on it.
        </p>
      </>
    ),
  },
  {
    id: "pp-share",
    title: "Who we share it with",
    body: (
      <>
        <p>We share personal data only when we need to, and only what is needed:</p>
        <ul>
          <li>
            <strong>Service providers</strong> who run parts of our business for us under contract, such as website
            hosting (<Ph>[Vercel]</Ph>) and email, including delivery of the enquiry form (<Ph>[Google Workspace]</Ph>).
            They may use your data only to provide their service to us.
          </li>
          <li>
            <strong>Google reCAPTCHA</strong>, which protects the enquiry form from spam and abuse. It collects
            hardware and software information (such as device and browser data) and sends it to Google for analysis.
            Its use is subject to Google&apos;s{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
              Terms of Service
            </a>
            .
          </li>
          <li>
            <strong>Project partners.</strong> If you engage us, we share relevant details with the architects,
            consultants, contractors, craftspeople and vendors working on your project, with your knowledge.
          </li>
          <li>
            <strong>Authorities</strong>, where we are required to by law or to protect our rights.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "pp-where",
    title: "Where it is stored",
    body: (
      <p>
        Your data is stored by us and our service providers in India and in other countries where those providers
        operate. Where data leaves India, we rely on providers who protect it to a standard consistent with this policy,
        and we transfer it only as Indian law permits.
      </p>
    ),
  },
  {
    id: "pp-keep",
    title: "How long we keep it",
    body: (
      <>
        <ul>
          <li>
            Enquiries that do not become projects: up to <Ph>24 months</Ph> after our last contact, then deleted
          </li>
          <li>
            Client records: for the length of the project, and afterwards for as long as Indian tax and accounting law
            requires
          </li>
          <li>
            Technical logs: up to <Ph>90 days</Ph>
          </li>
        </ul>
        <p>If you ask us to delete your data, we will do so unless the law requires us to keep it.</p>
      </>
    ),
  },
  {
    id: "pp-protect",
    title: "How we protect it",
    body: (
      <p>
        We follow reasonable security practices: the site is served only over an encrypted connection (HTTPS), access to
        enquiries is limited to the people at the studio who need it, and we work with established providers. No system
        is completely secure, but if a breach affecting your data occurs, we will inform you and the authorities as the
        law requires.
      </p>
    ),
  },
  {
    id: "pp-rights",
    title: "Your rights",
    body: (
      <>
        <p>You have the right to:</p>
        <ul>
          <li>Ask for a summary of the personal data we hold about you and how we use it</li>
          <li>Ask us to correct, complete or update it</li>
          <li>Ask us to delete it</li>
          <li>Withdraw your consent</li>
          <li>Have a grievance about how we handle your data resolved</li>
          <li>Nominate someone to exercise these rights for you in the event of your death or incapacity</li>
        </ul>
        <p>
          To use any of these rights, write to <Mail />. We may need to confirm your identity first, and we will respond
          within one month.
        </p>
      </>
    ),
  },
  {
    id: "pp-cookies",
    title: "Cookies",
    body: (
      <p>
        This website does not use cookies for tracking or advertising, and does not currently use analytics. Our fonts,
        images and films are served from our own website, not third-party services. The one exception is the enquiry
        form: when you use it, Google reCAPTCHA loads and may set its own cookies to tell people from automated spam.
        If this changes, we will update this policy and ask for your consent where the law requires it.
      </p>
    ),
  },
  {
    id: "pp-children",
    title: "Children",
    body: (
      <p>
        This website is meant for adults. We do not knowingly collect personal data from anyone under 18. If you believe
        a child has sent us their details, please let us know and we will delete them.
      </p>
    ),
  },
  {
    id: "pp-grievance",
    title: "Grievance officer",
    body: (
      <>
        <p>
          If you have a question or complaint about how we handle your personal data, please contact our grievance
          officer:
        </p>
        <div className="dcard">
          <div>
            <span className="tag">Name</span>
            <Ph>Krupa Shah, Founder</Ph>
          </div>
          <div>
            <span className="tag">Email</span>
            <Mail />
          </div>
          <div>
            <span className="tag">Address</span>
            <Ph>[registered address]</Ph>
          </div>
        </div>
        <p>
          We will acknowledge your complaint promptly and resolve it within one month. If you are not satisfied with our
          response, you may complain to the Data Protection Board of India.
        </p>
      </>
    ),
  },
  {
    id: "pp-changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. If we make a significant change, we will make it clear on this
        website.
      </p>
    ),
  },
];

export const terms: LegalSection[] = [
  {
    id: "tc-about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms govern your use of this website, operated by <Ph>[legal entity name]</Ph>,{" "}
          <Ph>[registered address]</Ph> (&quot;Beyond Spaces&quot;, &quot;we&quot;, &quot;us&quot;). By using the
          website, you agree to them. If you do not agree, please do not use the website.
        </p>
        <p>
          How we handle your personal data is explained in our <Link href="/privacy">Privacy policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "tc-site",
    title: "Using this website",
    body: (
      <>
        <p>You may browse this website, share links to it and contact us through it. You agree not to:</p>
        <ul>
          <li>Use it for anything unlawful, misleading or harmful</li>
          <li>Try to gain unauthorised access to it, interfere with how it works, or introduce malicious code</li>
          <li>Copy its content in bulk, including by automated scraping, or use it to train software</li>
          <li>Send us content you do not have the right to share</li>
        </ul>
      </>
    ),
  },
  {
    id: "tc-info",
    title: "Information on this website",
    body: (
      <p>
        The content on this website is general information about our studio and our work. It is not professional advice
        for your particular space or project. Photographs and descriptions show completed or representative work and may
        include work delivered with partners. We may change, update or remove content at any time.
      </p>
    ),
  },
  {
    id: "tc-enq",
    title: "Enquiries and projects",
    body: (
      <p>
        Sending an enquiry does not create a contract or oblige either of us to work together. Any proposal, fee,
        timeline or quotation becomes binding only when it is set out in a written agreement signed by both parties, and
        that agreement governs the project.
      </p>
    ),
  },
  {
    id: "tc-ip",
    title: "Our work and intellectual property",
    body: (
      <>
        <p>
          The designs, drawings, renderings, photographs, text, the Beyond Spaces name and monogram, and the design of
          this website belong to us or to the clients and partners who have allowed us to show them. They are protected
          by copyright and other intellectual property laws.
        </p>
        <p>
          You may view them and share links to this website. You may not copy, reproduce, adapt, publish or use them
          commercially, including recreating our designs, without our written permission. For press and permissions,
          write to <Mail />.
        </p>
      </>
    ),
  },
  {
    id: "tc-yours",
    title: "What you send us",
    body: (
      <p>
        When you send us information, images or plans, you confirm that you have the right to share them, and you allow
        us to use them to reply to you and to work on your project. You keep any rights you have in them. We handle them
        as described in our Privacy policy.
      </p>
    ),
  },
  {
    id: "tc-links",
    title: "Links to other websites",
    body: (
      <p>
        This website may link to websites run by others, such as social media. We do not control them and are not
        responsible for their content or how they handle your data.
      </p>
    ),
  },
  {
    id: "tc-liab",
    title: "Our responsibility to you",
    body: (
      <>
        <p>
          We take care to keep this website accurate and available, but we provide it &quot;as is&quot;, and we cannot
          promise that it will always be complete, current, uninterrupted or free of errors.
        </p>
        <p>
          To the extent the law allows, we are not liable for any indirect or consequential loss arising from your use
          of this website or from relying on its content. Nothing in these terms limits liability that cannot be limited
          by law. Your rights and our responsibilities on any project are set out in our written agreement with you.
        </p>
      </>
    ),
  },
  {
    id: "tc-law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of India. The courts at <Ph>[city]</Ph> have exclusive jurisdiction over
        any dispute arising from them.
      </p>
    ),
  },
  {
    id: "tc-changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time. Continuing to use the website after a change means you accept the
        updated terms.
      </p>
    ),
  },
  {
    id: "tc-contact",
    title: "Contact",
    body: (
      <div className="dcard">
        <div>
          <span className="tag">Studio</span>
          <span>
            Beyond Spaces, <Ph>[legal entity name]</Ph>
          </span>
        </div>
        <div>
          <span className="tag">Email</span>
          <Mail />
        </div>
        <div>
          <span className="tag">Phone</span>
          <a href={contact.phoneHref}>{contact.phoneDisplay}</a>
        </div>
        <div>
          <span className="tag">Address</span>
          <Ph>[registered address]</Ph>
        </div>
      </div>
    ),
  },
];
