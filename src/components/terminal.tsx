"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

const TABS = [
  { name: "home", cmd: "pawnode --welcome" },
  { name: "services", cmd: "pawnode --services" },
  { name: "about", cmd: "cat about.txt" },
] as const;
type TabName = (typeof TABS)[number]["name"];

const CHARS_ANIM = 500;
const SLIDE_DELAY = 200;
const SLIDE_DURATION = 500;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isTab = (name: string): name is TabName =>
  TABS.some((tab) => tab.name === name);
const cmdOf = (name: TabName) => TABS.find((tab) => tab.name === name)!.cmd;

export function Terminal(panels: Record<TabName, ReactNode>) {
  // The tab that is marked, and the panel that shows. They differ while the
  // command is typed and the old panel slides away.
  const [selected, setSelected] = useState<TabName>("home");
  const [shown, setShown] = useState<TabName>("home");
  const [typed, setTyped] = useState("");

  const selectedRef = useRef<TabName>("home");
  const animating = useRef(false);
  const content = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<TabName, HTMLButtonElement | null>>>({});

  const activate = useCallback(
    async (
      to: string,
      { focus = false, updateHash = true, animate = true } = {},
    ) => {
      const name: TabName = isTab(to) ? to : "home";
      if (animating.current) return;
      const changed = selectedRef.current !== name;

      selectedRef.current = name;
      setSelected(name);
      if (focus) tabRefs.current[name]?.focus();
      if (updateHash) {
        const url =
          name === "home" ? location.pathname + location.search : `#${name}`;
        history.replaceState(null, "", url);
      }

      const inside = content.current;
      const line = bottom.current;
      if (!animate || !changed || !inside || !line) {
        setShown(name);
        return;
      }

      animating.current = true;
      const lineHeight = line.getBoundingClientRect().height;
      const cmd = cmdOf(name);
      for (let i = 1; i <= cmd.length; i++) {
        await delay(CHARS_ANIM / cmd.length);
        setTyped(cmd.slice(0, i));
      }
      await delay(SLIDE_DELAY);
      inside.style.transition = `translate ${SLIDE_DURATION}ms`;
      inside.style.translate = `0 calc(-100% + ${lineHeight}px)`;
      await delay(SLIDE_DURATION);

      setTyped("");
      setShown(name);
      line.style.transition = "none";
      inside.style.transition = "none";
      line.style.opacity = "0";
      inside.style.translate = "0 0";
      await delay(0);
      line.style.transition = "opacity 300ms";
      line.style.opacity = "1";
      animating.current = false;
    },
    [],
  );

  useEffect(() => {
    const fromHash = () =>
      void activate(location.hash.slice(1), {
        updateHash: false,
        animate: false,
      });
    window.addEventListener("hashchange", fromHash);
    fromHash();
    return () => window.removeEventListener("hashchange", fromHash);
  }, [activate]);

  function onKeyDown(event: KeyboardEvent) {
    const current = TABS.findIndex((tab) => tab.name === selected);
    let next: number;
    if (event.key === "ArrowRight") next = (current + 1) % TABS.length;
    else if (event.key === "ArrowLeft")
      next = (current - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    else return;
    event.preventDefault();
    void activate(TABS[next]!.name, { focus: true });
  }

  return (
    <div className="window">
      <div className="titlebar">
        <span className="dot close" />
        <span className="dot min" />
        <span className="dot max" />
        <span className="titlebar-label">
          {`pawnode — ${selected === "home" ? "zsh" : selected} — 80×24`}
        </span>
      </div>

      <div
        className="tabbar"
        role="tablist"
        aria-label="Sections"
        onKeyDown={onKeyDown}
      >
        {TABS.map(({ name }) => (
          <button
            key={name}
            ref={(element) => {
              tabRefs.current[name] = element;
            }}
            className="tab"
            id={`tab-${name}`}
            role="tab"
            aria-selected={selected === name}
            aria-controls={`panel-${name}`}
            tabIndex={selected === name ? 0 : -1}
            onClick={() => void activate(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="terminal">
        <div className="terminal-content" ref={content}>
          <div className="prompt-line">
            <span className="prompt-sym">~ $</span>
            <span className="cmd">
              {" "}
              <span className="cmd-text">{cmdOf(shown)}</span>
            </span>
          </div>
          <div className="panels">
            {TABS.map(({ name }) => (
              <section
                key={name}
                className={shown === name ? "panel active" : "panel"}
                id={`panel-${name}`}
                role="tabpanel"
                aria-labelledby={`tab-${name}`}
              >
                {panels[name]}
              </section>
            ))}
          </div>
          <div className="prompt-line" ref={bottom}>
            <span className="prompt-sym">~ $</span>
            <span className="cmd">
              {" "}
              <span className="cmd-text">{typed}</span>
              <span className="cursor" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
