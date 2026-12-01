import { LangRedirect } from "@/components/site/LangRedirect";

// "/" has no content of its own: it sends every visitor to the English site.
export default function Root() {
  return <LangRedirect />;
}
