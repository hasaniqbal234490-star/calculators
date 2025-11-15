import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { CalculatorButton, ButtonType } from './types';
import { calculatorButtons } from './constants';
import Button from './components/Button';
import AiModal from './components/AiModal';

const App: React.FC = () => {
  const [currentOperand, setCurrentOperand] = useState<string>('0');
  const [previousOperand, setPreviousOperand] = useState<string | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [overwrite, setOverwrite] = useState<boolean>(true);
  
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);


  const formatOperand = (operand: string | null): string => {
    if (operand == null) return '';
    if (operand.includes('Error')) return 'Error';
    const [integer, decimal] = operand.split('.');
    const integerDisplay = isNaN(parseFloat(integer))
      ? ''
      : parseFloat(integer).toLocaleString('en', { maximumFractionDigits: 0 });

    if (decimal != null) {
      return `${integerDisplay}.${decimal}`;
    }
    return integerDisplay;
  };
  
  const displayValue = formatOperand(currentOperand);
  
  const getDisplayFontSize = () => {
    const length = displayValue.replace(/,/g, '').length;
    if (length > 18) return 'text-2xl';
    if (length > 14) return 'text-3xl';
    if (length > 10) return 'text-4xl';
    if (length > 7) return 'text-5xl';
    return 'text-7xl';
  };

  const evaluate = useCallback((): string => {
    const prev = parseFloat(previousOperand || '0');
    const current = parseFloat(currentOperand);

    if (isNaN(prev) || isNaN(current)) return '';

    let computation: number;
    switch (operation) {
      case '+':
        computation = prev + current;
        break;
      case '−':
        computation = prev - current;
        break;
      case '×':
        computation = prev * current;
        break;
      case '÷':
        if (current === 0) return 'Error';
        computation = prev / current;
        break;
      default:
        return currentOperand;
    }
    return computation.toString();
  }, [currentOperand, previousOperand, operation]);


  const handleButtonClick = (button: CalculatorButton) => {
    switch (button.type) {
      case ButtonType.NUMBER:
        handleNumber(button.label);
        break;
      case ButtonType.OPERATOR:
        handleOperator(button.label);
        break;
      case ButtonType.FUNCTION:
        handleFunction(button.label);
        break;
      case ButtonType.EQUALS:
        handleEquals();
        break;
      case ButtonType.AI:
        setIsAiModalOpen(true);
        break;
    }
  };
  
  const handleNumber = (number: string) => {
    if (overwrite) {
        setCurrentOperand(number);
        setOverwrite(false);
        return;
    }
    if (number === '0' && currentOperand === '0') return;
    if (number === '.' && currentOperand.includes('.')) return;
    if (currentOperand.length > 18) return;
    
    setCurrentOperand(prev => (prev === '0' && number !== '.') ? number : prev + number);
  };
  
  const handleOperator = (op: string) => {
    if (currentOperand === 'Error') {
      clear();
      return;
    }
    if (previousOperand !== null && !overwrite) {
      const result = evaluate();
      setCurrentOperand(result);
      setPreviousOperand(result);
    } else {
      setPreviousOperand(currentOperand);
    }
    setOperation(op);
    setOverwrite(true);
  };
  
  const handleFunction = (func: string) => {
    if (currentOperand === 'Error') {
      clear();
      return;
    }
    switch(func) {
      case 'AC':
        clear();
        break;
      case '+/-':
        if (currentOperand !== '0') {
          setCurrentOperand(prev => (parseFloat(prev) * -1).toString());
        }
        break;
      case '%':
        setCurrentOperand(prev => (parseFloat(prev) / 100).toString());
        break;
    }
  };
  
  const handleEquals = () => {
    if (operation === null || previousOperand === null || overwrite) return;
    const result = evaluate();
    setCurrentOperand(result);
    setPreviousOperand(null);
    setOperation(null);
    setOverwrite(true);
  };

  const clear = () => {
    setCurrentOperand('0');
    setPreviousOperand(null);
    setOperation(null);
    setOverwrite(true);
  };

  const handleAiSolve = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: aiPrompt,
        config: {
            systemInstruction: "You are a highly advanced calculator. Your task is to solve the math word problem provided by the user. You must return ONLY the final numerical answer. Do not include any text, explanations, formulas, or units. Just the number. For example, if the answer is 42, your response should be just '42'. If the calculation results in a decimal, provide the decimal value.",
        },
      });
      const result = response.text.trim();
      
      if (!isNaN(parseFloat(result)) && isFinite(result as any)) {
        setCurrentOperand(result);
        setOverwrite(true);
      } else {
        setCurrentOperand('Error');
        setOverwrite(true);
      }
    } catch (error) {
      console.error("AI Error:", error);
      setCurrentOperand('Error');
      setOverwrite(true);
    } finally {
      setIsAiLoading(false);
      setIsAiModalOpen(false);
      setAiPrompt('');
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-start justify-center font-sans pt-4 sm:pt-8">
        <div className="w-full max-w-sm mx-auto p-4">
          <div className="bg-black rounded-3xl shadow-lg p-2 sm:p-4">
            {/* Display */}
            <div className="h-32 text-white text-right p-4 flex flex-col justify-end">
              <div className="text-gray-400 text-2xl mb-1 truncate">
                  {previousOperand && operation ? `${formatOperand(previousOperand)} ${operation}` : ''}
              </div>
              <div className={`font-light transition-all duration-200 ${getDisplayFontSize()}`} style={{ minHeight: '4.5rem' }}>
                {displayValue}
              </div>
            </div>
            {/* Buttons Grid */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {calculatorButtons.map((button) => (
                <Button
                  key={button.label}
                  button={button}
                  onClick={() => handleButtonClick(button)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      {isAiModalOpen && (
        <AiModal
          prompt={aiPrompt}
          setPrompt={setAiPrompt}
          onClose={() => setIsAiModalOpen(false)}
          onSolve={handleAiSolve}
          isLoading={isAiLoading}
        />
      )}
    </>
  );
};

export default App;