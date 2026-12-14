import { useEffect, useState } from "react";
import { Code, CopyButton, copyOnLight } from "./docs-ui";
import { useT } from "./locale";

type SourcesModule = typeof import("./sources");

/** Component source viewer. Raw sources (~140 kB) load after the page renders, in their own chunk. */
export function SourceFiles({ file, compact }: { file?: string; compact?: boolean }) {
  const t = useT();
  const [mod, setMod] = useState<SourcesModule | null>(null);
  useEffect(() => {
    let live = true;
    import("./sources").then((m) => live && setMod(m));
    return () => {
      live = false;
    };
  }, []);
  if (!mod) return <div className={compact ? "h-40" : "mt-10 h-40"} aria-busy="true" />;
  const { copyFiles, formatBundle, relatedFiles, sourceName, sources } = mod;
  const name = sourceName(file);
  const src = name ? sources[name] : undefined;
  if (!name || !src) return null;
  const extra = relatedFiles(name);
  return (
    <div className={compact ? "space-y-3" : "mt-10 space-y-3"}>
      {compact ? null : <h2 className="m-0 text-2xl font-bold tracking-tight text-slate-900">{t("源码", "Source")}</h2>}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <CopyButton text={formatBundle(copyFiles(name))} className={copyOnLight} label={t("复制全部", "Copy All")} />
        {copyFiles(name).map((f) => (
          <span key={f} className="inline-flex items-center gap-1">
            <code className="font-mono text-[12px] text-[var(--doc-muted)]">{f}</code>
            <CopyButton text={sources[f]} className={copyOnLight} />
          </span>
        ))}
      </div>
      <Code label={name}>{src}</Code>
      {extra.length ? (
        <p className="mb-0 mt-0 text-[13px] text-[var(--doc-muted)]">
          {t("还要一起拷：", "Also Copy: ")}
          {extra.join(", ")}
        </p>
      ) : null}
    </div>
  );
}
