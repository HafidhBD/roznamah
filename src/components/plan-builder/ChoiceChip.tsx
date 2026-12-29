"use client";

import { Chip, OptionCard } from "@/components/ui";

type Props = {
  id: string;
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** `card` is the larger single-choice style used for the sector. */
  variant?: "chip" | "card";
  testId: string;
};

export function ChoiceChip({
  label,
  selected,
  onToggle,
  variant = "chip",
  testId,
}: Props) {
  return variant === "card" ? (
    <OptionCard
      title={label}
      selected={selected}
      onSelect={onToggle}
      testId={testId}
      className="justify-center"
    />
  ) : (
    <Chip
      label={label}
      selected={selected}
      onToggle={onToggle}
      testId={testId}
    />
  );
}
