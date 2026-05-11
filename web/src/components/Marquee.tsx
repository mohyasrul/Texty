import { Mail, MessageCircle, Headphones, FileText, MessageSquare, ShoppingBag } from 'lucide-react';

export default function Marquee({ dict }: { dict: any }) {
  const items = [
    { name: "GMAIL", icon: <Mail className="w-4 h-4" /> },
    { name: "ZENDESK", icon: <Headphones className="w-4 h-4" /> },
    { name: "WHATSAPP WEB", icon: <MessageCircle className="w-4 h-4" /> },
    { name: "NOTION", icon: <FileText className="w-4 h-4" /> },
    { name: "INTERCOM", icon: <MessageSquare className="w-4 h-4" /> },
    { name: "SHOPIFY", icon: <ShoppingBag className="w-4 h-4" /> },
  ];

  return (
    <div className="border-y border-sand py-5 overflow-hidden bg-white">
        <div className="max-w-6xl mx-auto px-6 mb-4 text-center">
             <p className="text-xs font-mono text-muted tracking-wider uppercase">{dict.title}</p>
        </div>
        <div className="marquee-track flex items-center gap-12 whitespace-nowrap opacity-60 hover:opacity-100 transition-opacity duration-500">
            {[...items, ...items, ...items, ...items].map((item, i) => (
                <div key={i} className="flex items-center gap-2.5 text-stone-400 grayscale hover:grayscale-0 hover:text-ink transition-all duration-300">
                    {item.icon}
                    <span className="text-sm font-display font-semibold tracking-wide">{item.name}</span>
                </div>
            ))}
        </div>
    </div>
  );
}
