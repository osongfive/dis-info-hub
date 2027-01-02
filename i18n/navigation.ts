import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Links and redirects made with these keep the visitor's language.
export const { Link, usePathname, useRouter } = createNavigation(routing);
