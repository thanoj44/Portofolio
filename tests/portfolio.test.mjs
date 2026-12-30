import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const readPage = (route) => readFileSync(join(".next/server/app", route + ".html"), "utf8");

test("the homepage includes professional links and a downloadable PDF", () => {
  const html = readPage("index");
  assert.match(html, /href="mailto:/);
  assert.match(html, /href="https:\/\/github.com\//);
  assert.match(html, /href="https:\/\/www.linkedin.com\/in\//);
  const resume = html.match(/href="(\/[^"]+\.pdf)"/)?.[1];
  assert.ok(resume);
  const file = readFileSync(join("public", resume));
  assert.equal(file.toString("ascii", 0, 5), "%PDF-");
});

test("all listed projects resolve to standalone, linked pages", () => {
  const listing = readPage("projects");
  const paths = new Set(
    Array.from(listing.matchAll(/href="\/(projects\/[a-z0-9-]+)"/g), (m) => m[1]),
  );
  assert.ok(paths.size >= 8);
  for (const slug of ["vehicle-parking-app", "hospital-management-app"]) {
    assert.ok(paths.has("projects/" + slug));
    assert.ok(listing.split("<main")[1].includes('href="/projects/' + slug + '"'));
  }
  for (const path of paths) {
    const html = readPage(path);
    assert.match(html, /<h1[ >]/);
    assert.match(html, /href="\/projects"/);
    assert.match(html, /Next project/);
    assert.ok([...paths].some((p) => p !== path && html.includes(`href="/${p}"`)));
  }
});

test("the previous animation and standalone files are gone", () => {
  for (const file of ["knot.js", "index.html", "style.css", "projects.js", "theme.js"]) {
    assert.equal(existsSync(join("public", file)), false);
  }
  assert.doesNotMatch(readPage("index"), /<canvas|<svg|Drag to rotate/);
});

test("portfolio pages have no trailing display dots", () => {
  const routes = ["index", "projects", "_not-found"];
  for (const match of readPage("projects").matchAll(/href="\/(projects\/[a-z0-9-]+)"/g)) {
    routes.push(match[1]);
  }
  for (const route of new Set(routes)) {
    const html = readPage(route);
    assert.doesNotMatch(html, /\.\s*<\/(?:a|span|h[1-6]|p|figcaption|li|strong)>/, route);
  }
});

const main = route => readPage(route).split('<main id="main">')[1].split("</main>")[0];
const sections = ["about","research","projects","experience","education","achievements","skills","contact"];

test("the homepage shows exactly three highlights and no full profile sections", () => {
  const html = main("index");
  assert.equal((html.match(/<article/g) || []).length, 3);
  assert.equal((html.match(/href="\/projects"/g) || []).length, 2);
  for (const slug of ["fieldsathi-ai","apple-leaf-classifier","hospital-management-app"])
    assert.ok(html.includes('href="/projects/' + slug + '"'));
  assert.doesNotMatch(html, /Vehicle Parking App|Student wallet|Filter projects|Selected certificates|Interactive profile editor|openToWork/);
  assert.match(main("education"), /Selected certificates/);
  assert.match(main("education"), /Python for Machine Learning/);
});
test("interactive demos are on their case studies", () => {
  assert.match(readPage("projects/fieldsathi-ai"), /Recorded panel count/);
  assert.match(readPage("projects/digipay"), /Simulation/);
  assert.match(readPage("projects/apple-leaf-classifier"), /Classification model/);
});

test("both documents are available in navigation and contact", () => {
  const html = readPage("contact").split("</main>")[0];
  for (const name of ["CV", "Resume"]) {
    const path = "/Thanoj-Kumar-" + name + ".pdf";
    assert.ok(html.split('href="' + path + '" download').length >= 3);
    assert.equal(readFileSync(join("public", path)).toString("ascii", 0, 5), "%PDF-");
  }
});

test("parking and appointment controls are marked as demonstrations", () => {
  for (const [slug, action] of [
    ["vehicle-parking-app", "Reserve a spot"],
    ["hospital-management-app", "Book visit"],
  ]) {
    for (const route of ["projects", "projects/" + slug]) {
      const html = main(route);
      assert.ok(html.includes("Sample demo") && html.includes(action));
    }
  }
});

test("each top-level route isolates its content and search targets resolve", () => {
  const html = readPage("index");
  for (const route of sections) {
    assert.ok(html.split("</nav>")[0].includes('href="/' + route + '"'));
    const body = main(route);
    assert.equal((body.match(/<h1[ >]/g) || []).length, 1);
    for (const other of sections.filter(s => s !== route))
      assert.ok(!body.includes('id="' + other + '"'), other);
  }
  for(const [route,id] of [["experience","manuscripts"],["achievements","flipkart"],["education","iit-madras"],["education","course-0"]]){
    assert.ok(html.includes('href="/'+route+'#'+id+'"'));
    assert.ok(main(route).includes('id="'+id+'"'));
  }
  assert.match(main("research"), /Explore the proposed model/);
  assert.match(main("contact"), /Open email draft/);
  assert.match(main("contact"), /mailto:thanojkumar1379@gmail.com/);
});

test("homepage exposes a profile and a share preview", () => {
  const html = readPage("index");
  assert.match(html, /property="og:image"/);
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1]);
  assert.equal(data.mainEntity["@type"], "Person");
  assert.equal(data.mainEntity.name, "Malireddy Thanoj Kumar");
});

test("all eight cards expose interactive previews and detail controls", () => {
  for (const route of ["projects"]) {
    const html = main(route);
    assert.equal((html.match(/aria-label="View [^"]+ details"/g) || []).length, 8);
    for (const label of ["Recorded panel count", "Classification model", "Student wallet",
      "Feature weights", "Answer ranking", "Voice loop", "Reserve a spot", "Book visit"]) {
      assert.ok(html.includes(label), route + " " + label);
    }
    assert.ok(html.includes("github.com/thanoj44/digipay"));
  }
});
