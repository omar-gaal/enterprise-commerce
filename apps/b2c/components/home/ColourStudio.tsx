"use client";

import { useState } from "react";
import styles from "./ColourStudio.module.css";

export type Shade = { id: string; name: string; colour: string; tip: string };

type ColourStudioProps = {
  heading: string;
  label: string;
  note: string;
  shades: Shade[];
};

export function ColourStudio({ heading, label, note, shades }: ColourStudioProps) {
  const [selectedId, select] = useState<string>();
  const selected = shades.find(shade => shade.id === selectedId) ?? shades[0];
  if (!selected) return null;
  return (
    <section id="colours" className={styles.studio} aria-labelledby="colour-title">
      <div className={styles.scene} style={{ backgroundColor: selected.colour }}>
        <svg viewBox="0 0 560 390" aria-hidden="true">
          <defs>
            <linearGradient id="oak">
              <stop stopColor="#c28854" /><stop offset="1" stopColor="#855034" />
            </linearGradient>
            <linearGradient id="glaze">
              <stop stopColor="#f9eddb" /><stop offset="1" stopColor="#bfa88f" />
            </linearGradient>
          </defs>
          <path fill="#fff5ce" opacity=".22" d="M0 50 190 0h45L0 232zm0 204L255 0h104L0 360z" />
          <path fill="#fff8eb" d="M0 307h560v83H0z" />
          <path fill="#d4b59a" d="M0 321h560v69H0z" />
          <ellipse cx="273" cy="355" rx="228" ry="13" fill="#573e2a" opacity=".16" />
          <g transform="translate(200 35)">
            <path fill="#382922" opacity=".2" d="M6 6h148v169H6z" />
            <path fill="#fff7e6" stroke="#674933" strokeWidth="5" d="M0 0h148v169H0z" />
            <circle cx="92" cy="52" r="26" fill="#dd975d" />
            <path d="M18 146V98Q44 48 90 104L130 146" fill="#b6553d" />
            <path d="M31 146Q85 85 130 82V146" fill="#364f46" />
          </g>
          <path stroke="#513624" strokeWidth="9" d="M107 314v40m343-40v40" />
          <rect x="84" y="235" width="390" height="90" rx="4" fill="url(#oak)" />
          <path stroke="#603d29" strokeWidth="2" d="M214 235v90m130-90v90" />
          {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M${225+i*6} 242v76`} stroke="#69432b" opacity=".55" strokeWidth="3" />)}
          <path fill="#5c3927" d="M181 277h20v5h-20zm176 0h20v5h-20z" />
          <path stroke="#3b5136" strokeWidth="3" fill="none" d="M140 195q2-52-45-83m45 74q-5-62 30-97m-34 83-42-14" />
          <path fill="#405e42" d="M116 132q-44 3-52-36 36 2 52 36m26 5q-26-16-16-56 24 20 16 56m4-15q9-42 44-50-1 35-44 50m-6 39q19-39 49-30-10 29-49 30m-20 4q-37 14-50-13 30-9 50 13" />
          <path fill="url(#glaze)" d="M128 176h25v14q33 28 3 45h-31q-29-17 3-45z" />
          <path fill="#f3d9ae" d="M380 226h75v9h-75z" />
          <path fill="#81402d" d="M374 216h72v10h-72z" />
          <path fill="#613e30" d="M408 163h7v53h-7z" />
          <path fill="#fff1cd" d="M362 171a50 50 0 0 1 100 0z" />
        </svg>
      </div>
      <div className={styles.controls}>
        <span>{label}</span>
        <h2 id="colour-title">{heading}</h2>
        <div className={styles.swatches} role="group" aria-label="Preview a wall colour">
          {shades.map(shade => (
            <button type="button" key={shade.id} aria-label={shade.name} title={shade.name}
              style={{ backgroundColor: shade.colour }} aria-pressed={selected === shade}
              onClick={() => select(shade.id)} />
          ))}
        </div>
        <div aria-live="polite">
          <strong>{selected.name}</strong>
          <p>{selected.tip}</p>
        </div>
        <small>{note}</small>
      </div>
    </section>
  );
}
