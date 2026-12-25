import React, { useState } from 'react';
import { PAGE_TYPES } from '../moduleForms';
import { photoUrl } from '../../../utils/photoUrl';

// Same limits as the backend
const FILE_KINDS = {
  image: { types: ['image/jpeg', 'image/png', 'image/webp'], maxMb: 10, label: 'JPG, PNG or WebP images up to 10 MB' },
  video: { types: ['video/mp4'], maxMb: 40, label: 'MP4 videos up to 40 MB' },
  pdf: { types: ['application/pdf'], maxMb: 10, label: 'PDF files up to 10 MB' }
};

const labelClass = 'block text-xs font-bold text-ink uppercase tracking-wider mb-1.5';
const inputClass =
  'w-full px-4 py-3 rounded-xl border border-muted/40 text-sm bg-card focus:ring-2 focus:ring-heading/20 focus:border-heading outline-none';
const smallButtonClass = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-40';
const widthClass = { half: 'sm:col-span-3', third: 'sm:col-span-2' };

const without = (list, index) => list.filter((_, i) => i !== index);
const replaceAt = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const swap = (list, a, b) => list.map((item, i) => (i === a ? list[b] : i === b ? list[a] : item));

const FilePreview = ({ item, label, onRemove }) => {
  const name = item.file?.name || item.url;
  const box = 'w-full h-full rounded-lg object-cover border border-line bg-tile';
  return (
    <div className="relative w-28 h-20">
      {/\.mp4$/i.test(name) ? (
        <video src={item.url} aria-label={label} className={box} muted />
      ) : /\.pdf$/i.test(name) ? (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className={`${box} flex items-center justify-center text-xs font-bold text-heading underline`}>
          Open PDF
        </a>
      ) : (
        <img src={photoUrl(item.url)} alt={label} loading="lazy" className={box} />
      )}
      {item.file && (
        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold">New</span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white text-sm font-bold leading-none shadow hover:bg-red-700"
      >
        ×
      </button>
    </div>
  );
};

// Chosen files are kept as { file, url } until the form is saved
const FileInput = ({ id, field, value, onChange }) => {
  const [error, setError] = useState('');
  const several = field.type === 'files';
  const kinds = (field.accept || ['image']).map((kind) => FILE_KINDS[kind]);
  const items = several ? value || [] : value ? [value] : [];

  const addFiles = (e) => {
    const files = Array.from(e.target.files);
    e.target.value = ''; // allows choosing the same file again
    const valid = files.filter((f) => kinds.some((k) => k.types.includes(f.type) && f.size <= k.maxMb * 1024 * 1024));
    const skipped = files.filter((f) => !valid.includes(f)).map((f) => f.name);
    setError(skipped.length ? `Not added: ${skipped.join(', ')}. Use ${kinds.map((k) => k.label).join(' or ')}.` : '');
    const added = valid.map((file) => ({ file, url: URL.createObjectURL(file) }));
    if (added.length) onChange(several ? [...items, ...added] : added[0]);
  };

  return (
    <>
      {items.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-4">
          {items.map((item, index) => (
            <FilePreview
              key={`${item.url}-${index}`}
              item={item}
              label={several ? `${field.label} ${index + 1}` : field.label}
              onRemove={() => onChange(several ? without(items, index) : null)}
            />
          ))}
        </div>
      )}
      <input
        id={id}
        type="file"
        multiple={several}
        required={field.required && !items.length}
        accept={kinds.flatMap((k) => k.types).join(',')}
        onChange={addFiles}
        className="block w-full text-xs text-muted"
      />
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-danger">{error}</p>}
    </>
  );
};

const RowControls = ({ index, items, onChange, name }) => (
  <div className="flex gap-1">
    <button
      type="button"
      disabled={index === 0}
      onClick={() => onChange(swap(items, index, index - 1))}
      aria-label={`Move ${name} up`}
      className={`${smallButtonClass} bg-card border border-line text-muted`}
    >
      ↑
    </button>
    <button
      type="button"
      disabled={index === items.length - 1}
      onClick={() => onChange(swap(items, index, index + 1))}
      aria-label={`Move ${name} down`}
      className={`${smallButtonClass} bg-card border border-line text-muted`}
    >
      ↓
    </button>
    <button
      type="button"
      onClick={() => onChange(without(items, index))}
      aria-label={`Remove ${name}`}
      className={`${smallButtonClass} bg-danger/10 text-danger hover:bg-red-600 hover:text-white`}
    >
      Remove
    </button>
  </div>
);

const Rows = ({ id, field, value, onChange }) => {
  const items = value || [];
  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const name = `${field.label} ${index + 1}`;
        return (
          <div key={index} role="group" aria-label={name} className="p-4 rounded-2xl bg-band border border-line">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-muted">{name}</span>
              <RowControls index={index} items={items} onChange={onChange} name={name} />
            </div>
            <Fields
              idPrefix={`${id}-${index}`}
              fields={field.fields}
              data={item}
              onChange={(changed) => onChange(replaceAt(items, index, changed))}
            />
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onChange([...items, field.newRow?.(items.length) || {}])}
        className={`${smallButtonClass} bg-action/10 text-heading hover:bg-action/20`}
      >
        + {field.addLabel}
      </button>
    </div>
  );
};

const Pages = ({ id, value, onChange }) => {
  const pages = value || [];
  const [newType, setNewType] = useState('title');

  return (
    <div className="space-y-3">
      {pages.map((page, index) => {
        const name = `Page ${index + 1}`;
        return (
          <div key={index} role="group" aria-label={name} className="p-4 rounded-2xl border-2 border-line">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-heading">
                {name}: {PAGE_TYPES[page.type].label}
              </span>
              <RowControls index={index} items={pages} onChange={onChange} name={name} />
            </div>
            <Fields
              idPrefix={`${id}-${index}`}
              fields={PAGE_TYPES[page.type].fields}
              data={page}
              onChange={(changed) => onChange(replaceAt(pages, index, changed))}
            />
          </div>
        );
      })}
      <div className="flex items-center gap-2">
        <select
          id={id}
          value={newType}
          onChange={(e) => setNewType(e.target.value)}
          className={`${inputClass} sm:w-48`}
        >
          {Object.entries(PAGE_TYPES).map(([type, { label }]) => (
            <option key={type} value={type}>{label}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onChange([...pages, { type: newType }])}
          className={`${smallButtonClass} bg-action/10 text-heading hover:bg-action/20 whitespace-nowrap`}
        >
          + Add page
        </button>
      </div>
    </div>
  );
};

const FieldInput = ({ id, field, value, onChange }) => {
  const common = { id, required: field.required, placeholder: field.placeholder, className: inputClass };
  const onText = (e) => onChange(e.target.value);

  switch (field.type) {
    case 'area':
      return <textarea {...common} rows={field.rows} maxLength={field.max} value={value || ''} onChange={onText} />;
    case 'lines':
      return (
        <textarea
          {...common}
          rows={5}
          value={(value || []).join('\n')}
          onChange={(e) => onChange(e.target.value ? e.target.value.split('\n') : [])}
        />
      );
    case 'number':
      return (
        <input
          {...common}
          type="number"
          min={field.min ?? 0}
          step="1"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        />
      );
    case 'year':
      return (
        <input
          {...common}
          type="number"
          min="2000"
          max="2100"
          value={value || ''}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      );
    case 'date':
      return (
        <input
          {...common}
          type="date"
          min="2000-01-01"
          max="2100-12-31"
          value={value || ''}
          onChange={(e) => onChange(e.target.value || null)}
        />
      );
    case 'select':
      return (
        <select {...common} value={value || ''} onChange={onText}>
          {field.options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      );
    case 'file':
    case 'files':
      return <FileInput id={id} field={field} value={value} onChange={onChange} />;
    case 'rows':
      return <Rows id={id} field={field} value={value} onChange={onChange} />;
    case 'pages':
      return <Pages id={id} value={value} onChange={onChange} />;
    case 'group':
      return <Fields idPrefix={id} fields={field.fields} data={value || {}} onChange={onChange} />;
    default:
      return (
        <input {...common} type={field.type} minLength={field.minLength} maxLength={field.max} value={value || ''} onChange={onText} />
      );
  }
};

const Fields = ({ idPrefix, fields, data, onChange }) => {
  const set = (field, value) => {
    const changed = { ...data, [field.key]: value };
    // The year usually follows the date, but can still be changed afterwards
    if (field.key === 'eventDate' && value && fields.some(({ key }) => key === 'year')) changed.year = Number(value.slice(0, 4));
    onChange(changed);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.key}`;
        if (field.type === 'checkbox') {
          return (
            <label key={field.key} htmlFor={id} className="sm:col-span-6 flex items-center gap-2 text-sm font-semibold text-ink">
              <input
                id={id}
                type="checkbox"
                checked={Boolean(data[field.key])}
                onChange={(e) => set(field, e.target.checked)}
                className="w-4 h-4 rounded text-heading"
              />
              {field.label}
            </label>
          );
        }
        const isList = ['rows', 'group'].includes(field.type);
        const Label = isList ? 'p' : 'label';
        return (
          <div key={field.key} className={widthClass[field.width] || 'sm:col-span-6'}>
            <Label {...(!isList && { htmlFor: id })} className={labelClass}>
              {field.label} {field.required && <span className="text-danger">*</span>}
            </Label>
            <FieldInput id={id} field={field} value={data[field.key]} onChange={(value) => set(field, value)} />
            {(field.hint || field.type === 'lines') && (
              <p className="mt-1 text-xs text-muted">{field.hint || 'One per line'}</p>
            )}
          </div>
        );
      })}
    </div>
  );
};

const ContentForm = ({ fields, formData, setFormData }) => (
  <Fields idPrefix="content" fields={fields} data={formData} onChange={setFormData} />
);

export default ContentForm;
