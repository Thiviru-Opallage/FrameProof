"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, X, ArrowUpRight } from "lucide-react";

const items = [
  { title: "Field Notes", kind: "Editorial", color: "ochre", number: "01" },
  { title: "Objects in Motion", kind: "Objects", color: "blue", number: "02" },
  { title: "The Everyday", kind: "Editorial", color: "rose", number: "03" },
  { title: "Form & Space", kind: "Objects", color: "sage", number: "04" },
];

export function FilterFixture({ flawed }: { flawed: boolean }) {
  const [open, setOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [draft, setDraft] = useState("All work");
  const [filter, setFilter] = useState("All work");
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);
  const close = () => {
    setOpen(false);
    if (!flawed) requestAnimationFrame(() => trigger.current?.focus());
  };
  const visible = filter === "All work" ? items : items.filter((item) => item.kind === filter);
  return (
    <div className="fixture-shell filter-shell">
      <div className="fixture-brand">
        <span className="brand-mark" aria-hidden="true">
          F.
        </span>
        <span>FORM / STUDY</span>
        <span className="brand-end">Independent design archive</span>
      </div>
      <div className="catalog-header">
        <div>
          <p className="caption">Selected archive / 2026</p>
          <h1>
            Work worth
            <br />
            <em>looking at.</em>
          </h1>
          <p className="catalog-lede">A considered collection of objects, spaces and ideas.</p>
        </div>
        <div className="catalog-count">
          0{visible.length}
          <span> selected works</span>
        </div>
      </div>
      <div className="filter-toolbar">
        <span>Explore the collection</span>
        <button
          ref={trigger}
          className="filter-trigger"
          onPointerDown={() => setKeyboardOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") setKeyboardOpen(true);
          }}
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="filter-panel"
        >
          <SlidersHorizontal size={17} strokeWidth={1.7} /> Filters{" "}
          <span className="filter-current">{filter}</span>
        </button>
      </div>
      <div className="collection-grid">
        {visible.map((item) => (
          <article className="collection-item" key={item.number}>
            <div className={`collection-art ${item.color}`}>
              <span>{item.number}</span>
              <div className="art-shape" />
            </div>
            <div className="collection-meta">
              <div>
                <strong>{item.title}</strong>
                <small>{item.kind} · 2026</small>
              </div>
              <ArrowUpRight size={18} strokeWidth={1.5} />
            </div>
          </article>
        ))}
      </div>
      {open && (
        <>
          <div className="drawer-backdrop" onClick={close} />
          <section
            ref={panel}
            id="filter-panel"
            className={`filter-drawer ${keyboardOpen ? "instant-entry" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label="Filter collection"
            onKeyDown={(event) => {
              if (event.key === "Escape") close();
              if (event.key === "Tab") {
                const controls = panel.current?.querySelectorAll<HTMLElement>("button,input");
                if (!controls?.length) return;
                const first = controls[0],
                  last = controls[controls.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first.focus();
                }
              }
            }}
          >
            <div className="drawer-heading">
              <div>
                <p className="caption">Collection / refine</p>
                <h2>Filters</h2>
              </div>
              <button
                ref={closeButton}
                className="icon-button"
                aria-label="Close filters"
                onClick={close}
              >
                <X size={21} />
              </button>
            </div>
            <fieldset>
              <legend>Category</legend>
              {["All work", "Editorial", "Objects"].map((option) => (
                <label className="filter-option" key={option}>
                  <input
                    type="radio"
                    name="category"
                    value={option}
                    checked={draft === option}
                    onChange={() => setDraft(option)}
                  />
                  <span>{option}</span>
                  <span>{option === "All work" ? "04" : "02"}</span>
                </label>
              ))}
            </fieldset>
            <div className="drawer-footer">
              <button className="text-button" onClick={() => setDraft("All work")}>
                Reset
              </button>
              <button
                className="apply-button"
                onClick={() => {
                  setFilter(draft);
                  close();
                }}
              >
                Show results <ArrowUpRight size={17} />
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
