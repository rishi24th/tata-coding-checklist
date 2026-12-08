import { Icon } from '@/components/Icon'

const PROMPTS = [
  {
    title: 'Explain a confusing letter',
    text: 'I am sixty-eight. Below is a letter from the hospital, with my name and any ID numbers removed. Please explain it in plain, simple words. Then list anything it asks me to do, and suggest three questions I could ask my doctor about it. Do not give me medical advice.',
    after: 'Then paste the letter underneath, with your name and any ID numbers taken out.',
  },
  {
    title: 'Turn scribbled notes into a list for the doctor',
    text: 'Here are my notes from the last two weeks. Turn them into a short list for my doctor’s appointment. Put my three most important concerns first. Then any symptoms, with when they started and how often they happen. Then my questions. Keep it short and easy to read.',
    after: 'Then paste or type your notes underneath.',
  },
  {
    title: 'Make a medicine timetable',
    text: 'Here is the list of my medicines and what the labels say about when to take them. Make me a simple table with four rows: morning, midday, evening and bedtime. Do not change any doses. If anything is unclear, flag it so I can ask my pharmacist.',
    after: 'Then type your medicine list underneath, exactly as the labels say.',
  },
]

/** Members-only bonus (moved out of the free VSL on 2026-12-08). */
export function ClaudeBonus() {
  return (
    <section id="bonus-claude" className="mt-16 scroll-mt-6 px-1 sm:px-4" aria-labelledby="bonus-title">
      <p className="bf-tag bf-tag-coral">Members bonus</p>
      <h2 id="bonus-title" className="bf-h2 mt-3">
        Let an AI helper <span className="bf-hi">do the paperwork.</span>
      </h2>
      <p className="mt-3 max-w-[820px] text-[19px] text-ink-2">
        If you have a computer or tablet, a free AI assistant such as Claude (claude.ai) can take some of the paperwork off your hands. You
        talk to it by typing, like a text message. Copy these three word for word.
      </p>
      <ol className="mt-8 grid gap-5 lg:grid-cols-3">
        {PROMPTS.map((p, i) => (
          <li key={p.title} className="bf-card flex flex-col p-6">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-teal font-display text-[1.4rem] font-semibold text-white">{i + 1}</span>
            <h3 className="bf-h3 mt-4 !text-[1.35rem]">{p.title}</h3>
            <p className="mt-3 rounded-[18px] bg-sand p-4 text-[17px] leading-relaxed">“{p.text}”</p>
            <p className="mt-3 text-[16px] text-ink-2">{p.after}</p>
          </li>
        ))}
      </ol>
      <div className="bf-card mt-6 flex gap-4 p-6">
        <Icon name="shield" size={28} className="mt-1 flex-none text-teal" />
        <div className="text-[18px]">
          <p className="font-bold">Three safety rules</p>
          <ol className="mt-2 list-decimal space-y-1 pl-6">
            <li>Never type a Social Security, Medicare or NHS number, a password or bank details. It doesn’t need them.</li>
            <li>Always check what it writes against the original letter or label. These tools can be confidently wrong.</li>
            <li>Treat what it says as information, never as medical advice. Your doctor and pharmacist have the final word.</li>
          </ol>
        </div>
      </div>
    </section>
  )
}
