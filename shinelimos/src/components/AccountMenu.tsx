import { useState } from "react";
import { Link } from "react-router-dom";
import { MoreVertical } from "lucide-react";

export default function AccountMenu() {
  const [open, setOpen] = useState(false);
  const items: [string, string][] = [
    ["Account", "/accounts"],
    ["Sign In", "/accounts"],
    ["Register", "/accounts"],
    ["My Trips", "/accounts?section=rides"],
    ["Book Ride", "/app"],
    ["Favorites", "/accounts?section=favorites"],
    ["Payments", "/accounts?section=payments"],
    ["Support", "/accounts?section=support"],
    ["Install App", "/accounts?section=install"],
  ];
  return (
    <div className="relative">
      <button type="button" aria-label="More options" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className="glass flex h-10 w-10 items-center justify-center rounded-full text-gold transition hover:text-white">
        <MoreVertical size={20} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="border border-white/15 bg-black/95 backdrop-blur absolute right-0 z-[90] mt-3 w-56 rounded-2xl p-2 shadow-2xl">
          {items.map(([label, href]) => (
            <Link key={label} role="menuitem" to={href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm text-white/85 transition hover:bg-white/10 hover:text-white">
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
