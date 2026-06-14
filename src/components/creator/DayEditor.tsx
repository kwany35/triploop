"use client";

import { Plus, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export interface ItemDraft {
  tempId: string;
  time: string;
  title: string;
  description: string;
  estimatedCost: string;
  category: string;
}

export interface DayDraft {
  dayNumber: number;
  title: string;
  items: ItemDraft[];
}

const CATEGORIES = [
  "food",
  "transport",
  "accommodation",
  "activity",
  "nightlife",
  "tip",
] as const;

function makeItem(dayNumber: number, index: number): ItemDraft {
  return {
    tempId: `${dayNumber}-${index}-${Date.now()}`,
    time: "",
    title: "",
    description: "",
    estimatedCost: "",
    category: "activity",
  };
}

interface DayEditorProps {
  days: DayDraft[];
  onChange: (days: DayDraft[]) => void;
}

export function DayEditor({ days, onChange }: DayEditorProps) {
  function addDay() {
    const next: DayDraft = {
      dayNumber: days.length + 1,
      title: `Day ${days.length + 1}`,
      items: [makeItem(days.length + 1, 0)],
    };
    onChange([...days, next]);
  }

  function removeDay(dayIndex: number) {
    const updated = days
      .filter((_, i) => i !== dayIndex)
      .map((d, i) => ({ ...d, dayNumber: i + 1 }));
    onChange(updated);
  }

  function updateDayTitle(dayIndex: number, title: string) {
    const updated = days.map((d, i) =>
      i === dayIndex ? { ...d, title } : d
    );
    onChange(updated);
  }

  function addItem(dayIndex: number) {
    const day = days[dayIndex];
    const newItem = makeItem(day.dayNumber, day.items.length);
    const updated = days.map((d, i) =>
      i === dayIndex ? { ...d, items: [...d.items, newItem] } : d
    );
    onChange(updated);
  }

  function removeItem(dayIndex: number, itemIndex: number) {
    const updated = days.map((d, i) =>
      i === dayIndex
        ? { ...d, items: d.items.filter((_, j) => j !== itemIndex) }
        : d
    );
    onChange(updated);
  }

  function updateItem(
    dayIndex: number,
    itemIndex: number,
    field: keyof ItemDraft,
    value: string
  ) {
    const updated = days.map((d, i) =>
      i === dayIndex
        ? {
            ...d,
            items: d.items.map((item, j) =>
              j === itemIndex ? { ...item, [field]: value } : item
            ),
          }
        : d
    );
    onChange(updated);
  }

  return (
    <div className="space-y-6">
      {days.map((day, dayIndex) => (
        <div key={day.dayNumber} className="border border-gray-200 rounded-xl p-4 bg-white">
          <div className="flex items-center gap-3 mb-4">
            <GripVertical className="w-4 h-4 text-gray-300 flex-shrink-0" />
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex-shrink-0">
              Day {day.dayNumber}
            </span>
            <Input
              value={day.title}
              onChange={(e) => updateDayTitle(dayIndex, e.target.value)}
              placeholder="Day title (e.g. Old Town & Temples)"
              className="flex-1 text-sm"
            />
            {days.length > 1 && (
              <button
                type="button"
                onClick={() => removeDay(dayIndex)}
                className="text-gray-400 hover:text-red-500 flex-shrink-0"
                aria-label="Remove day"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="space-y-3 ml-7">
            {day.items.map((item, itemIndex) => (
              <div key={item.tempId} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <Input
                    value={item.time}
                    onChange={(e) => updateItem(dayIndex, itemIndex, "time", e.target.value)}
                    placeholder="Time (e.g. 09:00)"
                    className="text-sm"
                  />
                  <select
                    value={item.category}
                    onChange={(e) => updateItem(dayIndex, itemIndex, "category", e.target.value)}
                    className="border border-input bg-background rounded-md px-3 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  value={item.title}
                  onChange={(e) => updateItem(dayIndex, itemIndex, "title", e.target.value)}
                  placeholder="Activity title"
                  className="text-sm mb-2"
                />
                <Textarea
                  value={item.description}
                  onChange={(e) => updateItem(dayIndex, itemIndex, "description", e.target.value)}
                  placeholder="Description & insider tips"
                  rows={2}
                  className="text-sm resize-none mb-2"
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-gray-400">Est. cost $</span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.estimatedCost}
                      onChange={(e) => updateItem(dayIndex, itemIndex, "estimatedCost", e.target.value)}
                      placeholder="0"
                      className="text-sm w-24 h-7 px-2"
                    />
                  </div>
                  {day.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(dayIndex, itemIndex)}
                      className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addItem(dayIndex)}
              className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700"
            >
              <Plus className="w-4 h-4" />
              Add activity
            </button>
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addDay} className="w-full">
        <Plus className="w-4 h-4 mr-2" />
        Add Day
      </Button>
    </div>
  );
}
