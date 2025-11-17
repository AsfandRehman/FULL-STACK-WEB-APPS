"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function InputGroup({
  label,
  type = "text",
  value,
  onChange,
  required = false,
}: {
  label: string;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={label}>{label}{required ? " *" : ""}</Label>
      <Input
        id={label}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
      />
    </div>
  );
}
