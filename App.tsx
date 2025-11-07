import React, { useState, useCallback } from 'react';
import { InputPanel } from './components/InputPanel';
import { SolutionDisplay } from './components/SolutionDisplay';
import { BrainCircuitIcon } from './components/icons/BrainCircuitIcon';
import { solvePhysicsProblem } from './services/geminiService';
import { InputFile } from './types';

const App: React.FC = () => {
  const [solution, setSolution] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSolve = useCallback(async (text: string, file: InputFile | null) => {
    setIsLoading(true);
    setSolution('');
    setError('');

    let problemText = text;
    let image: { data: string; mimeType: string } | null = null;

    if (file) {
      try {
        if (file.type.startsWith('image/')) {
          image = { data: file.base64, mimeType: file.type };
        } else if (file.type === 'application/pdf') {
          // Dynamically import pdf.js only when needed
          const pdfjsLib = await import('pdfjs-dist');
          pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.3.136/pdf.worker.min.mjs`;
          
          const pdf = await pdfjsLib.getDocument({ data: atob(file.base64) }).promise;
          const numPages = pdf.numPages;
          let pdfText = '';
          for (let i = 1; i <= numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            pdfText += textContent.items.map((item: any) => item.str).join(' ');
          }
          problemText = problemText ? `${problemText}\n\n${pdfText}` : pdfText;
        }
      } catch (e) {
        console.error("Error processing file:", e);
        setError(`Falha ao processar o arquivo. ${e instanceof Error ? e.message : String(e)}`);
        setIsLoading(false);
        return;
      }
    }
    
    if (!problemText && !image) {
      setError("Por favor, forneça um problema de física para resolver.");
      setIsLoading(false);
      return;
    }

    try {
      const result = await solvePhysicsProblem(problemText, image);
      setSolution(result);
    } catch (e) {
      console.error("Error solving problem:", e);
      setError(`Ocorreu um erro na comunicação com a IA. ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-4xl text-center mb-8">
        <div className="flex items-center justify-center gap-4 mb-2">
          <BrainCircuitIcon className="h-12 w-12 text-cyan-400" />
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text">
            Resolvedor de Física com IA
          </h1>
        </div>
        <p className="text-gray-400">
          Seu assistente com tecnologia de IA para problemas de física do ensino médio e superior.
        </p>
      </header>
      
      <main className="w-full max-w-4xl">
        <InputPanel onSolve={handleSolve} isLoading={isLoading} />
        <SolutionDisplay solution={solution} isLoading={isLoading} error={error} />
      </main>

      <footer className="w-full max-w-4xl text-center mt-12 text-gray-500 text-sm">
          <p>Desenvolvido com Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;