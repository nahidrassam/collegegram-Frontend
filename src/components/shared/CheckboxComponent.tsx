import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

interface CheckboxComponentProps {
  description: React.ReactNode;
  className?: string;
  onCheckedChange: (checked: boolean) => void;
}

export function CheckboxComponent({
  description,
  className,
  onCheckedChange,
}: CheckboxComponentProps) {
  const [checked, setChecked] = React.useState(false);

  function handleCheckedChange(checked: boolean) {
    setChecked(checked);
    onCheckedChange(checked);
  }

  return (
    <FieldGroup className={cn("mx-auto w-56", className)}>
      <Field orientation="horizontal">
        <Checkbox
          className="h-[18px] w-[18px] rounded-[6px] border-[#DCD0C7] bg-[#FAF5F0] data-[state=checked]:border-[#DCD0C7] data-[state=checked]:bg-[#FAF5F0]"
          checked={checked}
          onCheckedChange={handleCheckedChange}
          id="terms-checkbox-basic"
          name="terms-checkbox-basic"
        />
        <FieldLabel
          htmlFor="terms-checkbox-basic"
          className="text-right font-sans text-[13px] leading-[20px] font-normal text-[#70655E]"
        >
          {description}
        </FieldLabel>
      </Field>
    </FieldGroup>
  );
}

export default CheckboxComponent;
