import { useEffect, useState } from "react";
import { db } from "../../../firebase/config";
import { collection, getDocs } from "firebase/firestore";

interface Props {
  label: string;
  selected: string[];
  onChange: (values: string[]) => void;
  endpoint: "colors" | "sizes";
}

export function MultiSelectBox({
  label,
  selected,
  onChange,
  endpoint,
}: Props) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const snap = await getDocs(collection(db, endpoint));

      setItems(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    }

    load();
  }, [endpoint]);

  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((i) => i !== id));
    } else {
      onChange([...selected, id]);
    }
  }

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold">
        {label}
      </h2>

      <div className="flex flex-wrap gap-3">
        {items.map((item) => {
          const active = selected.includes(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              className={`
                rounded-full
                border
                transition
                font-medium
                ${
                  active
                    ? "bg-primary text-white border-primary shadow-md"
                    : "bg-white border-gray-300 hover:border-primary hover:text-primary"
                }
              `}
            >
              {item.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}