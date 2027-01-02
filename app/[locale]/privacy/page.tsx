import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { EnglishOnlyNote } from "@/components/english-only-note";
import { PrivacyRightsForm } from "@/components/privacy-rights-form";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-[52rem] px-4 py-12 sm:px-6 lg:py-20">
        <EnglishOnlyNote />
        <div lang="en" className="legal">
          <h1>Privacy Policy</h1>
          <p className="mt-3 text-muted-foreground">Last Updated: January 2027</p>

          <div className="mt-8 rounded-xl bg-secondary p-6">
            <p>
              <strong>Unofficial site:</strong> The DIS Information Hub is an independent project. Daegu International School does not run it and has not reviewed or approved it or this policy.
            </p>
          </div>

          <section>
            <h2>1. Introduction, Who Is Responsible, and Scope</h2>
            <p>This Privacy Policy (&quot;Policy&quot;) is published by <strong>the independent developer of the DIS Information Hub</strong> (&quot;the Developer&quot;), who is responsible for the personal information processed by the DIS Information Hub (&quot;the Service&quot;). The Service is an AI-assisted search tool that enables students, parents, and staff to query documents of Daegu International School (&quot;DIS&quot;) using natural language and receive sourced answers.</p>
            <p>This Policy applies to all personal information processed in connection with the Service, regardless of access method. It is written with Korea&apos;s Personal Information Protection Act (PIPA) in mind.</p>
          </section>

          <section>
            <h2>2. Definitions</h2>
            <ul>
              <li><strong>Personal Information:</strong> Any information that relates to an identified or identifiable natural person, including name, IP address, device identifiers, and query content.</li>
              <li><strong>Data Controller:</strong> The Developer, who determines the purposes and means of processing.</li>
              <li><strong>Data Processor:</strong> Third-party entities that process data on behalf of the Developer, including Supabase Inc., Groq, Inc., Vercel Inc., and Resend.</li>
              <li><strong>User:</strong> Any individual who accesses or uses the Service.</li>
              <li><strong>Minor Under 14:</strong> A user under 14 years of age, for whom parental or legal guardian consent is mandatory under Korean law.</li>
            </ul>
          </section>

          <section>
            <h2>3. Legal Basis for Processing</h2>
            <p>The Service processes personal information on the following bases:</p>
            <ul>
              <li><strong>Consent (PIPA Art. 15(1)(1)):</strong> When you choose to send a question, a rating, or a request.</li>
              <li><strong>Legitimate Interests (PIPA Art. 15(1)(6)):</strong> Necessary for secure operation (server logs, IP recording).</li>
              <li><strong>Contract Performance:</strong> For administrators using the management features.</li>
              <li><strong>Legal Obligation:</strong> Compliance with applicable laws or lawful requests from authorities.</li>
            </ul>
          </section>

          <section>
            <h2>4. Personal Information We Collect</h2>
            <div className="overflow-x-auto" role="region" aria-label="Personal information we collect" tabIndex={0}>
              <table className="w-full min-w-[34rem]">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Data</th>
                    <th>Purpose</th>
                    <th>Retention</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Query Text</td>
                    <td>Natural-language questions and their time, stored without your name or IP address</td>
                    <td>Generate AI response, identify common questions</td>
                    <td>Up to 12 months</td>
                  </tr>
                  <tr>
                    <td>IP Address</td>
                    <td>Internet protocol address</td>
                    <td>Security, abuse prevention</td>
                    <td>Up to 90 days</td>
                  </tr>
                  <tr>
                    <td>Answer Ratings</td>
                    <td>Thumbs up or down, and the start of the rated answer</td>
                    <td>Improve answers</td>
                    <td>Up to 12 months</td>
                  </tr>
                  <tr>
                    <td>Visit Statistics</td>
                    <td>Page, referring site, approximate location, browser, and device type, without cookies or questions</td>
                    <td>Understand how the Service is used</td>
                    <td>Visitor identifier discarded after 24 hours</td>
                  </tr>
                  <tr>
                    <td>Administrator Access Requests</td>
                    <td>Name, email address, and reason</td>
                    <td>Decide who may manage documents</td>
                    <td>Up to 12 months</td>
                  </tr>
                  <tr>
                    <td>Administrator Accounts</td>
                    <td>Email address, and sign-in times with IP address</td>
                    <td>Secure sign-in</td>
                    <td>While the account exists; unused sign-ins up to 90 days</td>
                  </tr>
                  <tr>
                    <td>Privacy Rights Requests</td>
                    <td>Name, email address, and request details</td>
                    <td>Answer the request</td>
                    <td>Sent by email, not stored in the Service; up to 30 days at the email provider</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Your chats are also saved in your own browser so that you can return to them. They stay there until you delete them in the chat list or clear your browser data, so delete them on a shared computer. Cookies are used only to remember your language and to keep administrators signed in.
            </p>
            <p>Please do not include names or other personal details in your questions.</p>
          </section>

          <section>
            <h2>5. How We Use Personal Information</h2>
            <p>Information collected is used solely for:</p>
            <ul>
              <li><strong>Providing the Service:</strong> Processing queries to retrieve relevant document passages.</li>
              <li><strong>Anonymised Analytics:</strong> Identifying common questions to improve school documentation. Authorized administrators can read submitted questions, and Groq is used to sort them by topic.</li>
              <li><strong>Security:</strong> Detecting abuse, prompt injection, and unauthorised access.</li>
              <li><strong>AI Transparency:</strong> Notifying users that AI is being used as required by the AI Basic Act.</li>
            </ul>
          </section>

          <section>
            <h2>6. Overseas Data Transfers</h2>
            <p>The Service uses the following third-party processors located outside Korea:</p>
            <ul>
              <li><strong>Supabase Inc. (USA):</strong> Database, file storage, vector search, and converting questions and documents into a searchable form. The database is located in Japan.</li>
              <li><strong>Groq, Inc. (USA):</strong> AI model inference, including translating questions and writing answers.</li>
              <li><strong>Vercel Inc. (USA):</strong> Website hosting and visit statistics.</li>
              <li><strong>Resend (USA):</strong> Sending emails about administrator access and privacy rights requests.</li>
            </ul>
            <p>
              Users are notified at the point of first use that query data may be processed by servers located in the United States and Japan.
            </p>
          </section>

          <section>
            <h2>7. Data Storage and Retention</h2>
            <p>Personal information is destroyed without delay once the purpose is fulfilled or the retention period expires:</p>
            <ul>
              <li><strong>Query records:</strong> Up to 12 months, then deleted.</li>
              <li><strong>Answer ratings and administrator access requests:</strong> Up to 12 months, then deleted.</li>
              <li><strong>IP logs:</strong> Up to 90 days.</li>
            </ul>
          </section>

          <section>
            <h2>8. Children&apos;s Privacy</h2>
            <p>The Service does not ask for a name or age, and it does not verify guardian consent.</p>
            <ul>
              <li><strong>Under 14:</strong> Use the Service only with the consent of a parent or legal guardian, and do not enter personal information.</li>
              <li><strong>Parents and guardians:</strong> Use the form below to ask for a child&apos;s question to be found or deleted.</li>
            </ul>
          </section>

          <section>
            <h2>9. AI Transparency</h2>
            <p>As required by the AI Basic Act, users are notified that this service uses semantic search and natural language processing models. Labelled AI-generated responses enable independent verification.</p>
          </section>

          <section>
            <h2>10. Your Rights</h2>
            <p>Under PIPA, you have the right to access, rectify, erase, or suspend processing of your personal information. These rights may be exercised with the form below or by email. Questions are not linked to your name, so please include the wording and the approximate date of a question you want found or deleted.</p>
          </section>

          <section>
            <h2>11. Contact</h2>
            <p>The Developer answers questions about this policy and your personal information:</p>
            <div className="mt-4 space-y-1 rounded-xl bg-secondary p-6">
              <p><strong>Email:</strong> 2029jalee@dis.sc.kr</p>
            </div>
            <p>Please do not send these requests to the DIS office. The school does not hold this data.</p>
          </section>

          <hr className="my-16 border-t-2 border-border" />

          <section id="rights-request">
            <div className="mb-8">
              <h2 className="!mt-0">Privacy Rights Request</h2>
              <p className="text-muted-foreground">
                Use the form below to exercise your rights under PIPA (Personal Information Protection Act). 
                Requests are handled by the Developer, not by DIS.
              </p>
            </div>
            
            <PrivacyRightsForm />
          </section>
        </div>
      </main>
    </>
  );
}
