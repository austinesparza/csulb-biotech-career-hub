'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import cells from '../../public/brand/hero-cells.webp';
import neurons from '../../public/brand/discipline-neuroscience.webp';
import epithelium from '../../public/brand/hero-epithelial-cells.webp';

const plates = [
  { image: cells, label: 'Fibroblast cytoskeleton', field: 'single_cell' },
  { image: neurons, label: 'Fluorescent neurons', field: 'neuro' },
  { image: epithelium, label: 'Epithelial cells', field: 'cancer' },
];

export function SciencePlate() {
  const [index, setIndex] = useState(0);
  const plate = plates[index];
  const step = (offset: number) => setIndex(i => (i + plates.length + offset) % plates.length);
  return (
    <figure className="plate">
      <Image src={plate.image} fill alt="" loading="eager" fetchPriority="high" sizes="(max-width: 740px) 100vw, 60vw" />
      <figcaption>
        <span aria-live="polite" aria-atomic="true">
          <Link href={'/explore/' + plate.field}><small>FIG. 0{index + 1}</small> {plate.label} <span aria-hidden="true">→</span></Link>
        </span>
        <button type="button" aria-label="Previous scientific image" onClick={() => step(-1)}>←</button>
        <button type="button" aria-label="Next scientific image" onClick={() => step(1)}>→</button>
      </figcaption>
    </figure>
  );
}
