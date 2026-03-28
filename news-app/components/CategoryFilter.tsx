"use client";
import { useRouter } from "next/navigation";

const CATS = [
  { label: "All", value: "all" },
  { label: "Markets", value: "markets" },
  { label: "Economy", value: "economy" },
  { label: "Tech", value: "tech" },
  { label: "Finance", value: "finance" },
  { label: "World", value: "world" },
  { label: "General", value: "general" },
];

export default function CategoryFilter({ active }: { active: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      {CATS.map((c) => (
        <button
          key={c.value}
          onClick={() =>
            router.push(c.value === "all" ? "/" : `/?category=${c.value}`)
          }
          className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            active === c.value
              ? "bg-black text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
