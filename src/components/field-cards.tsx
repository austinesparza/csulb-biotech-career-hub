import Link from 'next/link';
import Image from 'next/image';
import type { Field } from '@/lib/fields';

export function FieldCards({ fields }: { fields: Field[] }) {
  return (
    <ul className="field-grid">
      {fields.map(field => (
        <li key={field.id}>
          <Link href={'/explore/' + field.id} className="field-tile">
            <span className="tile-art">
              <Image fill src={'/brand/' + field.image + '.webp'} alt={field.subject}
                sizes="(max-width: 580px) 95vw, (max-width: 960px) 46vw, 370px" />
            </span>
            <h3>{field.title} <span aria-hidden="true">→</span></h3>
            <p>{field.question}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
