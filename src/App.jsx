import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { projects, experience } from './data/site.mjs';
import ProjectDetail from './components/ProjectDetail.jsx';
import Blog, { BlogEditor } from './components/Blog.jsx';

const base = new URL(/* @vite-ignore */ '../', import.meta.url).pathname;
const asset = (path) => `${base}assets/${path}`;
const link = (path = '') => `${base}${path}`;
const currentPath = () => decodeURIComponent(location.pathname.slice(base.length)).replace(/\/$/, '');

function Arrow() {
  return <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>;
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      let saved;
      try { saved = localStorage.getItem('theme'); } catch {}
      const next = saved === 'light' || saved === 'dark' ? saved : query.matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    query.addEventListener('change', sync);
    window.addEventListener('storage', sync);
    return () => { query.removeEventListener('change', sync); window.removeEventListener('storage', sync); };
  }, []);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch {}
  };
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  return <button className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {theme === 'dark' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></> : <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />}
    </svg>
  </button>;
}

function CanadaWebring() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://webring.ca/embed.js';
    script.defer = true;
    document.body.appendChild(script);
    return () => script.remove();
  }, []);
  return <div data-webring="ca" data-member="kevin-shen" />;
}

function ProjectCard({ project, index = 0 }) {
  return <a className="project-card card enter" href={link(`projects/${project.slug}/`)} style={{ '--delay': `${index * 80}ms`, viewTransitionName: `project-${project.slug}` }}>
    <div className="card-heading"><span>Projects · {project.name}</span><Arrow /></div>
    <div className={`project-image ${project.slug}`}><img src={asset(`projects/${project.image}`)} alt={project.alt} loading={index < 2 ? 'eager' : 'lazy'} /></div>
  </a>;
}

function ExperienceCard({ item, detail = false, index = 0 }) {
  const content = <>
    {item.logo ? <img className="company-logo" src={asset(`logos/${item.logo}.${item.logo === 'delph-jenkins' ? 'svg' : item.logo === 'multimatic' ? 'png' : 'jpg'}`)} alt={`${item.company} logo`} width="56" height="56" /> : <span className="company-initial" aria-hidden="true">{item.company[0]}</span>}
    <div className="experience-copy"><span className="card-label">{item.label || 'Experience'} · {item.company}</span><h2>{item.title}</h2>{item.revealDescription && <><p className="experience-teaser">{item.teaser}</p><div className="experience-reveal"><div><p>{item.description}</p></div></div></>}</div>
    <Arrow />
  </>;
  return <a className={`experience-card card enter${detail ? ' detail-experience' : ''}${item.revealDescription ? ' has-role-details' : ''}`} href={item.url} target="_blank" rel="noreferrer" style={{ '--delay': `${detail ? Math.min(index, 5) * 60 : index * 80 + 100}ms` }}>{content}</a>;
}

function Greeting({ reduced, paused }) {
  const name = "hey, im kevin";
  const [text, setText] = useState(reduced ? name : '');
  useEffect(() => {
    if (reduced) { setText(name); return; }
    if (paused) return;
    let position = 0;
    let deleting = false;
    let timer;
    setText('');
    const tick = () => {
      position += deleting ? -1 : 1;
      setText(name.slice(0, position));
      let delay = deleting ? 55 : 100;
      if (position === name.length) {
        deleting = true;
        delay = 2600;
      } else if (position === 0) {
        deleting = false;
        delay = 650;
      }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, [reduced, paused]);
  return <h1 className="greeting" aria-label={name}><span aria-hidden="true">{text}<span className="caret" /></span></h1>;
}

function Home({ reduced, paused, setPaused }) {
  const [order, setOrder] = useState([6, 5, 1, 0, 3]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (reduced || paused || hovered || focused) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const update = () => flushSync(() => setOrder(previous => [...previous.slice(1), previous[0]]));
      if (document.startViewTransition) document.startViewTransition(update);
      else update();
    }, 9000);
    return () => clearInterval(timer);
  }, [reduced, paused, hovered, focused]);
  return <>
    <div className="home-layout">
      <div className="home-column">
        <section className="intro enter"><Greeting reduced={reduced} paused={paused} /><p>full stack robotics engineer</p><p className="school-line">tron @uwaterloo <img className="waterloo-crest" src={asset('logos/uwaterloo.svg')} alt="University of Waterloo" width="28" height="32" /></p></section>
        {experience.slice(0, 3).map((item, index) => <ExperienceCard key={item.title} item={item} index={index} />)}
        <ProjectCard project={projects[2]} index={2} />
        <ProjectCard project={projects[4]} index={3} />
      </div>
      <div className="home-column featured-projects" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
        {order.map((projectIndex, index) => <ProjectCard key={projects[projectIndex].slug} project={projects[projectIndex]} index={index} />)}
      </div>
    </div>
    {!reduced && <button className="motion-toggle" onClick={() => setPaused(!paused)} aria-pressed={paused}>{paused ? 'resume motion' : 'pause motion'}</button>}
  </>;
}

export default function App() {
  const path = currentPath();
  const active = path.startsWith('projects') ? 'projects' : path === 'experience' ? 'experience' : (path === 'build-log' || path.startsWith('blog')) ? 'blog' : 'home';
  const project = projects.find(item => path === `projects/${item.slug}`);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  useEffect(() => { document.title = `${project?.name || (active === 'projects' ? 'Projects' : active === 'experience' ? 'Experience' : active === 'blog' ? 'Blog' : 'Kevin Shen')}${active === 'home' ? '' : ' · Kevin Shen'}`; }, [active, project]);
  return <div className="site-shell">
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><nav className="pill-nav" aria-label="Main navigation"><a href={link()} aria-current={active === 'home' ? 'page' : undefined}>kevin</a><a href={link('projects/')} aria-current={active === 'projects' ? 'page' : undefined}>projects</a><a href={link('experience/')} aria-current={active === 'experience' ? 'page' : undefined}>experience</a><a href={link('blog/')} aria-current={active === 'blog' ? 'page' : undefined}>blog</a></nav><nav className="external-nav" aria-label="External links"><a href="https://github.com/k44shen" target="_blank" rel="noreferrer">github</a><a href="https://www.linkedin.com/in/kevin-shen-/" target="_blank" rel="noreferrer">linkedin</a><a href="https://x.com/k44shen" target="_blank" rel="noreferrer">x</a><a href="mailto:k44shen@uwaterloo.ca">email</a><a href={link('resume.pdf')} target="_blank" rel="noreferrer">resume</a><a href={link('portfolio.pdf')} target="_blank" rel="noreferrer">portfolio</a><ThemeToggle /></nav></header>
    <main id="main">{project ? <ProjectDetail project={project} asset={asset} link={link} /> : active === 'blog' ? (path === 'blog/write' ? <BlogEditor link={link} /> : <Blog asset={asset} link={link} slug={path.startsWith('blog/') ? path.slice(5) : undefined} />) : active === 'projects' ? <section><h1 className="page-title enter">Projects</h1><div className="projects-grid">{projects.map((item, index) => <ProjectCard key={item.slug} project={item} index={index} />)}</div></section> : active === 'experience' ? <section><h1 className="page-title enter">Experience</h1><div className="experience-list">{experience.map((item, index) => <ExperienceCard key={item.company + item.title} item={item} index={index} detail />)}</div></section> : <Home reduced={reduced} paused={paused} setPaused={setPaused} />}</main>
    <footer><a href="mailto:k44shen@uwaterloo.ca">k44shen@uwaterloo.ca</a><div className="footer-rings"><CanadaWebring /><nav className="webring" aria-label="Tron webring"><a href="https://tronring.com/#kevinshen.work?nav=prev" aria-label="Previous site">←</a><a href="https://tronring.com/#kevinshen.work" target="_blank" rel="noreferrer"><img src={asset('logos/tron-ring.png')} alt="Tron Ring" width="32" height="32" /></a><a href="https://tronring.com/#kevinshen.work?nav=next" aria-label="Next site">→</a></nav></div></footer>
  </div>;
}
