import { education, experience, impact, profile, skills } from '../data';
import bonian from '../images/bonian.webp';
import genIclick from '../images/gen-iclick.webp';
import islamicMind from '../images/islamic-mind.webp';
import casterDesktop from '../images/caster-desktop.webp';
import casterPhone from '../images/caster-phone.webp';
import mindtrex from '../images/mindtrex.webp';
import mySamator from '../images/my-samator.webp';
import quranKareem from '../images/quran-kareem.webp';
import rapel from '../images/rapel.webp';
import Clips from './clips';
import Guide from './guide';
import { scenes } from './impact-art';
import Motion from './motion';
import OpenAll from './open-all';

const earlierApps = [
  {
    title: 'Gen iClick',
    company: 'Generali Indonesia, 2019 to 2020. React Native consultant',
    image: genIclick,
    link: 'https://play.google.com/store/apps/details?id=com.generali.mobile.iclick',
  },
  {
    title: 'Rapel',
    company: 'Freelance, 2019. Team lead and React Native developer',
    image: rapel,
    link: 'https://play.google.com/store/apps/details?id=sg.com.jetdigital.werider.app',
  },
  {
    title: 'Islamic Mind',
    company: 'Aegislabs',
    plain: true, image: islamicMind,
    link: 'https://play.google.com/store/apps/details?id=com.islamicmind.global',
  },
  {
    title: 'Mindtrex',
    company: 'Aegislabs',
    plain: true, image: mindtrex,
    link: 'https://play.google.com/store/apps/details?id=com.mindtrexacademy',
  },
  { title: 'Qur’an Kareem', company: 'Aegislabs', plain: true, image: quranKareem },
  { title: 'My Samator', company: 'Aegislabs', plain: true, image: mySamator },
  { title: 'Bonian', company: 'Nevsky Prospekt', plain: true, image: bonian },
];

const monthIndex = value => {
  const [year, month] = value.split('-').map(Number);
  return year * 12 + month - 1;
};
const now = new Date().toISOString().slice(0, 7);
const careerStart = Math.min(...experience.map(job => monthIndex(job.start)));
const careerLength = monthIndex(now) + 1 - careerStart;

const formatMonth = value =>
  new Date(`${value}-01T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const jobId = index => `job-${index + 1}`;
const firstYear = Math.ceil(careerStart / 12);
const lastYear = Math.floor((careerStart + careerLength - 1) / 12);
const years = [];
for (let year = firstYear; year <= lastYear; year += 3) years.push(year);

const percent = months => `${(months / careerLength) * 100}%`;

function Job({ index, role, company, terms, start, end, points }) {
  return (
    <details className="job" id={jobId(index)} open={index === 0}>
      <summary>
        <span className="who">
          <h3>{role}</h3>
          <span>{company}</span>
        </span>
        <span className="when">
          {formatMonth(start)} – {end ? formatMonth(end) : 'Present'}
        </span>
        <span className="track" aria-hidden="true">
          <span
            className="bar"
            style={{
              left: percent(monthIndex(start) - careerStart),
              width: percent(monthIndex(end ?? now) + 1 - monthIndex(start)),
            }}
          />
        </span>
      </summary>
      <div className="more">
        <p>{terms}</p>
        <ul>
          {points.map(point => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </details>
  );
}

const [coreSkills, ...otherSkills] = [skills[1], skills[0], ...skills.slice(2)];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  url: 'https://silogos.github.io/me/',
  sameAs: [profile.linkedin, profile.github],
};

export default function Home() {
  return (
    <Motion>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="hero">
        <nav className="menu" aria-label="Main">
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="intro">
          <div className="enter">
            <h1>{profile.name}</h1>
            <p className="role">
              {profile.role} in {profile.location}
            </p>
          </div>
          <p className="statement enter">{profile.intro}</p>
          <p className="actions enter">
            <a className="button" href={`mailto:${profile.email}`}>
              Email me
            </a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.github}>GitHub</a>
          </p>
        </div>
        <Guide />
      </header>

      <main id="main" tabIndex={-1}>
        <section id="impact">
          <div className="frame">
            <div className="bar-top">
              <h2>Selected impact</h2>
              <div className="ticks" aria-hidden="true">
                {impact.map(({ title }) => (
                  <i key={title} />
                ))}
              </div>
            </div>
            <ul className="stories">
              {impact.map(({ title, text, company, job, scene }) => {
                const Scene = scenes[scene];
                return (
                  <li className="story" key={title}>
                    <div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                      <a href={`#${jobId(job - 1)}`}>My role at {company}</a>
                    </div>
                    <Scene />
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id="projects">
          <div className="bar-top">
            <h2>Personal projects</h2>
          </div>
          <article className="project caster">
            <div className="about">
              <h3>Caster</h3>
              <p>
                Cast an Android phone’s screen, game audio, and microphone to a Mac over Wi-Fi or a USB cable, with no
                ADB or Developer Options. Made for mobile gamers and streamers who capture in OBS.
              </p>
              <p className="stack">Kotlin, Jetpack Compose, Rust, Tauri, WebRTC</p>
              <p className="actions">
                <a className="button" href="https://github.com/silogos/caster/releases/latest">
                  Download Caster
                </a>
                <a href="https://github.com/silogos/caster">Caster on GitHub</a>
              </p>
            </div>
            <figure>
              <img
                className="phone"
                src={casterPhone.src}
                width={casterPhone.width}
                height={casterPhone.height}
                alt="Caster on Android, sharing the screen by cable with a choice of quality profiles"
                loading="lazy"
              />
              <img
                className="desktop"
                src={casterDesktop.src}
                width={casterDesktop.width}
                height={casterDesktop.height}
                alt="Caster on the Mac, on air with separate audio and mic controls"
                loading="lazy"
              />
              <figcaption>Interface designs for the Android app and the Mac receiver</figcaption>
            </figure>
          </article>

          <article className="project vlow">
            <div className="about">
              <h3>VLOW</h3>
              <p>
                A video studio that an AI agent works in for you. It writes the script, records the voice, and animates
                every scene in time with the spoken words. It comes with 76 ready-made videos to start from.
              </p>
              <p className="stack">Open source, built on HyperFrames</p>
              <p className="actions">
                <a className="button" href="https://silogos.github.io/vlow/">
                  See the videos
                </a>
                <a href="https://github.com/silogos/vlow">VLOW on GitHub</a>
              </p>
            </div>
            <Clips />
          </article>
        </section>

        <section id="apps" className="wrap">
          <h2>Company and freelance apps</h2>
          <p className="lead">
            Built between 2016 and 2020. Gen iClick and Rapel are shown as they look on Google Play today.
          </p>
          <ul className="apps">
            {earlierApps.map(({ title, company, image, link, plain }) => (
              <li key={title}>
                <div className={plain ? 'tile plain' : 'tile'}>
                  <img
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    alt={`Screens from the ${title} app`}
                    loading="lazy"
                  />
                </div>
                <h3>{link ? <a href={link}>{title}</a> : title}</h3>
                <p>{company}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="experience">
          <div className="wrap">
            <h2>Experience</h2>
            <p className="lead">{profile.about}</p>
            <div className="career">
              <OpenAll />
              <div className="years" aria-hidden="true">
                <div>
                  {years.map(year => (
                    <span key={year} style={{ left: percent(year * 12 - careerStart) }}>
                      {year}
                    </span>
                  ))}
                </div>
              </div>
              {experience.map((job, index) => (
                <Job key={job.company + job.start} index={index} {...job} />
              ))}
            </div>
          </div>
        </section>

        <section id="skills" className="wrap">
          <h2>Skills</h2>
          <dl className="skills">
            {[coreSkills, ...otherSkills].map(([group, items]) => (
              <div key={group}>
                <dt>{group}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
          <h2 id="education">Education</h2>
          <ul className="education">
            {education.map(({ title, school, note, period }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{school}</p>
                <p>
                  {period}
                  {note && `. ${note}`}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer id="contact">
        <h2>Get in touch</h2>
        <a className="email" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <p className="actions">
          <a href={profile.linkedin}>LinkedIn</a>
          <a href={profile.github}>GitHub</a>
        </p>
      </footer>
    </Motion>
  );
}
