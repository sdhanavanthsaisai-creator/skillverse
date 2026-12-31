'use client';

import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code,
  Gamepad2,
  Layers,
  Lightbulb,
  Map,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { SKILL_MAP, formatMinutes } from '@skillverse/shared';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { careerIcon } from '@/lib/icon-map';

const reveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5, ease: 'easeOut' as const },
};

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Career Roadmap',
    description:
      'Tell SkillVerse your goal, college year and current skills. The AI mentor finds the gaps and orders what to learn next.',
    accent: 'text-secondary bg-secondary/10 border-secondary/30',
  },
  {
    icon: Gamepad2,
    title: 'Playable 3D Worlds',
    description:
      'Walk a voxel island with WASD and a mouse, meet NPC guides, and pick up missions on glowing beacons. No static screenshots.',
    accent: 'text-primary-soft bg-primary/15 border-primary/30',
  },
  {
    icon: Code,
    title: 'Real Coding Missions',
    description:
      'Every mission is a real function with real test cases. Write JavaScript, run it in your browser, and watch tests pass.',
    accent: 'text-success bg-success/10 border-success/30',
  },
  {
    icon: Lightbulb,
    title: 'AI Hints On Demand',
    description:
      'Stuck on a bug? Ask for a hint from the server-side Gemini mentor. Hints guide you without handing over the answer.',
    accent: 'text-warning bg-warning/10 border-warning/30',
  },
  {
    icon: Trophy,
    title: 'XP, Levels & Badges',
    description:
      'Earn XP for solved missions, keep a daily streak, unlock achievements and level up from Explorer to Legend.',
    accent: 'text-warning bg-warning/10 border-warning/30',
  },
  {
    icon: Layers,
    title: 'Progress You Can Prove',
    description:
      'Completed missions prove skills on your profile. Career readiness grows from real work, not from watched videos.',
    accent: 'text-secondary bg-secondary/10 border-secondary/30',
  },
];

const STEPS = [
  {
    icon: Target,
    step: '01',
    title: 'Tell us your goal',
    description:
      'Six quick onboarding steps: who you are, where you study, what you know, the role you want, and how you like to learn.',
  },
  {
    icon: Map,
    step: '02',
    title: 'AI maps your path',
    description:
      'The career assistant compares your skills with your target role and builds a roadmap with prerequisites and clear objectives.',
  },
  {
    icon: Gamepad2,
    step: '03',
    title: 'Enter your world',
    description:
      'Step into a 3D voxel world, talk to NPCs, and accept missions tied to the skills on your roadmap.',
  },
  {
    icon: Code,
    step: '04',
    title: 'Write code, earn XP',
    description:
      'Solve coding challenges, pass the tests and watch your XP, streak, achievements and career readiness climb.',
  },
];

const SHOWCASE = [
  { skillId: 'python-basics', glyph: 'Py', color: '#FFD43B' },
  { skillId: 'java-basics', glyph: 'Jv', color: '#F89820' },
  { skillId: 'c-basics', glyph: 'C', color: '#7AA2F7' },
  { skillId: 'cpp-basics', glyph: 'C++', color: '#659AD2' },
  { skillId: 'js-basics', glyph: 'JS', color: '#F7DF1E' },
  { skillId: 'html-css', glyph: '</>', color: '#FF7A59' },
  { skillId: 'sql-basics', glyph: 'SQL', color: '#00D6C9' },
  { skillId: 'dsa-complexity', glyph: 'DSA', color: '#7057FF' },
  { skillId: 'ai-ml-basics', glyph: 'AI', color: '#37D67A' },
  { skillId: 'fullstack-nextjs', glyph: 'FS', color: '#9299B5' },
];

export function LandingSections() {
  return (
    <>
      {/* Feature showcase */}
      <section
        id="features"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <motion.div {...reveal} className="max-w-2xl">
          <p className="label-caps text-secondary">Built like a game</p>
          <h2 className="text-ink mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            A learning loop that feels like play.
          </h2>
          <p className="text-muted mt-4 text-base leading-relaxed">
            SkillVerse combines a career mentor, a 3D world engine and a real code runner in one
            loop: aim, explore, build, prove.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                {...reveal}
                transition={{ duration: 0.45, delay: index * 0.05, ease: 'easeOut' }}
                className="panel panel-hover group flex flex-col gap-3 p-6"
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-xl border ${feature.accent}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-ink text-base font-bold">{feature.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{feature.description}</p>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-line/50 bg-surface/30 border-y">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <motion.div {...reveal} className="max-w-2xl">
            <p className="label-caps text-secondary">How it works</p>
            <h2 className="text-ink mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              From career goal to playable mission in four steps.
            </h2>
          </motion.div>

          <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.li
                  key={item.step}
                  {...reveal}
                  transition={{ duration: 0.45, delay: index * 0.07, ease: 'easeOut' }}
                  className="border-line/70 bg-bg/50 relative flex flex-col gap-3 rounded-2xl border p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="border-primary/30 bg-primary/15 text-primary-soft grid h-10 w-10 place-items-center rounded-xl border">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="text-muted/70 font-mono text-xs font-semibold tracking-widest">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-ink text-base font-bold">{item.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{item.description}</p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Programming language showcase */}
      <section id="skills" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <motion.div
          {...reveal}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <p className="label-caps text-secondary">Explore skills</p>
            <h2 className="text-ink mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              One universe. Every technical skill you need.
            </h2>
            <p className="text-muted mt-4 text-base leading-relaxed">
              Pick a track now. JavaScript and DSA worlds are playable today. Every other track
              appears on your roadmap and is ready for new missions.
            </p>
          </div>
          <ButtonLink href="/roadmap" variant="outline" className="shrink-0">
            Build my roadmap
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SHOWCASE.map((item, index) => {
            const skill = SKILL_MAP[item.skillId];
            if (!skill) return null;
            const playable = skill.missionIds.length > 0;
            return (
              <motion.article
                key={item.skillId}
                {...reveal}
                transition={{ duration: 0.4, delay: index * 0.04, ease: 'easeOut' }}
                className="panel panel-hover flex flex-col gap-3 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-bg grid h-10 min-w-10 place-items-center rounded-xl px-2 font-mono text-xs font-bold"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  >
                    {item.glyph}
                  </span>
                  <Badge tone={playable ? 'success' : 'neutral'}>
                    {playable ? 'Playable now' : 'Roadmap track'}
                  </Badge>
                </div>
                <div>
                  <h3 className="text-ink text-sm font-bold">{skill.name}</h3>
                  <p className="text-muted mt-1 text-xs leading-relaxed">{skill.description}</p>
                </div>
                <p className="text-muted/80 mt-auto pt-2 text-[11px] font-medium uppercase tracking-wider">
                  {skill.difficulty} · {formatMinutes(skill.estimatedHours * 60)}
                </p>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <motion.div
          {...reveal}
          className="panel relative overflow-hidden p-7 sm:p-10 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12"
        >
          <div
            className="bg-primary/20 pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="label-caps text-secondary">About SkillVerse</p>
            <h2 className="text-ink mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Built for students who would rather build than binge-watch.
            </h2>
            <p className="text-muted mt-4 text-sm leading-relaxed sm:text-base">
              SkillVerse is an AI-powered, gamified learning platform. Students describe their
              current skills and career ambition. The platform maps the missing skills, turns them
              into missions, and drops the student into an interactive 3D world to learn by doing.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['python-basics', 'js-basics', 'dsa-arrays-hashing', 'ai-ml-basics'].map(
                (skillId) => {
                  const skill = SKILL_MAP[skillId];
                  if (!skill) return null;
                  const Icon = careerIcon(skill.category === 'data-ai' ? 'bot' : 'code');
                  return (
                    <span
                      key={skillId}
                      className="border-line bg-bg/60 text-ink inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium"
                    >
                      <Icon className="text-secondary h-3.5 w-3.5" aria-hidden="true" />
                      {skill.name}
                    </span>
                  );
                },
              )}
            </div>
          </div>

          <div className="border-primary/30 bg-bg/60 relative mt-8 rounded-2xl border p-6 lg:mt-0">
            <span className="border-secondary/30 bg-secondary/10 text-secondary grid h-11 w-11 place-items-center rounded-xl border">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-ink mt-4 text-xl font-bold">Your first world is already live.</h3>
            <p className="text-muted mt-2 text-sm leading-relaxed">
              Enter JavaScript Foundry, talk to Nova, and light the beacon with real code. No
              install, no waiting list.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <ButtonLink href="/signup">
                Start Your Adventure
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/world" variant="outline">
                Explore Worlds
              </ButtonLink>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
