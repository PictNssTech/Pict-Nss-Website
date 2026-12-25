import React from 'react';
import Icon from '../../../components/Icon';
import Photo from '../../../components/Photo';

const RecordCard = ({ item, onEdit, onDelete }) => {
  const image = item.thumbnail || item.coverImage || item.src;
  const [noteIcon, note] = [
    ['user', item.role || item.author],
    ['pin', item.location],
    ['school', item.schoolName]
  ].find(([, text]) => text) || [];
  const group = item.group || item.category || item.weekLabel;

  return (
    <article
      className="group bg-card rounded-xl border border-line overflow-hidden flex flex-col transition duration-300
        hover:-translate-y-1 hover:border-edge hover:shadow-raised"
    >
      <div className="relative h-40 bg-tile overflow-hidden">
        <Photo
          src={image}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {group && (
          <span className="absolute top-3 left-3 max-w-[85%] truncate px-3 py-1 rounded-full bg-white text-secondary text-xs font-semibold shadow-md">
            {group}
          </span>
        )}
      </div>
      <div className="p-4 flex-1">
        <p className="text-xs text-muted flex flex-wrap items-center gap-x-2 gap-y-1">
          <Icon name="calendar" className="w-4 h-4 text-heading" />
          <span>{item.date || item.dates || item.publishDate || item.year}</span>
          {!item.isPublished && <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">Hidden</span>}
        </p>
        <h3 className="mt-2 font-semibold text-ink line-clamp-2">{item.title}</h3>
        {note && (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
            <Icon name={noteIcon} className="w-4 h-4 text-heading" />
            <span className="truncate" title={note}>{note}</span>
          </p>
        )}
        {item.shortDescription && <p className="mt-1 text-sm text-muted line-clamp-2">{item.shortDescription}</p>}
      </div>
      <div className="px-4 py-3 border-t border-line flex items-center justify-between gap-2">
        <span className="text-xs text-muted truncate" title={item.id}>ID: {item.id}</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-muted/40 text-xs font-semibold transition
              hover:bg-action hover:border-action hover:text-white active:scale-95"
          >
            <Icon name="edit" className="w-3.5 h-3.5" /> Update
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${item.title}`}
            title="Delete"
            className="px-2.5 py-1.5 rounded-lg text-danger transition hover:bg-danger/10 active:scale-95"
          >
            <Icon name="trash" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default RecordCard;
