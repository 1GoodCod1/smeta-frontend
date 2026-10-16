import { Check } from 'lucide-react';

type Props = {
  cancelLabel: string;
  saveLabel: string;
  onCancel: () => void;
  onSave: () => void;
};

/** Cancel + save row for the custom estimate item editor (all categories). */
export function CustomEstimateEditorActions({ cancelLabel, saveLabel, onCancel, onSave }: Props) {
  return (
    <div className="estimate-custom-editor-actions custom-editor-actions">
      <button type="button" className="estimate-custom-btn ghost" onClick={onCancel}>
        {cancelLabel}
      </button>
      <button type="button" className="estimate-custom-btn primary" onClick={onSave}>
        <Check size={16} aria-hidden="true" />
        {saveLabel}
      </button>
    </div>
  );
}
