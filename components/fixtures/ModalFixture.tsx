"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X, Check } from "lucide-react";

export function ModalFixture({ flawed }: { flawed: boolean }) {
  const [open, setOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  };
  return (
    <div className="fixture-shell modal-demo">
      <header className="demo-header">
        <span className="brand-mark">F.</span>
        <span>Editorial desk</span>
        <span className="demo-header-end">Draft workspace</span>
      </header>
      <div className="demo-content">
        <p className="caption">Publishing workflow</p>
        <h1>Ready for review?</h1>
        <p>
          Send this draft to the editorial team for a final check. You can still make changes before
          it is published.
        </p>
        <div className="draft-card">
          <div className="draft-thumbnail">
            F<span>02</span>
          </div>
          <div>
            <span className="caption">Draft · updated today</span>
            <h2>Objects in Motion</h2>
            <p>A study of form, function and the spaces between.</p>
          </div>
        </div>
        <button
          ref={trigger}
          className="apply-button"
          onPointerDown={() => setKeyboardOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") setKeyboardOpen(true);
          }}
          onClick={() => setOpen(true)}
        >
          Request review <ArrowUpRight size={17} />
        </button>
        {saved && (
          <p role="status" className="success-message">
            <Check size={16} /> Review requested
          </p>
        )}
      </div>
      {open && (
        <>
          <div className="drawer-backdrop" onClick={close} />
          <div className="modal-wrap">
            <section
              ref={dialog}
              className={`confirm-modal ${keyboardOpen ? "instant-entry" : ""}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby={flawed ? undefined : "dialog-title"}
              onKeyDown={(e) => {
                if (e.key === "Escape" && !flawed) close();
                if (e.key === "Tab") {
                  const buttons = dialog.current?.querySelectorAll<HTMLButtonElement>("button");
                  if (!buttons?.length) return;
                  const first = buttons[0],
                    last = buttons[buttons.length - 1];
                  if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                  } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                  }
                }
              }}
            >
              <button
                ref={closeButton}
                className="icon-button modal-close"
                aria-label="Close dialog"
                onClick={close}
              >
                <X size={20} />
              </button>
              <div className="modal-symbol">
                <ArrowUpRight size={24} />
              </div>
              <p className="caption">Send to editorial</p>
              <h2 id="dialog-title">Request a review</h2>
              <p>
                Your draft will be shared with the editorial team. They will receive a link to the
                current version.
              </p>
              <div className="modal-actions">
                <button className="text-button" onClick={close}>
                  Keep editing
                </button>
                <button
                  className="apply-button"
                  onClick={() => {
                    setSaved(true);
                    close();
                  }}
                >
                  Send request
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
