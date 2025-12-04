import React from 'react';

export interface ContactOptionCardProps {
  label: string;
  description: string;
  href: string;
}

const ContactOptionCard: React.FC<ContactOptionCardProps> = ({
  label,
  description,
  href,
}) => {
  return (
    <a
      href={href}
      className="block rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-xs text-zinc-100 hover:border-emerald-500"
    >
      <p className="text-sm font-semibold">{label}</p>
      <p className="text-zinc-300">{description}</p>
    </a>
  );
};

export default ContactOptionCard;
