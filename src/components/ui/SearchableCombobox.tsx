'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronDown, Loader2, MapPin, X } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  subtitle?: string;
  meta?: Record<string, string | undefined>;
}

interface SearchableComboboxProps {
  value: string;
  onChange: (value: string, option?: ComboboxOption) => void;
  options: ComboboxOption[];
  onAsyncSearch?: (query: string, signal: AbortSignal) => Promise<ComboboxOption[]>;
  placeholder?: string;
  emptyMessage?: string;
  allowCustom?: boolean;
  disabled?: boolean;
  groupAlphabetically?: boolean;
  maxOptions?: number;
  className?: string;
}

function isSubsequence(needle: string, haystack: string): boolean {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (needle[i] === haystack[j]) i++;
  }
  return i === needle.length;
}

export function SearchableCombobox({
  value,
  onChange,
  options,
  onAsyncSearch,
  placeholder = 'Select or search...',
  emptyMessage = 'No matching locations found',
  allowCustom = true,
  disabled = false,
  groupAlphabetically = false,
  maxOptions,
  className = '',
}: SearchableComboboxProps) {
  const [open, setOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [query, setQuery] = useState(value || '');
  const [asyncOptions, setAsyncOptions] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync external value changes into the input when not actively typing
  useEffect(() => {
    if (!isTyping) {
      setQuery(value || '');
    }
  }, [value, isTyping]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setIsTyping(false);
        if (query !== value) {
          if (allowCustom) {
            onChange(query.trim());
          } else {
            setQuery(value || '');
          }
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [query, value, allowCustom, onChange]);

  // Debounced async search when open, typing, and query >= 2 chars
  useEffect(() => {
    if (!open || !isTyping || !onAsyncSearch) {
      setAsyncOptions([]);
      setLoading(false);
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setAsyncOptions([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const results = await onAsyncSearch(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setAsyncOptions(results);
        }
      } catch {
        if (!controller.signal.aborted) {
          setAsyncOptions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open, isTyping, onAsyncSearch]);

  const mergedOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const showAllLocal = !isTyping || !trimmed;

    let filteredLocal: ComboboxOption[];
    if (showAllLocal) {
      filteredLocal = options;
    } else {
      const startsWithMatches: ComboboxOption[] = [];
      const includesMatches: ComboboxOption[] = [];
      const fuzzyMatches: ComboboxOption[] = [];

      for (const o of options) {
        const lbl = o.label.toLowerCase();
        const sub = (o.subtitle || '').toLowerCase();
        if (lbl.startsWith(trimmed)) {
          startsWithMatches.push(o);
        } else if (lbl.includes(trimmed) || sub.includes(trimmed)) {
          includesMatches.push(o);
        } else if (trimmed.length >= 3 && isSubsequence(trimmed, lbl)) {
          fuzzyMatches.push(o);
        }
      }
      filteredLocal = [...startsWithMatches, ...includesMatches, ...fuzzyMatches];
    }

    const seen = new Set<string>();
    const combined: ComboboxOption[] = [];

    for (const opt of filteredLocal) {
      const k = opt.value.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        combined.push(opt);
      }
    }
    for (const opt of asyncOptions) {
      const k = `${opt.value.toLowerCase()}|${(opt.subtitle || '').toLowerCase()}`;
      if (!seen.has(k) && !seen.has(opt.value.toLowerCase())) {
        seen.add(k);
        combined.push(opt);
      }
    }

    if (groupAlphabetically) {
      combined.sort((a, b) => a.label.localeCompare(b.label));
    }

    const limit = maxOptions ?? (groupAlphabetically ? 500 : 60);
    return combined.slice(0, limit);
  }, [options, asyncOptions, query, isTyping, groupAlphabetically, maxOptions]);

  const availableLetters = useMemo(() => {
    if (!groupAlphabetically) return [];
    const set = new Set<string>();
    for (const opt of mergedOptions) {
      const ch = opt.label.trim().charAt(0).toUpperCase();
      set.add(/[A-Z]/.test(ch) ? ch : '#');
    }
    return Array.from(set).sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)));
  }, [groupAlphabetically, mergedOptions]);

  const displayedOptions = useMemo(() => {
    if (!groupAlphabetically || !selectedLetter) return mergedOptions;
    return mergedOptions.filter((opt) => {
      const ch = opt.label.trim().charAt(0).toUpperCase();
      const group = /[A-Z]/.test(ch) ? ch : '#';
      return group === selectedLetter;
    });
  }, [groupAlphabetically, selectedLetter, mergedOptions]);

  const groupedSections = useMemo(() => {
    if (!groupAlphabetically) return null;
    const map = new Map<string, Array<{ opt: ComboboxOption; flatIndex: number }>>();
    displayedOptions.forEach((opt, flatIndex) => {
      const ch = opt.label.trim().charAt(0).toUpperCase();
      const letter = /[A-Z]/.test(ch) ? ch : '#';
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push({ opt, flatIndex });
    });
    return Array.from(map.entries());
  }, [groupAlphabetically, displayedOptions]);

  const selectOption = (opt: ComboboxOption) => {
    setIsTyping(false);
    setQuery(opt.value);
    setOpen(false);
    setActiveIndex(-1);
    onChange(opt.value, opt);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, displayedOptions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      if (open && activeIndex >= 0 && displayedOptions[activeIndex]) {
        e.preventDefault();
        selectOption(displayedOptions[activeIndex]);
      } else if (allowCustom) {
        e.preventDefault();
        setIsTyping(false);
        setOpen(false);
        onChange(query.trim());
      }
    } else if (e.key === 'Escape') {
      setIsTyping(false);
      setOpen(false);
      setQuery(value || '');
    }
  };

  const showCustomAdd =
    allowCustom &&
    query.trim().length > 0 &&
    !mergedOptions.some((o) => o.value.toLowerCase() === query.trim().toLowerCase());

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => {
            setIsTyping(false);
            setOpen(true);
          }}
          onChange={(e) => {
            const next = e.target.value;
            setIsTyping(true);
            setSelectedLetter(null);
            setQuery(next);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-14 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <div className="absolute right-2.5 top-[calc(50%+2px)] flex -translate-y-1/2 items-center gap-1">
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />}
          {query && !disabled && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear"
              onClick={() => {
                setIsTyping(true);
                setQuery('');
                onChange('');
                setAsyncOptions([]);
                setOpen(true);
                inputRef.current?.focus();
              }}
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label="Toggle list"
            onClick={() => {
              setOpen((v) => !v);
              inputRef.current?.focus();
            }}
            className="rounded-md p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && !disabled && (
        <div className="absolute z-50 mt-1.5 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden dark:border-slate-700 dark:bg-slate-900">
          {groupAlphabetically && availableLetters.length > 1 && (
            <div className="sticky top-0 z-20 mb-1 flex flex-wrap gap-1 border-b border-slate-100 bg-white/95 px-2 py-1.5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setSelectedLetter(null);
                }}
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold transition ${
                  selectedLetter === null
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                All
              </button>
              {availableLetters.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setSelectedLetter((prev) => (prev === letter ? null : letter));
                  }}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold transition ${
                    selectedLetter === letter
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          )}

          {displayedOptions.length === 0 && !loading && !showCustomAdd && (
            <div className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
              {emptyMessage}
            </div>
          )}

          {groupAlphabetically && groupedSections ? (
            groupedSections.map(([letter, items]) => (
              <div key={letter} className="mb-1">
                <div className="sticky top-0 z-10 bg-slate-50/95 px-2.5 py-1 text-[10px] font-bold tracking-wider text-indigo-600 uppercase dark:bg-slate-800/95 dark:text-indigo-400">
                  {letter} ({items.length})
                </div>
                {items.map(({ opt, flatIndex }) => {
                  const isSelected = opt.value.toLowerCase() === (value || '').toLowerCase();
                  const isActive = flatIndex === activeIndex;
                  return (
                    <button
                      key={`${opt.value}-${opt.subtitle || flatIndex}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectOption(opt);
                      }}
                      className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-200'
                          : isSelected
                          ? 'bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-white'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{opt.label}</div>
                        {opt.subtitle && (
                          <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {opt.subtitle}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))
          ) : (
            displayedOptions.map((opt, idx) => {
              const isSelected = opt.value.toLowerCase() === (value || '').toLowerCase();
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`${opt.value}-${opt.subtitle || idx}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOption(opt);
                  }}
                  className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-200'
                      : isSelected
                      ? 'bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{opt.label}</div>
                    {opt.subtitle && (
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {opt.subtitle}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}

          {showCustomAdd && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                selectOption({ value: query.trim(), label: query.trim() });
              }}
              className="mt-0.5 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-2.5 py-2 text-left text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:border-slate-800 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
            >
              <span>Use &ldquo;{query.trim()}&rdquo;</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
