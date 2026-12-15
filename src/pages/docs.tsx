import type { ReactNode } from "react";
import { Api, Code, CopyButton, Page } from "../docs-ui";
import { NAME, REPO } from "../repo";
import { useLang, useT } from "../locale";
import materialCss from "../material.css?raw";
import rippleTsx from "../components/ripple.tsx?raw";
import cnTs from "../lib/cn.ts?raw";
import rippleTs from "../lib/ripple.ts?raw";


// Only the files these pages copy; the full source map (src/sources.ts) loads with component pages.
const kernelBundle = (
  [
    ["cn.ts", cnTs],
    ["ripple.ts", rippleTs],
    ["ripple.tsx", rippleTsx],
  ] as const
)
  .map(([file, src]) => `// ===== ${file} =====\n${src.trimEnd()}`)
  .join("\n\n");

function H2({ children }: { children: ReactNode }) {
  return <h2 className="doc-h2">{children}</h2>;
}

function P({ children }: { children: ReactNode }) {
  return <p className="doc-p">{children}</p>;
}

function Ul({ children }: { children: ReactNode }) {
  return <ul className="doc-ul">{children}</ul>;
}

function Pager({
  prev,
  next,
}: {
  prev?: { href: string; title: string };
  next?: { href: string; title: string };
}) {
  return (
    <nav className="doc-pager">
      {prev ? <a href={prev.href}>← {prev.title}</a> : <span />}
      {next ? <a href={next.href}>{next.title} →</a> : <span />}
    </nav>
  );
}

export function IntroPage() {
  const t = useT();
  const lang = useLang();
  return (
    <Page
      title={t("简介", "Introduction")}
      lead={t(
        "开源的 Material 2 组件，MIT 许可。npx matwind add 把源码写进你的项目；本仓库同时是文档站。",
        "Open-source Material 2 components, MIT licensed. npx matwind add writes source into your project — this repo is also the docs site.",
      )}
    >
      <H2>{t("这是什么", "What this is")}</H2>
      {lang === "zh" ? (
        <P>
          matwind 是一个开源仓库：皮肤对齐 <code className="font-mono text-[13px]">@mui/material</code> 的{" "}
          <strong className="font-medium text-[var(--doc-ink)]">默认主题</strong>（Material 2），自带浅色和深色。组件是普通 React + Tailwind
          className，源文件在 <code className="font-mono text-[13px]">src/components/</code>。
          <code className="font-mono text-[13px]">npx matwind add button</code> 写进当前项目，文件归你改。
        </P>
      ) : (
        <P>
          matwind is an open-source repo. Skin matches the <code className="font-mono text-[13px]">@mui/material</code>{" "}
          <strong className="font-medium text-[var(--doc-ink)]">default theme</strong> (Material 2), light and dark. Components are plain React +
          Tailwind className. Source lives in <code className="font-mono text-[13px]">src/components/</code>.{" "}
          <code className="font-mono text-[13px]">npx matwind add button</code> writes it into your app — it's yours to edit.
        </P>
      )}
      <P>
        {t(
          "许可是 MIT。每个组件一页 Demo、一段用法、一份可复制的源码。Issue 和 PR 去 GitHub。",
          "The license is MIT. Each component has a demo, usage, and copyable source. Issues and PRs go to GitHub.",
        )}{" "}
        <a href={REPO} className="doc-link" target="_blank" rel="noreferrer">
          {REPO.replace("https://", "")}
        </a>
        。
      </P>

      <H2>{t("和 MUI、shadcn 的差别", "Vs MUI and shadcn")}</H2>
      <Api
        head={["", "matwind", "MUI", "shadcn/ui"]}
        rows={[
          [t("安装", "Install"), "npx matwind add", "npm @mui/material", "npx shadcn add"],
          [t("样式", "Style"), "className + CSS " + t("变量", "variables"), "Emotion / sx", "className + CSS " + t("变量", "variables")],
          [t("皮肤", "Skin"), t("MUI 默认主题（浅色 + 深色）", "MUI default theme (light + dark)"), t("你选的 theme", "Your theme"), t("你选的 theme", "Your theme")],
          [t("依赖", "Deps"), "React + Tailwind", "Emotion、@mui/*", "Radix + Tailwind"],
          [t("覆盖", "Override"), "className；" + t("动态值用", "dynamic values via") + " style", "sx / styled", "className"],
        ]}
      />

      <H2>{t("你不会做的事", "What you won't do")}</H2>
      <Ul>
        <li>
          {t("不", "Don't")} <code className="font-mono text-[13px]">npm install @mui/material</code>
          {t("。Demo 的 ", ". The demo's ")}
          <code className="font-mono text-[13px]">npm install</code>
          {t(" 只装 React、Vite、Tailwind，用来跑这个文档站。", " only installs React, Vite, and Tailwind to run this docs site.")}
        </li>
        <li>
          {t("不写 ", "Don't write ")}
          <code className="font-mono text-[13px]">sx</code>
          {t("，不用 Emotion，不引入 ", ", don't use Emotion, don't import ")}
          <code className="font-mono text-[13px]">@mui/*</code>
          {t(" 或 Radix。", " or Radix.")}
        </li>
        <li>
          {t("不用 Box / Grid / Stack：布局用 Tailwind 的 ", "No Box / Grid / Stack: layout with Tailwind ")}
          <code className="font-mono text-[13px]">flex</code> / <code className="font-mono text-[13px]">grid</code>。
        </li>
        <li>{t("不做 Autocomplete、DatePicker、DataGrid。", "No Autocomplete, DatePicker, or DataGrid.")}</li>
      </Ul>

      <H2>{t("下一步", "Next")}</H2>
      <P>
        {t("接到项目：", "Into a project: ")}
        <code className="font-mono text-[13px]">npx matwind add button</code>
        {t("。细节看 ", ". Details: ")}
        <a href="/docs/installation" className="doc-link">
          {t("安装", "Installation")}
        </a>
        {t("。用法和 props 在 ", ". Usage and props: ")}
        <a href="/docs/usage" className="doc-link">
          {t("用法", "Usage")}
        </a>
        {t("。改颜色看 ", ". Colors: ")}
        <a href="/docs/theming" className="doc-link">
          {t("主题", "Theming")}
        </a>
        {t("。组件目录在 ", ". Catalog: ")}
        <a href="/components" className="doc-link">
          {t("组件", "Components")}
        </a>
        。
      </P>
      <Pager next={{ href: "/docs/installation", title: t("安装", "Installation") }} />
    </Page>
  );
}

export function InstallPage() {
  const t = useT();
  const lang = useLang();
  return (
    <Page
      title={t("安装", "Installation")}
      lead={t(
        "已有 React + Tailwind v4 项目里：npx matwind add button。克隆本仓库只用来跑文档站。",
        "In an existing React + Tailwind v4 app: npx matwind add button. Clone this repo only to run the docs.",
      )}
    >
      <H2>{t("接到已有项目", "Into an existing project")}</H2>
      <P>
        {t(
          "项目需要已经能跑 React 18 和 Tailwind CSS v4。没有 Tailwind 的话，先按官方文档加上，再继续。",
          "The project already needs React 18 and Tailwind CSS v4. If you don't have Tailwind, add it from the official docs first.",
        )}
      </P>
      {lang === "zh" ? (
        <P>
          Tailwind v4 在入口 CSS 里写 <code className="font-mono text-[13px]">@import "tailwindcss"</code>，不要再配一份
          Tailwind v3 的 <code className="font-mono text-[13px]">tailwind.config.js</code> 才用 matwind。
        </P>
      ) : (
        <P>
          Tailwind v4 goes in your entry CSS as <code className="font-mono text-[13px]">@import "tailwindcss"</code>. Don't add a
          Tailwind v3 <code className="font-mono text-[13px]">tailwind.config.js</code> just to use matwind.
        </P>
      )}

      <H2>npx matwind add</H2>
      {lang === "zh" ? (
        <P>
          在你的项目根目录执行。会把该组件和它的相对依赖写进 <code className="font-mono text-[13px]">src/components/</code>、
          <code className="font-mono text-[13px]">src/lib/</code>，并在还没有的时候写入{" "}
          <code className="font-mono text-[13px]">src/material.css</code>。不会安装 <code className="font-mono text-[13px]">@mui/*</code>
          。入口 CSS 里 <code className="font-mono text-[13px]">@import "./src/material.css"</code> 一次，并执行一次{" "}
          <code className="font-mono text-[13px]">npm install tailwind-merge</code>。CLI 写完会再提醒这两句。
        </P>
      ) : (
        <P>
          Run it from your app root. It writes the component and its relative imports into{" "}
          <code className="font-mono text-[13px]">src/components/</code> and <code className="font-mono text-[13px]">src/lib/</code>,
          and writes <code className="font-mono text-[13px]">src/material.css</code> if missing. It does not install{" "}
          <code className="font-mono text-[13px]">@mui/*</code>. Import the CSS once:{" "}
          <code className="font-mono text-[13px]">@import "./src/material.css"</code>, and run{" "}
          <code className="font-mono text-[13px]">npm install tailwind-merge</code> once. The CLI prints both reminders.
        </P>
      )}
      <div className="mt-4">
        <Code label="terminal">{`npm install tailwind-merge
npx matwind add button
npx matwind add button dialog`}</Code>
      </div>
      {lang === "zh" ? (
        <P>
          Agent 用同一套写入：把 MCP 配成 <code className="font-mono text-[13px]">npx matwind mcp</code>。没有第二套系统。
        </P>
      ) : (
        <P>
          Agents use the same write path: point MCP at <code className="font-mono text-[13px]">npx matwind mcp</code>. Not a
          second system.
        </P>
      )}

      <H2>{t("或用手拷", "Or copy by hand")}</H2>
      {lang === "zh" ? (
        <P>不用 CLI 时，下面三步和 add 写入的是同一批文件。</P>
      ) : (
        <P>Without the CLI, these three steps write the same files add does.</P>
      )}

      <H2>{t("1. 拷 CSS（只拷一次）", "1. Copy CSS (once)")}</H2>
      {lang === "zh" ? (
        <P>
          拷 <code className="font-mono text-[13px]">src/material.css</code> 到你的项目，在入口 CSS 里{" "}
          <code className="font-mono text-[13px]">@import "./material.css"</code>。里面是全部{" "}
          <code className="font-mono text-[13px]">--md-*</code> 和组件用的{" "}
          <code className="font-mono text-[13px]">.md-*</code>。不要拷文档站的{" "}
          <code className="font-mono text-[13px]">index.css</code>。
        </P>
      ) : (
        <P>
          Copy <code className="font-mono text-[13px]">src/material.css</code> into your project and{" "}
          <code className="font-mono text-[13px]">@import "./material.css"</code> in the entry CSS. It has every{" "}
          <code className="font-mono text-[13px]">--md-*</code> token and the{" "}
          <code className="font-mono text-[13px]">.md-*</code> helpers. Don't copy the docs site's{" "}
          <code className="font-mono text-[13px]">index.css</code>.
        </P>
      )}
      <div className="mt-3">
        <CopyButton
          text={materialCss}
          label={t("复制 material.css", "Copy material.css")}
          className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-solid border-[var(--doc-line)] px-2.5 text-[13px] text-[var(--md-primary)] hover:bg-[var(--doc-hover)]"
        />
      </div>
      {lang === "zh" ? (
        <P>
          字体：<code className="font-mono text-[13px]">index.html</code> 里有 Roboto 的 Google Fonts link。你也可以自己托管。
        </P>
      ) : (
        <P>
          Fonts: <code className="font-mono text-[13px]">index.html</code> has the Roboto Google Fonts link. You can self-host.
        </P>
      )}

      <H2>{t("2. 拷共享核（只拷一次）", "2. Copy the shared kernel (once)")}</H2>
      {lang === "zh" ? (
        <P>
          几乎所有组件都依赖这三份：<code className="font-mono text-[13px]">cn.ts</code>、
          <code className="font-mono text-[13px]">ripple.ts</code>、
          <code className="font-mono text-[13px]">ripple.tsx</code>。<code className="font-mono text-[13px]">cn.ts</code>{" "}
          会 import <code className="font-mono text-[13px]">tailwind-merge</code>，所以要先{" "}
          <code className="font-mono text-[13px]">npm install tailwind-merge</code>
          。后写的工具类覆盖先写的。ripple 拷过就复用，不必再包一层。
        </P>
      ) : (
        <P>
          Almost every component depends on these three: <code className="font-mono text-[13px]">cn.ts</code>,{" "}
          <code className="font-mono text-[13px]">ripple.ts</code>, <code className="font-mono text-[13px]">ripple.tsx</code>.{" "}
          <code className="font-mono text-[13px]">cn.ts</code> imports{" "}
          <code className="font-mono text-[13px]">tailwind-merge</code>, so run{" "}
          <code className="font-mono text-[13px]">npm install tailwind-merge</code> once. A later utility overrides an earlier
          one. Copy ripple once and reuse it.
        </P>
      )}
      <div className="mt-3">
        <CopyButton
          text={kernelBundle}
          label={t("复制共享核", "Copy kernel")}
          className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-solid border-[var(--doc-line)] px-2.5 text-[13px] text-[var(--md-primary)] hover:bg-[var(--doc-hover)]"
        />
      </div>
      {lang === "zh" ? (
        <P>
          剪贴板里按 <code className="font-mono text-[13px]">// ===== 文件名 =====</code> 拆成三个文件。
        </P>
      ) : (
        <P>
          Split the clipboard on <code className="font-mono text-[13px]">// ===== filename =====</code> into three files.
        </P>
      )}

      <H2>{t("3. 推荐目录", "3. Suggested folders")}</H2>
      <P>{t("保持和本仓库相同的相对路径，就不用改 import：", "Keep the same relative paths as this repo so imports don't change:")}</P>
      <div className="mt-4">
        <Code label="your-app">{`src/
  material.css
  components/
    button.tsx
    ripple.tsx
    …
  lib/
    cn.ts
    ripple.ts`}</Code>
      </div>
      {lang === "zh" ? (
        <P>
          组件里写的是 <code className="font-mono text-[13px]">from "../lib/cn"</code> 和{" "}
          <code className="font-mono text-[13px]">from "./ripple"</code>。你要换目录，改这两处即可，不要加新的依赖去「解决」路径。
        </P>
      ) : (
        <P>
          Components import <code className="font-mono text-[13px]">from "../lib/cn"</code> and{" "}
          <code className="font-mono text-[13px]">from "./ripple"</code>. If you move folders, change those two lines — don't add
          a dependency to "fix" the path.
        </P>
      )}

      <H2>{t("4. 拷第一个组件", "4. Copy the first component")}</H2>
      {lang === "zh" ? (
        <P>
          打开{" "}
          <a href="/inputs/button" className="doc-link">
            Button
          </a>
          ，到源码区点复制全部，按文件名拆开放进{" "}
          <code className="font-mono text-[13px]">src/components/</code>
          。cn / ripple 上一步已经拷过。细节在{" "}
          <a href="/docs/usage" className="doc-link">
            {t("用法", "Usage")}
          </a>
          。
        </P>
      ) : (
        <P>
          Open{" "}
          <a href="/inputs/button" className="doc-link">
            Button
          </a>
          , copy all from Source, and split files into{" "}
          <code className="font-mono text-[13px]">src/components/</code>. cn / ripple were copied in the previous step. Details
          in{" "}
          <a href="/docs/usage" className="doc-link">
            Usage
          </a>
          .
        </P>
      )}
      <H2>{t("跑文档站", "Run the docs site")}</H2>
      <P>{t("克隆后在仓库里：", "After cloning:")}</P>
      <div className="mt-4">
        <Code label="terminal">{`git clone ${REPO}.git
cd ${NAME}
npm install
npm run dev`}</Code>
      </div>
      {lang === "zh" ? (
        <P>
          打开 <code className="font-mono text-[13px]">http://localhost:5177/</code>。首页是介绍，侧栏 Docs 是手册，Components
          是组件目录。
        </P>
      ) : (
        <P>
          Open <code className="font-mono text-[13px]">http://localhost:5177/</code>. Home is the intro, the Docs sidebar is the
          handbook, Components is the catalog.
        </P>
      )}
      <Pager prev={{ href: "/docs", title: t("简介", "Introduction") }} next={{ href: "/docs/usage", title: t("用法", "Usage") }} />
    </Page>
  );
}

export function UsagePage() {
  const t = useT();
  const lang = useLang();
  return (
    <Page
      title={t("用法", "Usage")}
      lead={t(
        "npx matwind add 把源码写进你的项目。本页是用法手册，组件页只给 Demo 和 API。",
        "npx matwind add writes source into your project. This is the handbook; component pages only show demo and API.",
      )}
    >
      <H2>{t("工作流", "Workflow")}</H2>
      <P>{t("每个组件一页：", "Each component is its own page:")}</P>
      <Ul>
        <li>
          <strong className="font-medium text-[var(--doc-ink)]">{t("交互预览", "Interactive preview")}</strong>
          {t(" — 右侧改 props，左侧实时更新，下面是生成的用法。", " — change props on the right, the live instance updates, with a generated snippet below.")}
        </li>
        <li>
          <strong className="font-medium text-[var(--doc-ink)]">{t("源码", "Source")}</strong>
          {t(" — 该文件的完整 ", " — the full ")}
          <code className="font-mono text-[13px]">.tsx</code>
          {t("。点复制全部拿走该组件文件（不含 cn / ripple）；右上角复制只拷当前这份。", ". Copy all takes this component (not cn / ripple); the top-right copy is this file only.")}
        </li>
      </Ul>
      <P>{t("步骤：", "Steps:")}</P>
      <ol className="doc-ol">
        <li>
          {t("项目根目录：", "From your app root: ")}
          <code className="font-mono text-[13px]">npx matwind add button</code>
        </li>
        <li>
          {t("入口 CSS：", "Entry CSS: ")}
          <code className="font-mono text-[13px]">@import "./src/material.css"</code>
          {t("（只一次）。", " (once).")}
        </li>
        <li>{t("侧栏进分类，点组件标题看 Demo 和 props（例如 /inputs/button）。", "Pick a category in the sidebar, then a component (for example /inputs/button).")}</li>
        <li>{t("在页面里按 Demo 那样 import 和使用。", "Import and use it the way the demo does.")}</li>
      </ol>
      {lang === "zh" ? (
        <P>不用 CLI 时，源码区「复制全部」仍可用，拆开贴进 Installation 的目录。</P>
      ) : (
        <P>Without the CLI, Copy all on the Source tab still works — paste into the Installation folders.</P>
      )}

      <H2>{t("第一个 Button", "First Button")}</H2>
      <div className="mt-4">
        <Code label="App.tsx">{`import { Button } from "./components/button";

export function SaveBar() {
  return (
    <Button variant="contained" className="w-40">
      Save
    </Button>
  );
}`}</Code>
      </div>
      {lang === "zh" ? (
        <P>
          <code className="font-mono text-[13px]">variant</code> 是 <code className="font-mono text-[13px]">text</code> /{" "}
          <code className="font-mono text-[13px]">outlined</code> / <code className="font-mono text-[13px]">contained</code>
          。<code className="font-mono text-[13px]">color</code> 是 <code className="font-mono text-[13px]">primary</code> /{" "}
          <code className="font-mono text-[13px]">error</code> / <code className="font-mono text-[13px]">inherit</code>。其余 props
          跟原生 <code className="font-mono text-[13px]">button</code> 一样（<code className="font-mono text-[13px]">disabled</code>、
          <code className="font-mono text-[13px]">onClick</code>、<code className="font-mono text-[13px]">type</code>）。
        </P>
      ) : (
        <P>
          <code className="font-mono text-[13px]">variant</code> is <code className="font-mono text-[13px]">text</code> /{" "}
          <code className="font-mono text-[13px]">outlined</code> / <code className="font-mono text-[13px]">contained</code>.{" "}
          <code className="font-mono text-[13px]">color</code> is <code className="font-mono text-[13px]">primary</code> /{" "}
          <code className="font-mono text-[13px]">error</code> / <code className="font-mono text-[13px]">inherit</code>. Other
          props match a native <code className="font-mono text-[13px]">button</code> (
          <code className="font-mono text-[13px]">disabled</code>, <code className="font-mono text-[13px]">onClick</code>,{" "}
          <code className="font-mono text-[13px]">type</code>).
        </P>
      )}

      <H2>className {t("和", "and")} style</H2>
      <P>
        {t(
          "className 交给 cn()，里面用 tailwind-merge：后写的工具类覆盖先写的。组件自带 px-4 时，className=\"px-2\" 会生效。运行时才知道的像素用 style。ref 挂在主要的 DOM 节点上：TextField、Checkbox、Switch、Radio、Slider、NativeSelect 的 ref 是输入控件，可以交给 react-hook-form 的 register。",
          "className goes through cn(), which uses tailwind-merge: a later utility overrides an earlier one, so className=\"px-2\" replaces a built-in px-4. Pixels you only know at runtime use style. ref points at the main DOM node. For TextField, Checkbox, Switch, Radio, Slider, and NativeSelect that node is the form control, so react-hook-form register can use it.",
        )}
      </P>
      <div className="mt-4">
        <Code>{`<Button className="w-40" style={{ marginTop: offset }}>
  Save
</Button>`}</Code>
      </div>
      <P>
        {t("不要发明 ", "Don't invent ")}
        <code className="font-mono text-[13px]">sx</code>
        {t("。颜色、圆角、阴影走 CSS 变量，见 ", ". Color, radius, and shadow are CSS variables. See ")}
        <a href="/docs/theming" className="doc-link">
          {t("主题", "Theming")}
        </a>
        。
      </P>

      <H2>CSS</H2>
      {lang === "zh" ? (
        <P>
          只拷 <code className="font-mono text-[13px]">material.css</code> 一次。组件用{" "}
          <code className="font-mono text-[13px]">var(--md-primary)</code> 和里面的{" "}
          <code className="font-mono text-[13px]">.md-*</code>
          。漏这份文件，页面能编译但长得不对。
        </P>
      ) : (
        <P>
          Copy <code className="font-mono text-[13px]">material.css</code> once. Components use{" "}
          <code className="font-mono text-[13px]">var(--md-primary)</code> and the{" "}
          <code className="font-mono text-[13px]">.md-*</code> helpers. Skip this file and the page compiles but looks wrong.
        </P>
      )}

      <H2>{t("受控组件", "Controlled components")}</H2>
      <P>
        {t(
          "表单类组件跟 React 常规受控写法一样：你持有 state，通过 value / checked + onChange 传进去。Checkbox 和 Switch 的 onChange 收到的是输入框的 change 事件，读 event.target.checked。Tabs 用方向键、Home、End 切换；面板用 TabPanel，和当前标签通过 aria-controls 相连。Select 和 Menu 打开后用方向键、Home、End、Enter，Esc 关闭并还回焦点。",
          "Form components are normal React controlled inputs: you own state and pass value / checked + onChange. Checkbox and Switch onChange receives the input change event; read event.target.checked. Tabs move with the arrow keys, Home, and End. Put TabPanel inside Tabs to link the panel with aria-controls. Select and Menu use the arrow keys, Home, End, and Enter while open; Esc closes and returns focus.",
        )}
      </P>
      <div className="mt-4">
        <Code>{`const [email, setEmail] = useState("");

<TextField
  label="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>`}</Code>
      </div>

      <H2>{t("布局", "Layout")}</H2>
      <P>{t("没有 Box、Grid、Stack。用 Tailwind：", "No Box, Grid, or Stack. Use Tailwind:")}</P>
      <div className="mt-4">
        <Code>{`<div className="flex flex-wrap items-center gap-3">
  <Button variant="contained">Save</Button>
  <Button variant="outlined">Cancel</Button>
</div>

<div className="grid gap-4 md:grid-cols-2">
  <TextField label="First" />
  <TextField label="Last" />
</div>`}</Code>
      </div>
      <P>
        {t("页面宽度可以用 ", "Page width: use ")}
        <a href="/layout/container" className="doc-link">
          Container
        </a>
        {t("，或自己写 ", ", or write your own ")}
        <code className="font-mono text-[13px]">max-w-*</code>。
      </P>

      <H2>{t("图标", "Icons")}</H2>
      {lang === "zh" ? (
        <P>
          没有打包 Material Icons 字体。需要图标时，拷{" "}
          <a href="/data-display/icons" className="doc-link">
            SvgIcon
          </a>{" "}
          或直接内联 24×24 SVG（viewBox=&quot;0 0 24 24&quot;），和 MUI 图标路径兼容。
        </P>
      ) : (
        <P>
          No Material Icons font is bundled. Copy{" "}
          <a href="/data-display/icons" className="doc-link">
            SvgIcon
          </a>{" "}
          or inline a 24×24 SVG (viewBox=&quot;0 0 24 24&quot;). Paths match MUI icons.
        </P>
      )}

      <H2>{t("matwind 不做", "Out of scope")}</H2>
      <Ul>
        <li>Autocomplete、DatePicker、DataGrid</li>
        <li>Box、Grid、Stack</li>
        <li>dark mode / ColorScheme</li>
        <li>{t("把这套组件发成 npm 包再让业务去 install", "Publishing this as an npm package for apps to install")}</li>
      </Ul>
      <P>
        {t("侧栏划线的名字是为了和 ", "Struck-through sidebar names match the ")}
        <a href="https://mui.com/material-ui/all-components/" className="doc-link">
          {t("MUI 目录", "MUI catalog")}
        </a>
        {t(" 对齐，不是待办。", ". They are not a todo list.")}
      </P>
      <Pager prev={{ href: "/docs/installation", title: t("安装", "Installation") }} next={{ href: "/docs/theming", title: t("主题", "Theming") }} />
    </Page>
  );
}

export function ThemingPage() {
  const t = useT();
  const lang = useLang();
  return (
    <Page
      title={t("主题", "Theming")}
      lead={t("主题是 src/material.css 里的 --md-*。改一处，所有已拷组件跟着变。", "The theme is --md-* in src/material.css. Change it once; every copied component follows.")}
    >
      <H2>{t("怎么改", "How to change it")}</H2>
      {lang === "zh" ? (
        <P>
          打开 <code className="font-mono text-[13px]">material.css</code> 的{" "}
          <code className="font-mono text-[13px]">:root</code>，改变量值。不要在每个组件里写死{" "}
          <code className="font-mono text-[13px]">#1565c0</code>。
        </P>
      ) : (
        <P>
          Open <code className="font-mono text-[13px]">:root</code> in{" "}
          <code className="font-mono text-[13px]">material.css</code> and change the values. Don't hardcode{" "}
          <code className="font-mono text-[13px]">#1565c0</code> in each component.
        </P>
      )}
      <div className="mt-4">
        <Code label="material.css">{`:root {
  /* light-dark(light, dark): see Dark mode below */
  --md-primary: light-dark(#1565c0, #90caf9);
  --md-primary-dark: light-dark(#0d47a1, #42a5f5);
  --md-primary-contrast: light-dark(#fff, rgba(0, 0, 0, 0.87));
  --md-error: light-dark(#d32f2e, #f44336);
  --md-radius: 4px;
}`}</Code>
      </div>
      {lang === "zh" ? (
        <P>
          主色一改，Button contained、outlined 边框、TextField focus、Tab 指示条都会走{" "}
          <code className="font-mono text-[13px]">var(--md-primary)</code>。
        </P>
      ) : (
        <P>
          Change the primary color and contained Button, outlined borders, TextField focus, and the Tab indicator all use{" "}
          <code className="font-mono text-[13px]">var(--md-primary)</code>.
        </P>
      )}

      <H2>{t("常用 token", "Common tokens")}</H2>
      <Api
        head={[t("变量", "Variable"), t("用途", "Use")]}
        rows={[
          ["--md-primary / -dark / -contrast", t("主色、按下去的主色、主色上的字", "Primary, pressed, contrast text")],
          ["--md-error / -dark / -contrast", t("错误色", "Error")],
          ["--md-text / -secondary / -disabled", t("正文、次要、禁用字色", "Body, secondary, disabled text")],
          ["--md-divider", t("分割线、边框", "Dividers and borders")],
          ["--md-surface / -1 / -8 / -24 / …", t("Paper、Menu、Dialog 背景；深色下按高度变亮", "Paper, Menu, Dialog backgrounds; lighter with elevation in dark")],
          ["--md-action-hover / -disabled / -disabled-bg", t("悬停层、禁用", "Hover overlay, disabled")],
          ["--md-radius", t("默认圆角 4px（MUI 默认）", "Default radius 4px (MUI default)")],
          ["--md-elev-2 / -4 / -8 / …", t("contained 按钮和 Paper 的阴影", "Contained button and Paper shadows")],
          ["--md-duration-short / --md-ease", t("过渡时长和曲线", "Duration and easing")],
        ]}
      />

      <H2>{t("字号和字体", "Type size and font")}</H2>
      {lang === "zh" ? (
        <P>
          组件用 Tailwind 字号（<code className="font-mono text-[13px]">text-sm</code> 等）对齐 MUI 的 px。用{" "}
          <code className="font-mono text-[13px]">.matwind</code> 包一层会套 Roboto。换字体改{" "}
          <code className="font-mono text-[13px]">.matwind</code> 的 font-family 和你加载的 font-face，不要在单个 Button 上设
          font-family，除非你就要那一个例外。
        </P>
      ) : (
        <P>
          Components use Tailwind type sizes (<code className="font-mono text-[13px]">text-sm</code> and so on) to match MUI px.
          Wrap with <code className="font-mono text-[13px]">.matwind</code> for Roboto. To change the font, edit{" "}
          <code className="font-mono text-[13px]">.matwind</code> font-family and the face you load — don't set font-family on a
          single Button unless that one is the exception.
        </P>
      )}

      <H2>{t("动态值仍用 style", "Dynamic values still use style")}</H2>
      <P>
        {t(
          "主题管调色板。Slider 宽度、Dialog 最大高度这类实例值继续走 style，不要为此新增 CSS 变量。",
          "The theme is the palette. Instance values like Slider width or Dialog max-height stay on style — don't add a CSS variable for a one-off.",
        )}
      </P>
      <div className="mt-4">
        <Code>{`<div className="w-[var(--md-whatever)]">  {/* don't add a token for one width */}
<Paper style={{ maxWidth: 480 }}>OK</Paper>`}</Code>
      </div>

      <H2>{t("深色模式", "Dark mode")}</H2>
      {lang === "zh" ? (
        <P>
          <code className="font-mono text-[13px]">material.css</code> 自带一套 Material 2 深色 token：表面是 <code className="font-mono text-[13px]">#121212</code>，越高的层（Menu、Dialog、Drawer）叠一层白色变亮；主色等换成去饱和的
          200 色阶；文字按 87% / 60% / 38% 白色。每个颜色变量都写成 <code className="font-mono text-[13px]">light-dark(浅色, 深色)</code>，跟着继承下来的{" "}
          <code className="font-mono text-[13px]">color-scheme</code> 走，所以组件不用改。
        </P>
      ) : (
        <P>
          <code className="font-mono text-[13px]">material.css</code> ships a Material 2 dark token set: <code className="font-mono text-[13px]">#121212</code> surfaces that get lighter with elevation (Menu,
          Dialog, Drawer), desaturated 200-tone colors, and text at 87% / 60% / 38% white. Every color token is{" "}
          <code className="font-mono text-[13px]">light-dark(light, dark)</code> and follows the inherited <code className="font-mono text-[13px]">color-scheme</code>, so components need no changes.
        </P>
      )}
      <Api
        head={[t("写法", "Markup"), t("结果", "Result")]}
        rows={[
          ['<html class="dark">', t("强制深色（也可以放在任意祖先元素上，只让一块区域变深）", "Force dark (works on any ancestor too, for a dark region)")],
          ['<html class="light">', t("强制浅色，不跟随系统", "Force light, ignore the OS")],
          [t("不加 class", "No class"), t("跟随系统 prefers-color-scheme", "Follow the OS prefers-color-scheme")],
        ]}
      />
      <P>
        {t(
          "Tailwind 的 dark: 前缀也能用：有 .dark 祖先时生效，或者系统是深色且没有 .light 祖先时生效。",
          "Tailwind dark: utilities work too: on under a .dark ancestor, or when the OS is dark and no .light ancestor is set.",
        )}
      </P>
      <div className="mt-4">
        <Code label="tsx">{`// toggle: persist the choice yourself
document.documentElement.classList.toggle("dark", isDark);
document.documentElement.classList.toggle("light", !isDark);

<div className="bg-white dark:bg-[var(--md-surface)]">…</div>`}</Code>
      </div>
      {lang === "zh" ? (
        <P>
          改主题色时两种模式一起写：<code className="font-mono text-[13px]">--md-primary: light-dark(#1565c0, #90caf9);</code>。只想要浅色的老项目，在{" "}
          <code className="font-mono text-[13px]">{"<html>"}</code> 上加 <code className="font-mono text-[13px]">class="light"</code> 就和以前一样。深色下的卡片、菜单背景用 <code className="font-mono text-[13px]">--md-surface-1</code> …{" "}
          <code className="font-mono text-[13px]">--md-surface-24</code>，数字是高度（dp）。
        </P>
      ) : (
        <P>
          When you change a color, set both modes: <code className="font-mono text-[13px]">--md-primary: light-dark(#1565c0, #90caf9);</code>. To stay light-only, put{" "}
          <code className="font-mono text-[13px]">class="light"</code> on <code className="font-mono text-[13px]">{"<html>"}</code>. Raised backgrounds use <code className="font-mono text-[13px]">--md-surface-1</code> … <code className="font-mono text-[13px]">--md-surface-24</code>{" "}
          (the number is the elevation in dp).
        </P>
      )}
      <Pager prev={{ href: "/docs/usage", title: t("用法", "Usage") }} next={{ href: "/components", title: t("组件", "Components") }} />
    </Page>
  );
}
