import Link from "next/link";
import ProjectGallery from "@/components/ProjectCard";
import { experience, profile, recognition } from "@/data/profile";

export const metadata = {
  alternates: { canonical: profile.site },
  twitter: { card: "summary_large_image" },
};

const structuredProfile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: profile.site,
  mainEntity: {
    "@type": "Person",
    name: profile.name,
    alternateName: profile.shortName,
    url: profile.site,
    sameAs: [profile.github, profile.linkedin],
    jobTitle: experience[0].position,
    worksFor: { "@type": "Organization", name: experience[0].company },
    knowsAbout: [
      "Machine learning",
      "Computer vision",
      "Full-stack development",
      "Time series forecasting",
    ],
    award: recognition.map((entry) => entry.event + " — " + entry.result),
  },
};

export default function Home() {
  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredProfile).replace(/</g, "\\u003c"),
        }}
      />
      <section id="about" className="hero">
        <div>
          <div className="category">{profile.location}</div>
          <h1>{profile.shortName}</h1>
          <p>{profile.title}</p>
          <p className="bio">
            I build web applications for schools and voice assistants that help customers place and
            update orders
          </p>
          <div className="intro-links">
            <Link href="/projects">All projects</Link>
            <a href={profile.resume} download>Download résumé</a>
            <a href={profile.github}>GitHub</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
        <div className="snapshot">
          <a href="/experience">
            <small>Currently at {experience[0].company}</small>
            <strong>{experience[0].position}</strong>
          </a>
          <a href="/education">
            <small>Education</small>
            <strong>IIIT Ongole and IIT Madras</strong>
          </a>
          <a href="/achievements">
            <small>Flipkart GRiD 8.0</small>
            <strong>National semi-finalist</strong>
          </a>
        </div>
      </section>
      <section id="projects" className="block">
        <div className="heading">
          <h2>Featured projects</h2>
          <Link className="text-link" href="/projects">
            All projects
          </Link>
        </div>
        <ProjectGallery featured />
      </section>
    </div>
  );
}
