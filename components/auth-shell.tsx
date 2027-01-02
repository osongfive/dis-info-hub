import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import campus from "@/public/campus.jpg";

interface AuthShellProps {
  title: string;
  description?: React.ReactNode;
  /** Moves keyboard focus to the title, for a screen that replaces a form. */
  focusTitle?: boolean;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}

const focusElement = (element: HTMLElement | null) => element?.focus();

/** Frame for the staff sign-in pages. These are in English only. */
export function AuthShell({ title, description, focusTitle, back, children }: AuthShellProps) {
  return (
    <div lang="en" className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-5 sm:px-10">
        <Link href="/" className="flex w-fit items-center gap-2.5 text-lg font-bold">
          <Image src="/crest.png" alt="" width={40} height={40} className="size-10" />
          DIS Information Hub
        </Link>
        <main id="main" className="mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center py-12">
          {back && (
            <Link href={back.href} className="mb-5 inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-muted-foreground underline-offset-4 hover:underline">
              <ArrowLeft className="size-4" aria-hidden />
              {back.label}
            </Link>
          )}
          <h1 tabIndex={-1} ref={focusTitle ? focusElement : undefined} className="outline-none text-[2rem] leading-tight font-bold tracking-[-0.02em]">{title}</h1>
          {description && <p className="mt-2 text-muted-foreground wrap-anywhere">{description}</p>}
          <div className="mt-7">{children}</div>
        </main>
      </div>
      <div className="relative hidden lg:block">
        <Image src={campus} alt="" fill sizes="max(50vw, 178vh)" placeholder="blur" className="object-cover object-[38%_50%]" />
      </div>
    </div>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-destructive/40 px-4 py-3 text-destructive wrap-anywhere">
      {children}
    </p>
  );
}
