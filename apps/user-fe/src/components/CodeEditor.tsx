import { useEffect, useRef } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
}

export default function CodeEditor({ value, onChange, language }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-900">
      <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
        <span className="text-xs text-gray-400 font-mono">
          {language.charAt(0).toUpperCase() + language.slice(1)} Editor
        </span>
      </div>
      <div className="flex-1 overflow-auto">
        <div className="relative h-full">
          <div className="absolute inset-0 flex">
            <div className="bg-gray-800 px-4 py-4 text-right select-none">
              {value.split('\n').map((_, idx) => (
                <div key={idx} className="text-gray-500 font-mono text-sm leading-6">
                  {idx + 1}
                </div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-gray-900 text-gray-100 font-mono text-sm leading-6 p-4 resize-none focus:outline-none"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              style={{
                tabSize: 2,
                minHeight: '100%',
              }}
            />
          </div>
        </div>
      </div>
      <div className="bg-gray-800 px-4 py-2 border-t border-gray-700 text-xs text-gray-400">
        <div className="flex items-center justify-between">
          <span>Press Tab for indentation</span>
          <span>Ctrl+Enter to run | Ctrl+Shift+Enter to submit</span>
        </div>
      </div>
    </div>
  );
}
