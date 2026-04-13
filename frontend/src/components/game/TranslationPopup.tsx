interface TranslationPopupProps {
  translation: string;
}

export function TranslationPopup({ translation }: TranslationPopupProps): React.ReactElement {
  return (
    <div className="bg-sky-900/30 border border-sky-500/30 rounded-lg p-3 mt-2">
      <p className="text-xs font-medium text-sky-300 mb-1">🇺🇿 O&apos;zbek tilida:</p>
      <p className="text-sm text-sky-100 italic">{translation}</p>
      <p className="text-xs text-gray-500 mt-1">Using translation may slightly reduce your score</p>
    </div>
  );
}
