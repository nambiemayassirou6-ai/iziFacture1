"use client";

import React from "react";
import { COUNTRY_GROUPS, ALL_COUNTRIES } from "@/lib/data/countries";

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export function CountrySelect({
  value,
  onChange,
  disabled = false,
  className,
}: CountrySelectProps) {
  const isCustomOrUnlisted = value && !ALL_COUNTRIES.includes(value);

  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={
        className ||
        "w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      }
    >
      <option value="" disabled className="bg-[#181D26] text-slate-400">
        Sélectionnez un pays...
      </option>

      {isCustomOrUnlisted && (
        <option value={value} className="bg-[#181D26] text-white">
          {value}
        </option>
      )}

      {COUNTRY_GROUPS.map((group) => (
        <optgroup
          key={group.label}
          label={group.label}
          className="bg-[#12161E] text-slate-400 font-semibold"
        >
          {group.countries.map((country) => (
            <option
              key={country}
              value={country}
              className="bg-[#181D26] text-white font-normal"
            >
              {country}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
