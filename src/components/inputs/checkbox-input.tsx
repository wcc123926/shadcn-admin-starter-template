import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@components/ui/form";
import { Checkbox } from "@components/ui/checkbox";

interface Props {
  label?: string;
  description?: string;
  withAsterisk?: boolean;
  name: string;
  form?: any;
  disabled?: boolean;
}

function CheckboxInput({
  label,
  description,
  withAsterisk = false,
  name,
  form,
  disabled = false,
}: Props) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
            />
          </FormControl>
          <div className="space-y-1 leading-none">
            {(label || withAsterisk) && (
              <FormLabel className="flex items-center gap-1 cursor-pointer">
                {label}{" "}
                {withAsterisk && <span className="mt-1 text-destructive">*</span>}
              </FormLabel>
            )}
            {description && <FormDescription>{description}</FormDescription>}
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}

export default CheckboxInput;
