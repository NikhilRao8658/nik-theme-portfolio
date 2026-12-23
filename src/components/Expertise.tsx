import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { projectsUsing, skillCategories } from '../data/portfolio';

const ALL_SKILLS = [...new Set(skillCategories.flatMap((c) => c.skills))];
const HALF = Math.ceil(ALL_SKILLS.length / 2);
import SectionLabel from './ui/SectionLabel';
import SplitText from './ui/SplitText';
import Magnetic from './ui/Magnetic';
import Reveal from './ui/Reveal';
import Marquee from './fx/Marquee';

const EASE = [0.16, 1, 0.3, 1] as const;

function SkillChip({ name, i }: { name: string; i: number }) {
  const reduce = useReducedMotion();
  const used = projectsUsing(name);
  return (
    <motion.li
      initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -12, filter: 'blur(4px)', transition: { duration: 0.25 } }}
      transition={{ duration: 0.7, delay: i * 0.05, ease: EASE }}
      className="list-none"
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 4 + (i % 3), repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
      >
        <Magnetic strength={0.4}>
          <div className="group relative rounded-full border border-line bg-bg/60 px-5 py-3 backdrop-blur-md text-[clamp(1rem,1.5vw,1.25rem)] tracking-[-0.02em] transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-on-accent">
            {name}
            {used.length > 0 && (
              <span className="pointer-events-none absolute top-full left-1/2 z-10 mt-2 w-max max-w-[220px] -translate-x-1/2 translate-y-1 rounded-md border border-line bg-surface px-3 py-2 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-muted opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                Used in {used.join(', ')}
              </span>
            )}
          </div>
        </Magnetic>
      </motion.div>
    </motion.li>
  );
}

export default function Expertise() {
  const [active, setActive] = useState(skillCategories[0].id);
  const cat = skillCategories.find((c) => c.id === active)!;

  return (
    <section id="expertise" className="relative px-4 py-28 md:px-8 md:py-44" aria-labelledby="expertise-title">
      <div className="mb-16 grid gap-8 md:mb-24 md:grid-cols-12">
        <div className="md:col-span-4">
          <SectionLabel index="02">Expertise</SectionLabel>
        </div>
        <div className="md:col-span-8">
          <SplitText
            as="h2"
            text="The toolkit behind the work."
            className="block text-[clamp(2.4rem,6vw,5.6rem)] leading-[0.95] font-bold tracking-[-0.035em]"
          />
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-[46ch] text-muted">
              The stack I use every day at work and on freelance projects — no percentage bars. Hover a skill to see which projects put it to work.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="-mx-4 mb-20 space-y-3 md:-mx-8 md:mb-28" aria-label={`${ALL_SKILLS.length} skills`}>
        <Marquee items={ALL_SKILLS.slice(0, HALF)} className="font-display text-[clamp(1.8rem,4vw,3.6rem)] font-bold tracking-[-0.03em]" />
        <Marquee reverse items={ALL_SKILLS.slice(HALF)} className="text-outline-accent font-display text-[clamp(1.8rem,4vw,3.6rem)] font-bold tracking-[-0.03em]" />
      </div>

      <div className="grid gap-12 md:grid-cols-12 md:gap-6">
        <div role="tablist" aria-label="Skill categories" aria-orientation="vertical" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:col-span-5 md:mx-0 md:block md:overflow-visible md:px-0 md:pb-0">
          {skillCategories.map((c) => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                role="tab"
                id={`tab-${c.id}`}
                aria-selected={on}
                aria-controls="skills-panel"
                onMouseEnter={() => setActive(c.id)}
                onFocus={() => setActive(c.id)}
                onClick={() => setActive(c.id)}
                className={`group relative flex shrink-0 items-baseline gap-4 rounded-full border px-4 py-2 text-left transition-colors duration-500 md:w-full md:rounded-none md:border-0 md:border-t md:px-0 md:py-6 ${
                  on ? 'border-fg md:border-line' : 'border-line'
                }`}
              >
                <span className={`hidden font-mono text-xs transition-colors md:inline ${on ? 'text-fg' : 'text-faint'}`}>{c.index}</span>
                <span
                  className={`text-[15px] whitespace-nowrap transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] md:text-[clamp(1.6rem,2.8vw,2.6rem)] md:tracking-[-0.04em] ${
                    on ? 'text-fg md:translate-x-3' : 'text-muted group-hover:text-fg'
                  }`}
                >
                  {on ? <span className="md:text-accent">{c.title}</span> : c.title}
                </span>
                {on && <motion.span layoutId="skill-bar" className="absolute top-[-1px] left-0 hidden h-px w-full bg-accent md:block" transition={{ duration: 0.6, ease: EASE }} />}
              </button>
            );
          })}
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <div className="md:sticky md:top-32">
            <div id="skills-panel" role="tabpanel" aria-labelledby={`tab-${cat.id}`} className="relative min-h-[340px] rounded-[24px] border border-line bg-bg/50 p-6 backdrop-blur-md md:p-10">
              <span aria-hidden="true" className="text-outline pointer-events-none absolute -top-6 right-4 font-display text-[9rem] leading-none font-extrabold select-none md:text-[12rem]">
                {cat.index}
              </span>
              <AnimatePresence mode="wait">
                <motion.div key={cat.id} className="relative">
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="max-w-[36ch] text-muted"
                  >
                    {cat.blurb}
                  </motion.p>
                  <ul className="mt-10 flex flex-wrap gap-3">
                    {cat.skills.map((s, i) => (
                      <SkillChip key={s} name={s} i={i} />
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
