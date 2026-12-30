import Link from "next/link";
import { notFound } from "next/navigation";
import { ResearchGuide, Contact } from "@/components/PortfolioFeatures";
import { Skills } from "@/components/InteractiveSections";
import { education, experience, profile, recognition, courses } from "@/data/profile";
import { sections } from "@/data/sections";

type Props = { params: Promise<{ section: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return sections.filter(name => name !== "Projects").map(name => ({ section: name.toLowerCase() }));
}

export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return {
    title: sections.find(label => label.toLowerCase() === section),
    alternates: { canonical: profile.site + "/" + section },
  };
}

function Content({ section }: { section: string }) {
  switch (section) {
    case "about":
      return (
        <section id="about" className="block about-story">
          <h1>About me</h1>
          <p>I’m {profile.name}, an AI engineer and full-stack developer based in {profile.location}</p>
          <p>At Manuscripts, I work on a voice assistant for ordering. If a customer changes one item halfway through a conversation, the assistant needs to keep the rest of the order intact. I also build school software with React, Fastify and PostgreSQL</p>
          <p>I study computer science at IIIT Ongole and data science at IIT Madras. At SRM University-AP, I explored how recurrent networks can use past observations to forecast financial time series</p>
          <div className="intro-links">
            <Link href="/projects">All projects</Link>
            <Link href="/research">Research</Link>
            <Link href="/contact">Contact me</Link>
          </div>
        </section>
      );
    case "research":
      return (
        <section id="research" className="research">
          <div>
            <p className="category">Research at SRM University-AP</p>
            <h1>Forecasting financial time series with RedRVFL</h1>
            <p>
              I proposed using attention to combine raw inputs with LSTM features before ridge
              regression
            </p>
            <Link className="text-link" href="/projects/redrvfl">
              Read the research proposal
            </Link>
          </div>
          <ResearchGuide />
        </section>
      );
    case "experience":
      return (
        <section id="experience" className="block">
          <h1>Experience</h1>
          <div className="career">
            {experience.map((job) => (
              <article id={job.id} key={job.company} className="line">
                <div>
                  <h3>{job.company}</h3>
                  <small>{job.dates}</small>
                </div>
                <div>
                  <strong>{job.position}</strong>
                  <p>{job.description}</p>
                  <div className="tags">
                    {job.tools.map((tool) => (
                      <span key={tool}>{tool}</span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      );
    case "achievements":
      return (
        <section id="achievements" className="block">
          <h1>Achievements</h1>
          <div className="honors">
            {recognition.map((r) => (
              <div key={r.event} id={r.id} className="line">
                <div className="category">{r.event}</div>
                <h3>{r.result}</h3>
                <p>{r.detail}</p>
              </div>
            ))}
          </div>
        </section>
      );
    case "education":
      return (
        <section id="education" className="block">
          <h1>Education</h1>
          <div className="degrees-list">
            {education.map((e) => (
              <div key={e.school} id={e.id}>
                <div className="category">{e.field}</div>
                <h3>{e.school}</h3>
                <p>{e.course}</p>
              </div>
            ))}
          </div>
          <h2 className="minor" id="certificates">
            Selected certificates
          </h2>
          {courses.map(([org, title], i) => (
            <div className="line" key={title} id={"course-" + i}>
              <h3>{org}</h3>
              <p>{title}</p>
            </div>
          ))}
        </section>
      );
    case "skills":
      return (
        <section id="skills" className="block">
          <h1>Skills</h1>
          <Skills />
        </section>
      );
    case "contact":
      return <Contact />;
    default:
      notFound();
  }
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  return (
    <div className="container standalone">
      <Link className="text-link" href="/">Back to home</Link>
      <Content section={section} />
    </div>
  );
}
