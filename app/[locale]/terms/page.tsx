import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { EnglishOnlyNote } from "@/components/english-only-note";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-[52rem] px-4 py-12 sm:px-6 lg:py-20">
        <EnglishOnlyNote />
        <div lang="en" className="legal">
          <h1>Terms of Service</h1>
          <p className="mt-3 text-muted-foreground">Last Updated: January 2027</p>

          <section>
            <h2>1. Acceptance of Terms</h2>
            <p>These Terms of Service (&quot;Terms&quot;) constitute a legally binding agreement between you (&quot;User&quot;) and <strong>the independent developer of the DIS Information Hub</strong> (&quot;the Developer&quot;). Daegu International School (&quot;DIS&quot;) is not a party to them. By accessing or using the Service, you agree to be bound by these Terms and the Privacy Policy.</p>
            <p>If you are a minor, these Terms must be read and accepted by a parent or legal guardian on your behalf.</p>
          </section>

          <section>
            <h2>2. Description of Service</h2>
            <p>The DIS Information Hub is an AI-assisted document retrieval tool. It enables users to submit natural-language questions and receive answers based on DIS documents and the DIS school calendar.</p>
            <p><strong>Unofficial:</strong> The Service is an independent project. DIS does not run it and has not reviewed or approved it.</p>
            <div className="mt-4 rounded-xl bg-secondary p-6">
              <p><strong>Not a substitute for official communication:</strong> The Service is a convenience tool only. In any conflict between a Service response and official DIS communications, the official communication prevails.</p>
            </div>
          </section>

          <section>
            <h2>3. Permitted Use</h2>
            <p>The Service is provided exclusively for:</p>
            <ul>
              <li>Searching for information in official DIS school documents.</li>
              <li>Verifying DIS policies, rules, and schedules.</li>
              <li>Accessing source documents linked from search results.</li>
              <li>Authorized administrative management of the library.</li>
            </ul>
          </section>

          <section>
            <h2>4. Prohibited Use</h2>
            <p>Users must not use the Service in any of the following ways:</p>
            <ul>
              <li>Attempting to manipulate, bypass, or exploit the AI system (prompt injection).</li>
              <li>Unauthorized access to the administrator dashboard.</li>
              <li>Using automated scripts, bots, or scrapers to submit queries in bulk.</li>
              <li>Reverse engineering or attempting to extract the Service&apos;s source code.</li>
              <li>Using the Service for any form of academic dishonesty.</li>
              <li>Harassment, defamation, or threatening behavior through the interface.</li>
            </ul>
          </section>

          <section>
            <h2>5. Intellectual Property Rights</h2>
            <p>All documents available through the Service are the intellectual property of DIS and/or Lee Academy. Access does not transfer any property rights. Users may access and print documents for personal, non-commercial use only.</p>
            <p>The software, design, and architecture of the DIS Information Hub are the proprietary intellectual property of the Service operator.</p>
          </section>

          <section>
            <h2>6. AI Disclaimer and Reliance</h2>
            <div className="rounded-xl bg-secondary p-6">
              <h3 className="mb-2 text-lg font-bold">Read Carefully</h3>
              <p className="mb-4">Reliance on Service outputs without independent verification is at the User&apos;s own risk.</p>
              <ul>
                <li><strong>AI Limitations:</strong> AI systems can occasionally misinterpret questions or retrieve non-responsive passages.</li>
                <li><strong>Source Dependency:</strong> Outdated or missing documents will result in incomplete responses.</li>
                <li><strong>Not Professional Advice:</strong> Service outputs do not constitute legal, medical, or professional advice.</li>
              </ul>
            </div>
          </section>

          <section>
            <h2>7. Disclaimer of Warranties</h2>
            <p>The service is provided on an &quot;as is&quot; and &quot;as available&quot; basis without any warranties, express or implied.</p>
          </section>

          <section>
            <h2>8. Limitation of Liability</h2>
            <p>The Developer shall not be liable for any indirect, incidental, or consequential damages arising from the use of or inability to use the Service, including AI inaccuracies or third-party service failures.</p>
          </section>

          <section>
            <h2>9. Governing Law</h2>
            <p>These Terms are governed by the laws of the Republic of Korea. Any disputes shall be referred to the competent courts of Daegu, Republic of Korea.</p>
          </section>

          <section>
            <h2>10. Contact Information</h2>
            <p>For questions regarding these Terms, please contact:</p>
            <p className="mt-3">Email: 2029jalee@dis.sc.kr</p>
          </section>
        </div>
      </main>
    </>
  );
}
