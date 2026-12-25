import React, { useState } from 'react';
import Icon, { IconTile } from '../../../components/Icon';
import { MODULE_FORMS, newFormData } from '../moduleForms';
import ContentForm from './ContentForm';

const RecordForm = ({ module, item, onSave, onCancel }) => {
  const [formData, setFormData] = useState(() => item?.form || newFormData(module.key));
  const [saving, setSaving] = useState(false);
  const mode = item ? 'edit' : 'create';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(formData, setFormData);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="animate-rise bg-card rounded-xl p-5 sm:p-8 border border-line max-w-3xl mx-auto space-y-6">
      <div className="border-b border-line pb-4 flex items-center gap-4">
        <IconTile name={item ? 'edit' : 'plus'} />
        <div className="min-w-0">
          <h3 className="font-heading text-xl text-heading">{item ? `Update: ${item.title}` : `Add to ${module.name}`}</h3>
          {item && <p className="text-xs text-muted mt-1 break-all">ID: {item.id}</p>}
        </div>
      </div>
      <ContentForm
        fields={MODULE_FORMS[module.key].filter(({ only }) => !only || only === mode)}
        formData={formData}
        setFormData={setFormData}
      />
      <div className="flex justify-end gap-3 pt-5 border-t border-line">
        <button type="button" onClick={onCancel} className="btn text-muted hover:bg-tile">Cancel</button>
        <button type="submit" disabled={saving} className="btn-primary">
          <Icon name="check" className="w-4 h-4" />
          {saving ? 'Saving...' : item ? 'Save Changes' : 'Publish Record'}
        </button>
      </div>
    </form>
  );
};

export default RecordForm;
