import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import { useState } from "react";

interface Props
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function FormPassword({
  label,
  ...props
}: Props) {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-2">
      <label className="font-medium">
        {label}
      </label>

      <div className="relative">
        <input
          {...props}
          type={show ? "text" : "password"}
          className="
            w-full
            rounded-lg
            border
            border-neutral-300
            px-4
            py-3
            pr-12
            outline-none
            focus:border-primary
          "
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 top-1/2 -translate-y-1/2"
        >
          {show ? (
            <HiOutlineEyeSlash />
          ) : (
            <HiOutlineEye />
          )}
        </button>
      </div>
    </div>
  );
}