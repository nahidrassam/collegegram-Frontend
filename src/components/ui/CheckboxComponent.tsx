import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";

interface CheckboxComponentProps {
  description: React.ReactNode;
}
export function CheckboxComponent({ description }: CheckboxComponentProps) {
  const [checked, setChecked] = React.useState(false);
  return (
    <FieldGroup className="mx-auto w-56">
      <Field orientation="horizontal">
        <Checkbox
          className=" h-[18px] w-[18px] rounded-[6px] bg-[#FAF5F0] border-[#DCD0C7] 
          data-[state=checked]:bg-[#FAF5F0] data-[state=checked]:border-[#DCD0C7]"
          checked={checked}
          onCheckedChange={setChecked}
          id="terms-checkbox-basic"
          name="terms-checkbox-basic"
        />
        <FieldLabel htmlFor="terms-checkbox-basic">{description}</FieldLabel>
      </Field>
    </FieldGroup>
  );
}

export default CheckboxComponent;
