import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../firebase/config";

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function SelectBox({
  label,
  value,
  onChange,
}: Props) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const snap = await getDocs(
        collection(db, "categories")
      );

      setItems(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    }

    load();
  }, []);

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-gray-700">
        {label}
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="
          w-full
          rounded-xl
          border
          border-gray-300
          bg-white
          px-4
          py-3
          outline-none
          transition
          focus:border-primary
          focus:ring-4
          focus:ring-primary/20
        "
      >
        <option value="">Selecione...</option>

        {items.map((item) => (
          <option
            key={item.id}
            value={item.id}
          >
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}