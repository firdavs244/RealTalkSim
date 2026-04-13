interface TranslationPopupProps {
  translation: string;
}

export function TranslationPopup({ translation }: TranslationPopupProps): React.ReactElement {
  return (
    <div className="bg-sky-50 border border-sky-200 rounded-lg p-3 mt-2">
      <p className="text-xs font-medium text-sky-700 mb-1">🇺🇿 O&apos;zbek tilida:</p>
      <p className="text-sm text-sky-900 italic">{translation}</p>
      <p className="text-xs text-gray-400 mt-1">Using translation may slightly reduce your score</p>
    </div>
  );
}
