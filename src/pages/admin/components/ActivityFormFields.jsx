import React, { useState } from 'react';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 10;

const labelClass = 'block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5';
const inputClass =
  'w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none';

const Field = ({ id, label, required, hint, children }) => (
  <div>
    <label htmlFor={id} className={labelClass}>
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
  </div>
);

const ImagePreview = ({ image, alt, onRemove }) => (
  <div className="relative w-28 h-20">
    <img src={image.url} alt={alt} className="w-full h-full rounded-lg object-cover border border-gray-200 bg-gray-100" />
    {image.file && (
      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold">New</span>
    )}
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${alt}`}
      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white text-sm font-bold leading-none shadow hover:bg-red-700"
    >
      ×
    </button>
  </div>
);

const ActivityFormFields = ({ formData, setFormData }) => {
  const [imageError, setImageError] = useState('');
  const set = (changes) => setFormData((prev) => ({ ...prev, ...changes }));
  const gallery = formData.galleryAssets || [];

  const readFiles = (e) => {
    const files = Array.from(e.target.files);
    e.target.value = ''; // allows choosing the same file again
    const valid = files.filter((f) => ACCEPTED_TYPES.includes(f.type) && f.size <= MAX_MB * 1024 * 1024);
    const skipped = files.filter((f) => !valid.includes(f)).map((f) => f.name);
    setImageError(
      skipped.length ? `Not added: ${skipped.join(', ')}. Use JPG, PNG or WebP images up to ${MAX_MB} MB.` : ''
    );
    return valid.map((file) => ({ file, url: URL.createObjectURL(file) }));
  };

  const text = (key, props = {}) => (
    <input
      id={`activity-${key}`}
      type="text"
      value={formData[key] || ''}
      onChange={(e) => set({ [key]: e.target.value })}
      className={inputClass}
      {...props}
    />
  );

  const area = (key, rows, props = {}) => (
    <textarea
      id={`activity-${key}`}
      rows={rows}
      value={formData[key] || ''}
      onChange={(e) => set({ [key]: e.target.value })}
      className={inputClass}
      {...props}
    />
  );

  return (
    <>
      <Field id="activity-title" label="Title" required>
        {text('title', { required: true, minLength: 3, maxLength: 200, placeholder: 'e.g. Blood Donation Drive 2027' })}
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field id="activity-eventDate" label="Date" required>
          <input
            id="activity-eventDate"
            type="date"
            required
            min="2000-01-01"
            max="2100-12-31"
            value={formData.eventDate || ''}
            onChange={(e) => {
              const eventDate = e.target.value;
              set({ eventDate, ...(eventDate && { year: Number(eventDate.slice(0, 4)) }) });
            }}
            className={inputClass}
          />
        </Field>
        <Field id="activity-year" label="Year" required hint="The year page it appears on">
          <input
            id="activity-year"
            type="number"
            required
            min="2000"
            max="2100"
            value={formData.year || ''}
            onChange={(e) => set({ year: Number(e.target.value) })}
            className={inputClass}
          />
        </Field>
        <Field id="activity-dateText" label="Date wording" hint="Optional, for several days or times">
          {text('dateText', { maxLength: 100, placeholder: 'e.g. January 08-10, 2027' })}
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field id="activity-location" label="Location">
          {text('location', { maxLength: 300, placeholder: 'e.g. PICT Campus, Pune' })}
        </Field>
        <Field id="activity-volunteers" label="Volunteer Count">
          <input
            id="activity-volunteers"
            type="number"
            min="0"
            step="1"
            placeholder="e.g. 40"
            value={formData.volunteers ?? ''}
            onChange={(e) => set({ volunteers: e.target.value === '' ? null : Number(e.target.value) })}
            className={inputClass}
          />
        </Field>
      </div>

      <Field id="activity-shortDescription" label="Short Description">
        {area('shortDescription', 2, { maxLength: 500, placeholder: 'A concise summary displayed on cards...' })}
      </Field>
      <Field id="activity-description" label="Full Description">
        {area('description', 5, { maxLength: 20000, placeholder: 'What happened, who took part...' })}
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field id="activity-objective" label="Objective">
          {area('objective', 3, { maxLength: 5000 })}
        </Field>
        <Field id="activity-outcome" label="Outcome">
          {area('outcome', 3, { maxLength: 5000 })}
        </Field>
      </div>

      {imageError && (
        <p role="alert" className="text-xs font-semibold text-red-600">{imageError}</p>
      )}

      <Field id="activity-cover" label="Cover Image" hint="Without one, the first gallery image is used">
        {formData.thumbnailAsset && (
          <div className="mb-3">
            <ImagePreview
              image={formData.thumbnailAsset}
              alt="cover image"
              onRemove={() => set({ thumbnailAsset: null })}
            />
          </div>
        )}
        <input
          id="activity-cover"
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          onChange={(e) => {
            const [image] = readFiles(e);
            if (image) set({ thumbnailAsset: image });
          }}
          className="block w-full text-xs text-gray-600"
        />
      </Field>

      <Field id="activity-gallery" label={`Gallery Images (${gallery.length})`} hint="You can choose several at once">
        {gallery.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-4">
            {gallery.map((image, index) => (
              <ImagePreview
                key={`${image.url}-${index}`}
                image={image}
                alt={`gallery image ${index + 1}`}
                onRemove={() => set({ galleryAssets: gallery.filter((_, i) => i !== index) })}
              />
            ))}
          </div>
        )}
        <input
          id="activity-gallery"
          type="file"
          multiple
          accept={ACCEPTED_TYPES.join(',')}
          onChange={(e) => {
            const added = readFiles(e);
            if (added.length) set({ galleryAssets: [...gallery, ...added] });
          }}
          className="block w-full text-xs text-gray-600"
        />
      </Field>
    </>
  );
};

export default ActivityFormFields;
