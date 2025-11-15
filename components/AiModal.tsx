import React from 'react';

interface AiModalProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onClose: () => void;
  onSolve: () => void;
  isLoading: boolean;
}

const AiModal: React.FC<AiModalProps> = ({ prompt, setPrompt, onClose, onSolve, isLoading }) => {
  const handleSolveClick = () => {
    if (!isLoading) {
      onSolve();
    }
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSolveClick();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 transition-opacity duration-300">
      <div className="bg-gray-900 rounded-2xl shadow-xl w-full max-w-md p-6 border border-gray-700 transform transition-all duration-300 scale-100">
        <h2 className="text-white text-2xl font-semibold mb-4">AI Word Problem Solver</h2>
        <p className="text-gray-400 mb-6">Enter a math problem, and the AI will calculate the answer for you.</p>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full h-32 bg-gray-800 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          placeholder="e.g., What is 15% of 300?"
          disabled={isLoading}
          autoFocus
        />
        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-6 py-2 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSolveClick}
            disabled={isLoading || !prompt.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            style={{ minWidth: '80px' }}
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : 'Solve'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiModal;
