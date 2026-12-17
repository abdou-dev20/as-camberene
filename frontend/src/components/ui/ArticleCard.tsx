import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Pin } from 'lucide-react';
import { IMAGE_PLACEHOLDER, handleImageError } from '../../lib/imagePlaceholder';
import { formatShortDate } from '../../lib/dates';

interface ArticleCardProps {
  to: string;
  image: string;
  imagePosition?: string;
  kicker: string;
  title: string;
  date?: string;
  note?: string;
  wide?: boolean;
  pinned?: boolean;
  hasPdf?: boolean;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ to, image, imagePosition, kicker, title, date, note, wide, pinned, hasPdf }) => (
  <Link to={to} className={`card-portrait group ${wide ? 'card-portrait--wide' : ''}`}>
    <div className="card-portrait__media relative">
      <img src={image || IMAGE_PLACEHOLDER} alt="" loading="lazy" onError={handleImageError} style={imagePosition ? { objectPosition: imagePosition } : undefined} />
      {(pinned || hasPdf) && (
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {pinned && (
            <span className="flex items-center gap-1 rounded-full bg-club-yellow px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-black shadow">
              <Pin size={11} /> À la une
            </span>
          )}
          {hasPdf && (
            <span className="flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow">
              <FileText size={11} /> PDF
            </span>
          )}
        </div>
      )}
    </div>
    <div className="card-portrait__body">
      <span className="card-portrait__kicker">{kicker}</span>
      <h3 className="card-portrait__title">{title}</h3>
      <div className="card-portrait__meta">
        {date && <span>{formatShortDate(date)}</span>}
        {note && <span className="font-bold italic uppercase text-club-yellow">{note}</span>}
      </div>
    </div>
  </Link>
);

export default ArticleCard;
