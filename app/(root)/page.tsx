import { LangRedirect } from "@/components/site/LangRedirect";

// "/" has no content of its own: it sends visitors to /id/ or /en/ from the browser language.
export default function Root() {
  return <LangRedirect />;
}
