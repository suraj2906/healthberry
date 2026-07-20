"use client";

import { useEffect, useId, useRef, useState } from "react";

interface Suggestion {
  label: string;
  address: string;
}

interface Props {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20";

/**
 * Address field with type-ahead autocomplete. As the patient types a building
 * name or address, it queries /api/geocode (debounced) and offers full
 * addresses to pick from; picking one fills the field. They can always keep
 * typing their own address instead.
 */
export default function AddressInput({ value, placeholder, onChange }: Props) {
  const [query, setQuery] = useState(value ?? "");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // True once a search has come back with nothing, so we can reassure the
  // patient that typing the address by hand is fine. Many smaller Indian
  // buildings simply aren't in the map data.
  const [noMatches, setNoMatches] = useState(false);
  // Set right after the patient picks a suggestion, so we skip the fetch that
  // the resulting value change would otherwise trigger.
  const justPicked = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);
  // Chrome ignores autocomplete="off" on fields it recognises as an address and
  // will both overwrite this input and cover our suggestions with its own
  // dropdown. On a shared clinic tablet that could also surface the previous
  // patient's saved address, so give the input an unrecognisable name instead.
  const nameAttr = `addr-${useId()}`;

  // Keep the input in sync if the answer is changed elsewhere (e.g. NA toggle).
  useEffect(() => {
    setQuery(value ?? "");
  }, [value]);

  // Debounced lookup.
  useEffect(() => {
    if (justPicked.current) {
      justPicked.current = false;
      return;
    }
    const q = query.trim();
    if (q.length < 3) {
      setSuggestions([]);
      setNoMatches(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        const data = (await res.json()) as { results?: Suggestion[] };
        const results = data.results ?? [];
        setSuggestions(results);
        setNoMatches(results.length === 0);
        setOpen(true);
      } catch {
        // Ignore (aborted or offline) — patient can still type freely.
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  // Close the dropdown on outside tap.
  useEffect(() => {
    function onDown(e: PointerEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  function pick(s: Suggestion) {
    justPicked.current = true;
    setQuery(s.address);
    onChange(s.address);
    setSuggestions([]);
    setNoMatches(false);
    setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative">
      <input
        type="text"
        className={inputClass}
        placeholder={placeholder ?? "Start typing a building name or address…"}
        value={query}
        name={nameAttr}
        // Chrome ignores autocomplete="off" on address-like fields; an
        // unrecognised token suppresses its heuristics more reliably. This is
        // best-effort — the kiosk tablet should also have "Save and fill
        // addresses" turned off in Chrome settings so one patient's address is
        // never offered to the next.
        autoComplete={nameAttr}
        data-lpignore="true"
        data-form-type="other"
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
        }}
        onFocus={() => {
          if (suggestions.length) setOpen(true);
        }}
      />
      {loading && (
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-stone-400">
          …
        </span>
      )}
      {open && noMatches && !loading && (
        <p className="mt-2 text-sm text-stone-500">
          No match found — that&apos;s fine, just type your address here.
        </p>
      )}
      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-stone-200 bg-white shadow-lg">
          {suggestions.map((s, i) => (
            <li key={`${s.address}-${i}`}>
              <button
                type="button"
                onClick={() => pick(s)}
                className="block w-full px-4 py-3 text-left hover:bg-[var(--brand)]/5"
              >
                <span className="block font-medium text-stone-800">{s.label}</span>
                {s.address !== s.label && (
                  <span className="block text-sm text-stone-500">{s.address}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
