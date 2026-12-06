import { useAuthStore } from '../../store/authStore';
import LandingHeader from './LandingHeader';
import HeroSection from './HeroSection';
import HowItWorksSection from './HowItWorksSection';
import FeaturesSection from './FeaturesSection';
import GamificationSection from './GamificationSection';
import PrinciplesSection from './PrinciplesSection';
import CtaSection from './CtaSection';
import LandingFooter from './LandingFooter';

// ── Main landing page ────────────────────────────────────────────────────────

export default function LandingPage() {
  const user = useAuthStore((s) => s.user);
  const signedIn = Boolean(user);

  return (
    <div className="min-h-screen bg-canvas text-fg flex flex-col font-sans antialiased transition-colors">

      {/* ── Nav ── */}
      <LandingHeader signedIn={signedIn} />

      {/* ── Hero ── */}
      <HeroSection signedIn={signedIn} />

      {/* ── How it works ── */}
      <HowItWorksSection />

      {/* ── Features ── */}
      <FeaturesSection />

      {/* ── Gamification ── */}
      <GamificationSection />

      {/* ── Principles ── */}
      <PrinciplesSection />

      {/* ── CTA ── */}
      {!user && <CtaSection />}

      {/* ── Footer ── */}
      <LandingFooter />
    </div>
  );
}
