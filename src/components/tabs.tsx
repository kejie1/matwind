import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { useMergeRefs } from "../lib/ref";
import { RippleLayer, useRipple } from "./ripple";

type TabsCtx = { base: string; value: string };
const TabsContext = createContext<TabsCtx | null>(null);

type TabProps = {
  value: string;
  label: string;
  selected?: boolean;
  onPick?: (value: string) => void;
  id?: string;
  controls?: string;
  tabIndex?: number;
};

export const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab(
  { value, label, selected, onPick, id, controls, tabIndex },
  ref,
) {
  const ripple = useRipple();
  const setRef = useMergeRefs(ripple.ref, ref);
  return (
    <button
      type="button"
      role="tab"
      id={id}
      aria-selected={!!selected}
      aria-controls={controls}
      tabIndex={tabIndex ?? (selected ? 0 : -1)}
      ref={setRef}
      {...ripple.bind}
      data-tab={value}
      className={cn(
        "relative min-h-12 min-w-[90px] overflow-hidden border-0 bg-transparent px-4 py-3",
        "cursor-pointer text-sm font-medium uppercase tracking-[0.02857em] leading-[1.25]",
        selected ? "text-[var(--md-primary)]" : "text-[var(--md-text-secondary)]",
      )}
      onClick={() => onPick?.(value)}
    >
      <RippleLayer ripples={ripple.ripples} />
      <span className="relative z-[1]">{label}</span>
    </button>
  );
});
Tab.displayName = "Tab";

type PanelProps = { value: string; children?: ReactNode; className?: string };

export const TabPanel = forwardRef<HTMLDivElement, PanelProps>(function TabPanel({ value, children, className }, ref) {
  const ctx = useContext(TabsContext);
  const base = ctx?.base ?? "tabs";
  const selected = ctx ? ctx.value === value : true;
  return (
    <div
      ref={ref}
      role="tabpanel"
      id={`${base}-panel-${value}`}
      aria-labelledby={`${base}-tab-${value}`}
      hidden={!selected}
      tabIndex={0}
      className={className}
    >
      {children}
    </div>
  );
});
TabPanel.displayName = "TabPanel";

type TabsProps = {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
};

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs({ value, onChange, children }, ref) {
  const list = useRef<HTMLDivElement>(null);
  const setList = useMergeRefs(list, ref);
  const base = useId();
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const all = Children.toArray(children).filter(isValidElement) as ReactElement<{ value?: string }>[];
  const panels = all.filter((child) => child.type === TabPanel);
  const tabs = all.filter((child) => child.type !== TabPanel);
  const panelValues = new Set(panels.map((panel) => panel.props.value).filter((v): v is string => typeof v === "string"));

  useLayoutEffect(() => {
    const el = list.current?.querySelector(`[data-tab="${CSS.escape(value)}"]`) as HTMLElement | null;
    if (!el || !list.current) return;
    setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [value, children]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const values = tabs.map((tab) => tab.props.value).filter((v): v is string => typeof v === "string");
    if (!values.length) return;
    const i = Math.max(0, values.indexOf(value));
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % values.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + values.length) % values.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = values.length - 1;
    else return;
    e.preventDefault();
    const nextValue = values[next];
    if (!nextValue) return;
    if (nextValue !== value) onChange(nextValue);
    list.current?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(nextValue)}"]`)?.focus();
  };

  return (
    <TabsContext.Provider value={{ base, value }}>
      <div className="relative">
        <div ref={setList} role="tablist" aria-orientation="horizontal" onKeyDown={onKeyDown} className="flex min-h-12">
          {tabs.map((child) => {
            const tabValue = child.props.value ?? "";
            return cloneElement(child as ReactElement<TabProps>, {
              selected: tabValue === value,
              onPick: onChange,
              id: `${base}-tab-${tabValue}`,
              controls: panelValues.has(tabValue) ? `${base}-panel-${tabValue}` : undefined,
              tabIndex: tabValue === value ? 0 : -1,
            });
          })}
        </div>
        <span className="md-tab-bar" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} />
      </div>
      {panels}
    </TabsContext.Provider>
  );
});
Tabs.displayName = "Tabs";
