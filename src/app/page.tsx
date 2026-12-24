import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Beyond } from "@/components/sections/Beyond";
import { Contact } from "@/components/sections/Contact";
import { Journey } from "@/components/sections/Journey";
import { Tools } from "@/components/sections/Tools";
import { Work } from "@/components/sections/Work";
import { site } from "@/content/site";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Software Engineer and Project Manager",
  address: { "@type": "PostalAddress", addressLocality: "Lisbon", addressCountry: "PT" },
  sameAs: [site.linkedin, site.github],
};

export default function Home() {
  return (
    <main id="content" tabIndex={-1} style={{ outline: "none" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Hero />
      <About />
      <Work />
      <Journey />
      <Tools />
      <Beyond />
      <Contact />
    </main>
  );
}
