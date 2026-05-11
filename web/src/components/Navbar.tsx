"use client"
import { useState, useEffect } from 'react';
import { Menu, Globe } from 'lucide-react';
import Link from 'next/link';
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

  const showToast = (msg: string) => {
    alert(msg); // Placeholder for actual toast
  };

  return (
    <>
      <nav id="navbar" className={`fixed top-0 left-0 right-0 z-50 bg-cream/80 backdrop-blur-lg transition-all duration-300 ${isScrolled ? 'shadow-sm' : 'border-b border-sand'}`}>
        <div className="max-w-6xl mx-auto h-16 px-6 flex items-center justify-between">
            <a href="#" className="flex items-center gap-2.5 group">
                <div className="w-8 h-8 bg-ink rounded-md flex items-center justify-center group-hover:bg-accent transition-colors duration-300">
                    <span className="text-cream font-display font-bold text-sm">T</span>
                </div>
                <span className="font-display font-semibold text-lg tracking-tight text-ink">Texty</span>
            </a>
            <div className="hidden md:flex items-center gap-8">
                <a href="#fitur" className={`text-sm transition-colors duration-200 ${activeSection === 'fitur' ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}>{dict.features}</a>
                <a href="#harga" className={`text-sm transition-colors duration-200 ${activeSection === 'harga' ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}>{dict.pricing}</a>
                <a href="#faq" className={`text-sm transition-colors duration-200 ${activeSection === 'faq' ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}>{dict.faq}</a>
                <Link
                    href={pathname ? pathname.replace(`/${lang}`, `/${lang === 'id' ? 'en' : 'id'}`) : `/${lang === 'id' ? 'en' : 'id'}`}
                    className="flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors duration-200"
                >
                    <Globe className="w-4 h-4" />
                    <span className="uppercase">{lang === 'id' ? 'EN' : 'ID'}</span>
                </Link>
                <button
                    onClick={() => showToast('🚀 Extension sedang dalam review Chrome Web Store. Daftar email untuk notifikasi!')}
                    className="btn-primary px-5 py-2 bg-ink text-cream text-sm font-medium rounded-md hover:bg-accent transition-colors duration-300">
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
                  <a href="#fitur" onClick={() => setMenuOpen(false)} className={`text-sm py-2 ${activeSection === 'fitur' ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}>{dict.features}</a>
                  <a href="#harga" onClick={() => setMenuOpen(false)} className={`text-sm py-2 ${activeSection === 'harga' ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}>{dict.pricing}</a>
                  <a href="#faq" onClick={() => setMenuOpen(false)} className={`text-sm py-2 ${activeSection === 'faq' ? 'text-accent font-medium' : 'text-muted hover:text-ink'}`}>{dict.faq}</a>
                  <Link
                      href={pathname ? pathname.replace(`/${lang}`, `/${lang === 'id' ? 'en' : 'id'}`) : `/${lang === 'id' ? 'en' : 'id'}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 text-sm text-muted hover:text-ink py-2"
                  >
                      <Globe className="w-4 h-4" />
                      Switch to {lang === 'id' ? 'English' : 'Indonesia'}
                  </Link>
                  <button
                      onClick={() => { showToast('🚀 Extension sedang dalam review.'); setMenuOpen(false); }}
                      className="btn-primary px-5 py-2.5 bg-ink text-cream text-sm font-medium rounded-md w-full">
                      {dict.install}
                  </button>
              </div>
          </div>
        )}
      </nav>
    </>
  );
}
