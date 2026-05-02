import { useState, useEffect, useRef } from "react";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import type { InputFieldDef } from "@/lib/strategy-configs";

interface NumberFieldProps {
  def: InputFieldDef;
  value: number | undefined;
  onChange: (val: number) => void;
  showSlider?: boolean;
}

function displayValue(val: number, format: InputFieldDef["format"]): string {
  if (format === "price") return val.toFixed(2);
  if (format === "premium") return val.toFixed(2);
  if (format === "days") return String(Math.round(val));
  if (format === "count") return String(Math.round(val));
  return String(val);
}

function prefix(format: InputFieldDef["format"]): string {
  if (format === "price" || format === "premium") return "$";
  return "";
}

function suffix(format: InputFieldDef["format"]): string {
  if (format === "days") return "d";
  if (format === "count") return "×";
  return "";
}

export function NumberField({ def, value, onChange, showSlider = true }: NumberFieldProps) {
  const effectiveValue = value ?? def.min;
  const [inputText, setInputText] = useState(() => displayValue(effectiveValue, def.format));
  const isDirtyRef = useRef(false);

  useEffect(() => {
    if (!isDirtyRef.current) {
      setInputText(displayValue(effectiveValue, def.format));
    }
  }, [effectiveValue, def.format]);

  const handleTextChange = (raw: string) => {
    setInputText(raw);
    isDirtyRef.current = true;
    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && parsed >= def.min && parsed <= def.max) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    isDirtyRef.current = false;
    const parsed = parseFloat(inputText);
    if (isNaN(parsed)) {
      setInputText(displayValue(effectiveValue, def.format));
    } else {
      const clamped = Math.min(def.max, Math.max(def.min, parsed));
      onChange(clamped);
      setInputText(displayValue(clamped, def.format));
    }
  };

  const handleSlider = (vals: number[]) => {
    isDirtyRef.current = false;
    const v = vals[0];
    onChange(v);
    setInputText(displayValue(v, def.format));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        {/* Label + tooltip */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex items-center gap-1 cursor-help text-xs text-muted-foreground shrink-0">
              {def.label}
              {def.optional && (
                <span className="text-[10px] text-muted-foreground/60 font-normal">(opt)</span>
              )}
              <Info className="h-2.5 w-2.5 text-muted-foreground/60" />
            </span>
          </TooltipTrigger>
          <TooltipContent className="max-w-52 text-xs">{def.tooltip}</TooltipContent>
        </Tooltip>

        {/* Number input */}
        <div className="flex items-center gap-0.5">
          {prefix(def.format) && (
            <span className="text-xs text-muted-foreground font-mono">{prefix(def.format)}</span>
          )}
          <input
            type="number"
            value={inputText}
            onChange={(e) => handleTextChange(e.target.value)}
            onBlur={handleBlur}
            min={def.min}
            max={def.max}
            step={def.step}
            data-testid={`input-${def.key}`}
            className="w-16 rounded border border-border bg-background px-1.5 py-0.5 text-right text-xs font-mono font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-ring [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix(def.format) && (
            <span className="text-xs text-muted-foreground font-mono">{suffix(def.format)}</span>
          )}
        </div>
      </div>

      {showSlider && (
        <Slider
          min={def.min}
          max={def.max}
          step={def.step}
          value={[Math.min(def.max, Math.max(def.min, effectiveValue))]}
          onValueChange={handleSlider}
          data-testid={`slider-${def.key}`}
          className="w-full"
        />
      )}
    </div>
  );
}
