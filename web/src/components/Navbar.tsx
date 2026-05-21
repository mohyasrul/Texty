"use client"
import { useState, useEffect } from 'react';
import { Menu, Globe, Clock } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export default function Navbar({ dict, lang }: { dict: any, lang: string }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -80% 0px' }
    );

    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  const handleInstall = () => {
    const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL
    if (cwsUrl) {
      window.open(cwsUrl, '_blank')
    } else {
      alert(dict.installReviewMsg)
    }
  }

  const navLinks = [
    { href: '#fitur', id: 'fitur', label: dict.features },
    { href: '#harga', id: 'harga', label: dict.pricing },
    { href: `/${lang}/compare`, id: '', label: dict.compare },
    { href: '#faq', id: 'faq', label: dict.faq },
  ];

  return (
    <>
      <nav id="navbar" className={`fixed top-0 left-0 right-0 z-50 bg-cream/80 backdrop-blur-lg transition-all duration-300 ${isScrolled ? 'shadow-sm' : 'border-b border-sand'}`}>
        <div className="max-w-6xl mx-auto h-16 px-6 flex items-center justify-between">
            <a href="#" className="flex items-center gap-2.5 group">
                <Image src="/icon-32.png" alt="Texty" width={32} height={32} className="w-8 h-8 rounded-md group-hover:opacity-90 transition-opacity duration-300" unoptimized />
                <span className="font-display font-semibold text-lg tracking-tight text-ink">Texty</span>
            </a>
            <div className="hidden md:flex items-center gap-8">
                {navLinks.map((link) => (
                  link.id ? (
                    <a
                      key={link.href}
                      href={link.href}
                      className={`text-sm transition-colors duration-200 ${activeSection === link.id ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-sm text-muted hover:text-ink transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  )
                ))}
                <Link
                    href={pathname ? pathname.replace(`/${lang}`, `/${lang === 'id' ? 'en' : 'id'}`) : `/${lang === 'id' ? 'en' : 'id'}`}
                    className="flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors duration-200"
                >
                    <Globe className="w-4 h-4" />
                    <span className="uppercase">{lang === 'id' ? 'EN' : 'ID'}</span>
                </Link>
                <button
                    onClick={handleInstall}
                    title={dict.installTooltip}
                    className="btn-primary px-5 py-2 bg-ink/80 text-cream text-sm font-medium rounded-md hover:bg-ink transition-colors duration-300 inline-flex items-center gap-1.5 cursor-pointer border-0">
                    <Clock className="w-3.5 h-3.5" />
                    {dict.install}
                </button>
            </div>
            <button aria-label="Toggle Menu" onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-ink">
                <Menu className="w-5 h-5" />
            </button>
        </div>
        {menuOpen && (
          <div id="mobileMenu" className="md:hidden bg-cream border-t border-sand px-6 py-4">
              <div className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    link.id ? (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className={`text-sm py-2 ${activeSection === link.id ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="text-sm text-muted hover:text-ink py-2"
                      >
                        {link.label}
                      </Link>
                    )
                  ))}
                  <Link
                      href={pathname ? pathname.replace(`/${lang}`, `/${lang === 'id' ? 'en' : 'id'}`) : `/${lang === 'id' ? 'en' : 'id'}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 text-sm text-muted hover:text-ink py-2"
                  >
                      <Globe className="w-4 h-4" />
                      Switch to {lang === 'id' ? 'English' : 'Indonesia'}
                  </Link>
                  <button
                      onClick={() => { setMenuOpen(false); handleInstall(); }}
                      title={dict.installTooltip}
                      className="btn-primary px-5 py-2.5 bg-ink/80 text-cream text-sm font-medium rounded-md w-full inline-flex items-center justify-center gap-1.5 cursor-pointer border-0">
                      <Clock className="w-3.5 h-3.5" />
                      {dict.install}
                  </button>
              </div>
          </div>
        )}
      </nav>
    </>
  );
}