import React, { useState, useCallback } from 'react';
import { InputMode, InputFile } from '../types';
import { TextIcon } from './icons/TextIcon';
import { FileIcon } from './icons/FileIcon';
import { UploadIcon } from './icons/UploadIcon';

interface InputPanelProps {
  onSolve: (text: string, file: InputFile | null) => void;
  isLoading: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({ onSolve, isLoading }) => {
  const [mode, setMode] = useState<InputMode>(InputMode.Text);
  const [text, setText] = useState<string>('');
  const [file, setFile] = useState<InputFile | null>(null);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          const base64 = dataUrl.split(',')[1];
          setFile({
            name: selectedFile.name,
            type: selectedFile.type,
            base64: base64,
            previewUrl: dataUrl,
          });
        }
      };
      reader.readAsDataURL(selectedFile);
    }
  }, []);
  
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    onSolve(text, file);
  }, [onSolve, text, file]);

  const renderInputArea = () => {
    if (mode === InputMode.Text) {
      return (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Digite ou cole seu problema de física aqui..."
          className="w-full h-40 p-4 bg-gray-800 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 resize-y"
          disabled={isLoading}
        />
      );
    }

    if (mode === InputMode.File) {
      return (
        <div className="w-full">
          <label htmlFor="file-upload" className="relative cursor-pointer w-full h-40 flex flex-col justify-center items-center bg-gray-800 border-2 border-dashed border-gray-700 rounded-lg hover:border-cyan-500 transition duration-200 p-2">
            {!file ? (
                <div className="flex flex-col items-center justify-center text-gray-400">
                    <UploadIcon className="w-10 h-10 mb-3" />
                    <p className="mb-2 text-sm"><span className="font-semibold">Clique para enviar</span></p>
                    <p className="text-xs">Imagem (PNG, JPG) ou Documento (PDF)</p>
                </div>
            ) : file.type.startsWith('image/') ? (
                <img src={file.previewUrl} alt={file.name} title={file.name} className="max-h-full max-w-full object-contain rounded-md" />
            ) : (
                <div className="flex flex-col items-center justify-center text-gray-400">
                     <FileIcon className="w-10 h-10 mb-3 text-cyan-400" />
                     <p className="font-semibold text-cyan-400 text-center">{file.name}</p>
                </div>
            )}
            <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, application/pdf" disabled={isLoading} />
          </label>
        </div>
      );
    }
    return null;
  };

  const ModeButton: React.FC<{
    buttonMode: InputMode;
    label: string;
    children: React.ReactNode;
  }> = ({ buttonMode, label, children }) => (
    <button
      onClick={() => setMode(buttonMode)}
      className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors duration-200 ${
        mode === buttonMode
          ? 'bg-cyan-500 text-white'
          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
      }`}
      disabled={isLoading}
    >
      {children}
      {label}
    </button>
  );

  return (
    <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg border border-gray-700 mb-8">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-4 mb-4">
          <ModeButton buttonMode={InputMode.Text} label="Texto">
            <TextIcon className="w-5 h-5" />
          </ModeButton>
          <ModeButton buttonMode={InputMode.File} label="Enviar Arquivo">
            <FileIcon className="w-5 h-5" />
          </ModeButton>
        </div>

        <div className="mb-4">{renderInputArea()}</div>
        
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 disabled:scale-100"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Resolvendo...
            </>
          ) : (
            'Resolver Problema'
          )}
        </button>
      </form>
    </div>
  );
};
