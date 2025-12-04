import React from 'react';

export interface PrivacySection {
  title: string;
  body: string;
}

export interface PrivacyDocumentProps {
  sections: PrivacySection[];
}

const PrivacyDocument: React.FC<PrivacyDocumentProps> = ({ sections }) => {
  if (!sections.length) {
    return (
      <p className="text-xs text-zinc-400">
        Privacy content has not been loaded yet.
      </p>
    );
  }

  return (
    <article className="space-y-3 text-xs text-zinc-100">
      {sections.map((s) => (
        <section key={s.title} className="space-y-1">
          <h2 className="text-sm font-semibold">{s.title}</h2>
          <p className="text-zinc-300 whitespace-pre-wrap">{s.body}</p>
        </section>
      ))}
    </article>
  );
};

export default PrivacyDocument;
