export enum ButtonType {
  NUMBER,
  OPERATOR,
  FUNCTION,
  EQUALS,
  AI,
}

export interface CalculatorButton {
  label: string;
  type: ButtonType;
  gridSpan?: number;
}