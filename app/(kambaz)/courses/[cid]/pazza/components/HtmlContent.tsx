"use client";

import DOMPurify from "isomorphic-dompurify";

export default function HtmlContent({ html, className = "" }: { html: string; className?: string }) {
  return (
    <div
      className={`break-words [&_ul]:ml-6 [&_ul]:list-disc [&_ol]:ml-6 [&_ol]:list-decimal [&_h2]:text-xl [&_h2]:font-bold [&_a]:text-blue-600 [&_a]:underline ${className}`}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
    />
  );
}
