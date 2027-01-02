import type { CSSProperties } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, FileText } from "lucide-react";
import { CampusFlight } from "@/components/campus-flight";
import { Navbar } from "@/components/navbar";
import { PlayOnce } from "@/components/play-once";
import { SearchBar } from "@/components/search-bar";
import { Link } from "@/i18n/navigation";
import { TOPICS, TOPIC_QUESTIONS } from "@/lib/topics";
import campus from "@/public/campus.jpg";

const at = (seconds: number) => ({ "--at": `${seconds}s` }) as CSSProperties;

// The same edges as the navbar and the footer
const pageColumn = "mx-auto w-full max-w-[90rem] px-4 sm:px-6 lg:px-10 xl:px-18";

export default function HomePage() {
  const t = useTranslations("home");
  const topics = useTranslations("topics");

  const topic = (name: (typeof TOPICS)[number]) => (
    <div key={name} className="court-topic">
      <h2 className="text-[2.25rem] leading-none font-bold tracking-[-0.03em] lg:text-[3.25rem]">{topics(`${name}.title`)}</h2>
      <p className="mt-2.5 text-lg text-on-navy">{topics(`${name}.text`)}</p>
      <ul className="mt-5">
        {TOPIC_QUESTIONS.map((key) => {
          const question = topics(`${name}.${key}`);
          return (
            <li key={key}>
              <Link
                href={`/search?q=${encodeURIComponent(question)}`}
                className="group flex min-h-12 w-fit items-center gap-3 py-2 text-lg leading-snug font-semibold active:text-on-navy"
              >
                <span><span className="painted-link">{question}</span></span>
                <ArrowRight className="size-5 shrink-0 transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-1" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <>
      <Navbar />
      <main id="main">
        <section className="hero on-dark relative isolate flex flex-col justify-end overflow-clip bg-dusk text-white">
          <div className="hero-photo absolute inset-x-0 top-0 -z-10 overflow-clip">
            <Image
              src={campus}
              alt={t("photoAlt")}
              sizes="(min-width: 64rem) 100vw, 200vw"
              placeholder="blur"
              priority
              className="hero-image absolute inset-x-0 w-full object-cover"
            />
            <CampusFlight className="hero-image hero-flight absolute inset-x-0 w-full" />
          </div>
          <div className={`${pageColumn} hero-text`}>
            <h1 className="text-[2.5rem] leading-none font-bold tracking-[-0.035em] sm:text-[4rem] lg:text-[clamp(4.5rem,7vw,6rem)] short:text-[2rem]">{t("title")}</h1>
            <p className="mt-3 text-lg sm:text-xl lg:mt-5 lg:text-2xl short:mt-1.5 short:text-base">{t("lede")}</p>
            <SearchBar onPhoto className="mt-6 max-w-[52rem] lg:mt-8 short:mt-3" />
          </div>
        </section>

        <section aria-label={t("topicsLabel")} className="on-dark relative overflow-clip bg-primary text-white">
          <PlayOnce decoration className="court">
            <div aria-hidden className="court-floor">
              <span className="court-key court-key-start" />
              <span className="court-key court-key-end" />
              <span className="court-line court-side court-side-a" />
              <span className="court-line court-side court-side-b" />
              <span className="court-line court-end court-end-a" />
              <span className="court-line court-end court-end-b" />
              <span className="court-line court-half" />
            </div>
            <div className={`${pageColumn} court-grid`}>
              {TOPICS.slice(0, 2).map(topic)}
              <div aria-hidden className="court-centre">
                <svg viewBox="0 0 200 200" className="size-full -rotate-90" fill="none" stroke="currentColor" strokeWidth="3">
                  <circle className="court-circle" cx="100" cy="100" r="98" pathLength="1" />
                </svg>
                <Image src="/crest.png" alt="" width={133} height={134} className="court-crest absolute inset-0 m-auto w-[52%]" />
              </div>
              {TOPICS.slice(2).map(topic)}
            </div>
          </PlayOnce>
        </section>

        <section className={`${pageColumn} py-16 lg:py-28`}>
          <div className="grid items-end gap-x-16 gap-y-4 lg:grid-cols-[1.15fr_1fr]">
            <h2 className="text-[2.25rem] leading-[1.05] font-bold tracking-[-0.03em] lg:text-[3.5rem]">{t("exampleTitle")}</h2>
            <div className="max-w-[56ch] text-lg text-muted-foreground">
              <p>{t("exampleText")}</p>
              <Link href="/documents" className="mt-1 inline-block py-2 font-semibold text-foreground underline">{t("exampleLink")}</Link>
            </div>
          </div>

          <figure className="mt-10 grid items-start gap-6 lg:mt-14 lg:grid-cols-[1fr_1.1fr] lg:gap-0">
            <PlayOnce className="lg:py-12 lg:pr-14">
              <figcaption className="text-sm font-semibold text-muted-foreground">{t("exampleTag")}</figcaption>
              <p className="mt-3 w-fit rounded-xl bg-accent px-5 py-3.5 text-xl font-semibold">{t("exampleQuestion")}</p>
              <div className="mt-6 max-w-[62ch] text-lg leading-relaxed">
                <p>{t("exampleAnswerLead")}</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-6">
                  {(["a", "b", "c"] as const).map((key, i) => (
                    <li key={key} className="step" style={at(0.1 + i * 0.3)}>{t(`exampleAnswerItems.${key}`)}</li>
                  ))}
                </ul>
                <p className="mt-4">
                  {(["a", "b", "c"] as const).map((key, i) => (
                    <span key={key} className="step" style={at(1 + i * 0.3)}>{t(`exampleAnswerEnd.${key}`)} </span>
                  ))}
                </p>
              </div>
            </PlayOnce>

            {/* Word for word from the handbook: check it again when the handbook changes */}
            <PlayOnce className="sheet">
              <Link href="/documents" className="flex min-h-11 w-fit items-center gap-3 text-lg leading-snug font-bold underline">
                <FileText className="size-5 shrink-0" aria-hidden />
                {t("exampleSource")}
              </Link>
              <div lang="en" className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
                <p>Parents are asked to keep the student home or pick up their child from school as soon as possible if he or she:</p>
                <ol className="list-decimal space-y-1.5 pl-6">
                  <li><mark style={at(0.1)}>Has a fever of 100°F (37.8°C) or higher</mark></li>
                  <li><mark style={at(0.4)}>Has recurrent vomiting or diarrhea</mark></li>
                  <li><mark style={at(0.7)}>Has symptoms that prevent him or her from participating in school</mark>, such as excessive tiredness or lack of appetite, productive coughing, headache, body aches, earache, and severe sore throat.</li>
                </ol>
                <p className="border-t border-border pt-4"><mark style={at(1)}>Children must not return to school until fever has been gone for 24 hours without medication.</mark></p>
                <p><mark style={at(1.3)}>Students with contagious diseases must be kept at home during the following periods:</mark> […]</p>
                <p><mark style={at(1.3)}>All students with any contagious illness must bring the doctor&apos;s clearance note when returning to school.</mark></p>
                <p className="border-t border-border pt-4">If a student is absent, his/her <mark className="ml-0" style={at(1.6)}>parent or guardian must call the DIS office at (980-2100) on the day of the absence prior to the start of the school day.</mark></p>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">{t("exampleNote")}</p>
            </PlayOnce>
          </figure>
        </section>

        <section className="on-dark grid bg-pine text-white lg:grid-cols-2">
          <div className="window relative h-52 overflow-clip sm:h-72 lg:order-last lg:h-auto lg:min-h-[32rem]">
            <Image src={campus} alt="" sizes="(min-width: 64rem) 90vw, 200vw" className="window-image absolute inset-0 size-full object-cover object-[70%_30%]" />
          </div>
          <div className="px-4 py-14 sm:px-6 lg:py-24 lg:pr-12 lg:pl-10 xl:pl-[max(4.5rem,calc(50vw-40.5rem))]">
            <h2 className="text-[2.25rem] leading-[1.05] font-bold tracking-[-0.03em] lg:text-[3.5rem]">{t("officeTitle")}</h2>
            <p className="mt-4 max-w-[40ch] text-lg text-on-pine">{t("officeText")}</p>
            <dl className="mt-8 space-y-5">
              <div>
                <dt className="text-on-pine">{t("call")}</dt>
                <dd><a href="tel:+82539802100" className="inline-block py-1 text-[2.25rem] leading-tight font-bold tracking-[-0.02em] tabular-nums sm:text-[3rem]"><span className="painted-link">053-980-2100</span></a></dd>
              </div>
              <div>
                <dt className="text-on-pine">{t("email")}</dt>
                <dd><a href="mailto:info@dis.sc.kr" className="inline-block py-1 text-2xl font-bold"><span className="painted-link">info@dis.sc.kr</span></a></dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </>
  );
}
