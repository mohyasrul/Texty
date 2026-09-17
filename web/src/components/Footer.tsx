import Link from 'next/link';
import Image from 'next/image';
import { Mail } from 'lucide-react';

export default function Footer({ dict, lang }: { dict: any; lang: string }) {
  const basePath = `/${lang}`;
  return (
    <footer className="py-16 border-t border-sand bg-cream">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-3">
              <Image src="/icon-32.png" alt="Texty" width={28} height={28} className="w-7 h-7 rounded-md" unoptimized />
              <span className="font-display font-semibold tracking-tight text-ink">Texty</span>
            </div>
            <p className="text-sm text-muted leading-relaxed">{dict.slogan}</p>
            <a
              href="mailto:support@algorhytme.site"
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              {dict.contact}
            </a>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-display font-semibold text-sm text-ink mb-3">{dict.product}</h4>
            <ul className="space-y-2">
              <li><a href="#fitur" className="text-sm text-muted hover:text-accent transition-colors">{dict.features}</a></li>
              <li><a href="#harga" className="text-sm text-muted hover:text-accent transition-colors">{dict.pricing}</a></li>
              <li><Link href={`${basePath}/compare`} className="text-sm text-muted hover:text-accent transition-colors">{dict.compare}</Link></li>
              <li><a href="#faq" className="text-sm text-muted hover:text-accent transition-colors">{dict.faq}</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-display font-semibold text-sm text-ink mb-3">{dict.company}</h4>
            <ul className="space-y-2">
              <li><Link href={`${basePath}/support`} className="text-sm text-muted hover:text-accent transition-colors">{dict.support}</Link></li>
              <li><Link href={`${basePath}/guide`} className="text-sm text-muted hover:text-accent transition-colors">{dict.guide}</Link></li>
              <li><Link href={`${basePath}/privacy-policy`} className="text-sm text-muted hover:text-accent transition-colors">{dict.privacy}</Link></li>
              <li><Link href={`${basePath}/terms`} className="text-sm text-muted hover:text-accent transition-colors">{dict.terms}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <a href="https://www.producthunt.com/products/texty-type-less-expand-instantly?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-texty-type-less-expand-instantly" target="_blank" rel="noopener noreferrer">
            <img alt="Texty: Type Less, Expand Instantly - Stop Retyping. Start Expanding. | Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1156965&amp;theme=light&amp;t=1779870161506" className="h-[54px] w-auto opacity-80 hover:opacity-100 transition-opacity" />
          </a>
        </div>

        <div className="mt-12 pt-6 border-t border-sand flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted/60">{dict.copyright}</p>
          <p className="text-xs text-muted/60">{dict.madeWith}</p>
        </div>
      </div>
    </footer>
  );
}
