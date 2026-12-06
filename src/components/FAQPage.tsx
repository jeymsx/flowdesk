import { useId, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PublicPageLayout, { BackButton } from './PublicPageLayout';
import { DURATION, EASE_OUT } from './ui/motion';

interface FAQSection {
  section: string;
  questions: { q: string; a: string }[];
}

const FAQ_DATA: FAQSection[] = [
  {
    section: "General",
    questions: [
      {
        q: "What is FlowDesk?",
        a: "FlowDesk is a customizable personal dashboard designed to help you organize your digital workspace. You can drag and drop widgets for tasks, notes, calendars, and focus timers to build a setup that works for you."
      },
      {
        q: "Is FlowDesk free to use?",
        a: "Yes! FlowDesk is currently free for all users. You can create an account, save multiple layouts, and access all our core widgets without any subscription fees."
      }
    ]
  },
  {
    section: "Account & Data",
    questions: [
      {
        q: "How is my data stored?",
        a: "We use Supabase for secure data storage. Your profile, tasks, and layouts are stored in a PostgreSQL database with Row Level Security (RLS) to ensure only you can access your information."
      },
      {
        q: "Are my notes private?",
        a: "Absolutely. FlowDesk includes a dedicated encryption layer for notes. When you create a note, it can be encrypted before it ever leaves your browser, meaning even we can't read the content without your key."
      }
    ]
  },
  {
    section: "Features",
    questions: [
      {
        q: "How do I add new widgets?",
        a: "Open the sidebar and expand the 'Widgets' section. You can toggle widgets on and off. Once visible, you can drag them to reposition or use the handle to resize them."
      },
      {
        q: "How do I save a custom layout?",
        a: "After arranging your widgets exactly how you like them, go to the 'Saved Layouts' section in the sidebar, click 'Save current layout', and give it a name. You can switch between different layouts for work, study, or relaxation."
      },
      {
        q: "How does the gamification system work?",
        a: "You earn XP for completing tasks and finishing focus sessions. As you earn XP, you'll level up and unlock new titles. Maintaining a daily streak also provides bonus rewards!"
      }
    ]
  },
  {
    section: "Troubleshooting",
    questions: [
      {
        q: "The dashboard layout looks broken on my phone.",
        a: "FlowDesk uses a specialized 'Mobile View' for smaller screens. If a layout looks cramped, try resetting the layout from the settings menu or using one of the mobile-optimized default layouts."
      },
      {
        q: "Why isn't my focus timer syncing across devices?",
        a: "For performance and accuracy, focus timers run locally in your browser session. While your XP and history sync to your account, an active timer cannot be 'handed off' to another device mid-session."
      }
    ]
  }
];


interface AccordionItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

function AccordionItem({ question, answer, isOpen, onToggle }: AccordionItemProps) {
  const panelId = useId();
  return (
    <div className="border-b border-line/60 last:border-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="w-full flex items-center justify-between py-5 text-left rounded-md transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-app"
      >
        <span className={`text-sm font-semibold transition-colors ${isOpen ? 'text-accent-fg' : 'text-fg group-hover:text-accent-fg'}`}>
          {question}
        </span>
        <svg
          className={`w-4 h-4 text-fg-icon transition-[color,transform] duration-200 ease-out ${isOpen ? 'rotate-180 text-accent-fg' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-label={question}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="pb-6 text-sm leading-relaxed text-fg-body">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQPage() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <PublicPageLayout>
      <BackButton />

      {/* Header */}
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-fg">Frequently Asked Questions</h1>
        <p className="mt-2 text-sm text-fg-muted">
          Everything you need to know about setting up your FlowDesk workspace.
        </p>
      </div>

      {/* FAQ Sections */}
      <div className="space-y-12">
        {FAQ_DATA.map((section, sIdx) => (
          <section key={section.section}>
            <h2 className="text-base font-semibold text-fg mb-4">
              {section.section}
            </h2>
            <div className="border-t border-line">
              {section.questions.map((item, qIdx) => {
                const id = `${sIdx}-${qIdx}`;
                return (
                  <AccordionItem
                    key={id}
                    question={item.q}
                    answer={item.a}
                    isOpen={openId === id}
                    onToggle={() => toggle(id)}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </PublicPageLayout>
  );
}
