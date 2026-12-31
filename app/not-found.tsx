import Link from "next/link";
import StreamField from "@/components/StreamField";
export default function NotFound() {
  return <section className="hero"><StreamField /><div className="hero-copy"><h1>Page not found</h1><p>The address may be wrong or the page has moved.</p><Link href="/" className="btn">Go to home</Link></div></section>;
}
