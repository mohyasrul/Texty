import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Marquee from '@/components/Marquee';
import Stats from '@/components/Stats';
import PainPoints from '@/components/PainPoints';
import LiveDemo from '@/components/LiveDemo';
import Features from '@/components/Features';
import Transparency from '@/components/Transparency';
import Testimonials from '@/components/Testimonials';
import Pricing from '@/components/Pricing';
import Faq from '@/components/Faq';
import Footer from '@/components/Footer';
import ScrollReveal from '@/components/ScrollReveal';
import ScrollProgress from '@/components/ScrollProgress';
import BackToTop from '@/components/BackToTop';
import { getDictionary } from '@/dictionaries/getDictionary';
import { Locale } from '@/i18n-config';

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);

  return (
    <>
      <ScrollProgress />
      <ScrollReveal />
      <Navbar dict={dict.navbar} lang={lang} />
      <Hero dict={dict.hero} />
      <Marquee dict={dict.marquee} />
      <PainPoints dict={dict.painpoints} />
      <LiveDemo dict={dict.livedemo} />
      <Features dict={dict.features} />
      <Transparency dict={dict.transparency} />
      <Pricing dict={dict.pricing} />
      <Faq dict={dict.faq} />
      <Footer dict={dict.footer} lang={lang} />
      <BackToTop />
    </>
  );
}