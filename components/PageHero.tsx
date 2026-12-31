import StreamField from "./StreamField";
export default function PageHero({ title, lead }: { title: string; lead: string }) {
  return <section className="page-hero"><StreamField compact /><div className="wrap"><h1>{title}</h1><p>{lead}</p></div></section>;
}
