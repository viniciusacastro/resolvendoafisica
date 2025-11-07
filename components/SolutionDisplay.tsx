import React, { useState, useEffect } from 'react';

interface SolutionDisplayProps {
  solution: string;
  isLoading: boolean;
  error: string;
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-1/4"></div>
        <div className="space-y-3">
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6"></div>
            <div className="h-4 bg-gray-700 rounded w-full"></div>
        </div>
        <div className="h-6 bg-gray-700 rounded w-1/3 mt-6"></div>
         <div className="space-y-3">
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
        </div>
    </div>
);


export const SolutionDisplay: React.FC<SolutionDisplayProps> = ({ solution, isLoading, error }) => {
  const [renderedHtml, setRenderedHtml] = useState('');

  useEffect(() => {
    if (!solution) {
      setRenderedHtml('');
      return;
    }

    let isMounted = true;

    // Dynamically import 'marked' and parse the solution
    import('marked').then(markedModule => {
      if (isMounted && typeof markedModule.marked?.parse === 'function') {
        const html = markedModule.marked.parse(solution) as string;
        setRenderedHtml(html);
      } else if (isMounted) {
        // Fallback for safety if import or parse function is not as expected
        setRenderedHtml(solution.replace(/</g, "&lt;").replace(/>/g, "&gt;"));
      }
    }).catch(err => {
      console.error("Failed to load or parse with marked:", err);
      if (isMounted) {
        // Fallback on error
        setRenderedHtml(solution.replace(/</g, "&lt;").replace(/>/g, "&gt;"));
      }
    });

    return () => {
      isMounted = false;
    };
  }, [solution]);

  if (isLoading) {
    return (
      <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg border border-gray-700">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/50 p-6 rounded-xl border border-red-700 text-red-300">
        <h2 className="font-bold text-lg mb-2">Ocorreu um Erro</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!solution) {
    return null; // Don't render anything if there's no solution, error, or loading state
  }

  return (
    <div className="bg-gray-800/50 p-6 sm:p-8 rounded-xl shadow-lg border border-gray-700">
      <h2 className="text-3xl font-bold mb-6 text-cyan-400">Solução</h2>
      <div
        className="prose prose-invert prose-lg max-w-none prose-h2:text-cyan-400 prose-strong:text-white prose-a:text-blue-400 hover:prose-a:text-blue-300"
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
    </div>
  );
};