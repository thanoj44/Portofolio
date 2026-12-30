"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import AppDemo from "./AppDemo";
import ProjectPreview from "./ProjectPreview";
import styles from "./Gallery.module.css";

const categories = ["All", "AI & ML", "Full-stack", "Research"];
function group(p: Project) {
  if (p.category.startsWith("Full-stack")) return "Full-stack";
  return p.category === "Research" ? "Research" : "AI & ML";
}

function Tools({ project }: { project: Project }) {
  return <div className="tags">{project.tools.map(tool => <span key={tool}>{tool}</span>)}</div>;
}

function Links({ project }: { project: Project }) {
  return <>
    <Link className={styles.link} href={"/projects/" + project.slug}
      aria-label={"Read " + project.title + " case study"}>Case study</Link>
    {project.repo && <a className={styles.link} href={profile.github + "/" + project.repo}
      aria-label={project.title + " on GitHub"} target="_blank" rel="noopener noreferrer">GitHub</a>}
  </>;
}

const highlights = ["fieldsathi-ai", "apple-leaf-classifier", "hospital-management-app"]
  .map(slug => projects.find(p => p.slug === slug)!);

export default function ProjectGallery({ featured = false }: { featured?: boolean }) {
  const [category, setCategory] = useState("All");
  const [index, setIndex] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const visible = featured ? highlights : projects.filter(p => category === "All" || group(p) === category);
  const current = visible[index] ?? visible[0];

  function inspect(i: number) {
    setIndex((i + visible.length) % visible.length);
    const el = modal.current;
    if (el && !el.open) el.showModal();
    el?.scrollTo(0, 0);
  }

  return <>
    {!featured && <div className={styles.filters} role="group" aria-label="Filter projects">
      {categories.map(c => <button key={c} aria-pressed={category === c}
        onClick={() => { setIndex(0); setCategory(c); }}>{c}</button>)}
      <span role="status">{visible.length} {visible.length === 1 ? "project" : "projects"}</span>
    </div>}
    <div className={styles.grid}>
      {visible.map((project, i) => (
        <article key={project.slug} className={styles.card}>
          <div className={styles.intro}>
            <p className="category">{project.category}</p>
            <h3><Link href={"/projects/" + project.slug}>{project.title}</Link></h3>
            <p>{project.summary}</p>
          </div>
          <div className={styles.preview}>
            {project.demo && <AppDemo kind={project.demo} />}
            {project.preview && <ProjectPreview kind={project.preview} />}
          </div>
          <dl className={styles.facts}>
            {project.facts.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <Tools project={project} />
          <div className={styles.actions}>
            <Links project={project} />
            <button className={styles.primary} aria-haspopup="dialog"
              aria-label={"View " + project.title + " details"} onClick={() => inspect(i)}>Details</button>
          </div>
        </article>
      ))}
    </div>
    <dialog className={styles.modal} ref={modal} aria-labelledby="detail-heading"
      onClick={e => { if (e.target === modal.current) modal.current.close(); }}>
      <div className={styles.sheet}>
        <div className={styles.controls}>
          <span>{index + 1} of {visible.length}</span>
          {visible.length > 1 && <>
            <button onClick={() => inspect(index - 1)}>Previous</button>
            <button onClick={() => inspect(index + 1)}>Next</button>
          </>}
          <button onClick={() => modal.current?.close()}>Close</button>
        </div>
        <div className={styles.content} aria-live="polite">
          <p className="category">{current.category}</p>
          <h2 id="detail-heading">{current.title}</h2>
          <Tools project={current} />
          {current.sections.map(([title,body]) => <div key={title}>
            <h3>{title}</h3><p>{body}</p>
          </div>)}
          <div className={styles.actions} onClick={() => modal.current?.close()}>
            <Links project={current} />
          </div>
        </div>
      </div>
    </dialog>
  </>;
}
