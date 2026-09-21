import { useEffect, useState } from "react";
import { Input } from "antd";
import { roundCurrency } from "../../../common/helpers";

interface InputMoneyProps {
  value?: number;
  onChange?: (value: number) => void;
  addonBefore?: string;
  disabled?: boolean;
}

const formatToBRL = (value: number): string => {
  const safe = roundCurrency(value)
  return safe.toLocaleString("pt-BR", { 
    style: "currency", 
    currency: "BRL", 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const parseValue = (input: string): number => {
  const numericValue = input.replace(/\D/g, ""); // Remove tudo que não for número
  return numericValue ? parseFloat(numericValue) / 100 : 0; // Ajusta para centavos
};

const InputMoney: React.FC<InputMoneyProps> = ({ value = 0, onChange, addonBefore = "R$", disabled = false }) => {
  const [displayValue, setDisplayValue] = useState<string>(formatToBRL(value));

  useEffect(() => {
    setDisplayValue(formatToBRL(value));
  }, [value]);

  const handleOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseValue(event.target.value);
    
    // Arredondar corretamente para duas casas decimais
    const roundedValue = roundCurrency(newValue);

    setDisplayValue(formatToBRL(roundedValue));
    onChange?.(roundedValue);
  };

  return (
    <Input
      // addonBefore={addonBefore}
      value={displayValue}
      onChange={handleOnChange}
      disabled={disabled}
    />
  );
};

export default InputMoney;