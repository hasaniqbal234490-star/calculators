import React from 'react';
import { CalculatorButton, ButtonType } from '../types';

interface ButtonProps {
  button: CalculatorButton;
  onClick: () => void;
}

const Button: React.FC<ButtonProps> = ({ button, onClick }) => {
  const getButtonClasses = () => {
    const baseClasses =
      'aspect-square rounded-full text-2xl sm:text-3xl font-medium focus:outline-none transition-all duration-200 ease-in-out flex items-center justify-center focus:ring-2 focus:ring-offset-2 focus:ring-offset-black active:scale-95';

    switch (button.type) {
      case ButtonType.NUMBER:
        return `${baseClasses} bg-gray-800 hover:bg-gray-700 text-white focus:ring-gray-500`;
      case ButtonType.OPERATOR:
        return `${baseClasses} bg-orange-500 hover:bg-orange-600 text-white focus:ring-orange-400`;
      case ButtonType.FUNCTION:
        return `${baseClasses} bg-gray-500 hover:bg-gray-600 text-black focus:ring-gray-400`;
      case ButtonType.EQUALS:
        return `${baseClasses} bg-orange-500 hover:bg-orange-600 text-white focus:ring-orange-400`;
      case ButtonType.AI:
        return `${baseClasses} bg-blue-500 hover:bg-blue-600 text-white focus:ring-blue-400 font-bold`;
      default:
        return '';
    }
  };

  const gridSpanClass = button.gridSpan ? `col-span-${button.gridSpan}` : 'col-span-1';
  const justifyClass = button.gridSpan ? 'justify-start pl-8' : 'justify-center';

  return (
    <div className={gridSpanClass}>
      <button onClick={onClick} className={`${getButtonClasses()} w-full ${justifyClass}`}>
        {button.label}
      </button>
    </div>
  );
};

export default Button;