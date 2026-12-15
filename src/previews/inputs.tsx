// Docs-only previews for the inputs group. Not part of the CLI registry.
import { useState } from "react";
import { Button } from "../components/button";
import { ButtonGroup } from "../components/button-group";
import { Checkbox } from "../components/checkbox";
import { Chip } from "../components/chip";
import { Fab } from "../components/fab";
import { FormControl, FormHelperText, FormLabel } from "../components/form";
import { FormControlLabel } from "../components/form-control-label";
import { IconButton } from "../components/icon-button";
import { NativeSelect } from "../components/native-select";
import { Radio, RadioGroup } from "../components/radio";
import { Rating } from "../components/rating";
import { MenuItem, Select, SelectGroup } from "../components/select";
import { Slider } from "../components/slider";
import { Switch } from "../components/switch";
import { TextField } from "../components/text-field";
import { ToggleButton, ToggleButtonGroup } from "../components/toggle-button";
import { TransferList } from "../components/transfer-list";
import { IconPlus } from "../docs-ui";
import { emit, type PlaygroundSpec } from "../playground";

const colors = ["primary", "error", "inherit"];

const sizes = ["small", "medium", "large"];

const selectCities = [
  ["kl", "Kuala Lumpur"],
  ["pg", "Penang"],
  ["jb", "Johor Bahru"],
] as const;

function cityItems() {
  return selectCities.map(([v, n]) => (
    <MenuItem key={v} value={v}>
      {n}
    </MenuItem>
  ));
}

function SelectMultiple() {
  const [value, setValue] = useState<string[]>(["kl", "pg"]);
  return (
    <Select label="Cities" multiple value={value} onChange={(v) => setValue(v as string[])} fullWidth>
      {cityItems()}
    </Select>
  );
}

function SelectIndicators() {
  const [value, setValue] = useState<string[]>(["kl"]);
  return (
    <Select label="Cities" multiple checkmark value={value} onChange={(v) => setValue(v as string[])} fullWidth>
      {cityItems()}
    </Select>
  );
}

function SelectChips() {
  const [value, setValue] = useState<string[]>(["pg", "jb"]);
  const name = (id: string) => selectCities.find((c) => c[0] === id)?.[1] ?? id;
  return (
    <Select
      label="Cities"
      multiple
      value={value}
      onChange={(v) => setValue(v as string[])}
      fullWidth
      renderValue={(v) => (
        <span className="flex flex-wrap gap-1">
          {(v as string[]).map((id) => (
            <Chip key={id} size="small">
              {name(id)}
            </Chip>
          ))}
        </span>
      )}
    >
      {cityItems()}
    </Select>
  );
}

function SelectPlaceholder() {
  const [value, setValue] = useState("");
  return (
    <Select label="City" placeholder="Select a city" value={value} onChange={(v) => setValue(v as string)} fullWidth>
      {cityItems()}
    </Select>
  );
}

function SelectGrouping() {
  const [value, setValue] = useState("kl");
  return (
    <Select label="City" value={value} onChange={(v) => setValue(v as string)} fullWidth>
      <SelectGroup>Peninsular</SelectGroup>
      <MenuItem value="kl">Kuala Lumpur</MenuItem>
      <MenuItem value="pg">Penang</MenuItem>
      <SelectGroup>Southern</SelectGroup>
      <MenuItem value="jb">Johor Bahru</MenuItem>
    </Select>
  );
}

export const previews: Record<string, PlaygroundSpec> = {
  button: {
    file: "button.tsx",
    lead: ["按钮。点击触发操作。", "Communicates an action that can be taken."],
    defaults: { variant: "contained", color: "primary", size: "medium", disabled: false, fullWidth: false, children: "Button" },
    controls: [
      { name: "variant", kind: "radio", options: ["text", "outlined", "contained"] },
      { name: "color", kind: "select", options: colors },
      { name: "size", kind: "radio", options: sizes },
      { name: "disabled", kind: "boolean" },
      { name: "fullWidth", kind: "boolean" },
      { name: "children", kind: "text" },
    ],
    props: [
      ["children", "ReactNode", "", ["组件内容。", "The content of the component."]],
      ["variant", '"text" | "outlined" | "contained"', '"text"', ["使用的变体。", "The variant to use."]],
      ["color", '"primary" | "error" | "inherit"', '"primary"', ["组件颜色。", "The color of the component."]],
      ["size", '"small" | "medium" | "large"', '"medium"', ["组件尺寸。", "The size of the component."]],
      ["fullWidth", "boolean", "false", ["为 true 时占满父容器宽度。", "If true, the button takes the full width of its container."]],
      ["startIcon / endIcon", "ReactNode", "", ["起止图标。", "Icons before or after the label."]],
      ["disabled", "boolean", "false", ["为 true 时禁用。", "If true, the component is disabled."]],
      ["className", "string", "", ["覆盖根节点样式。", "Override styles on the root."]],
    ],
    code: (p) => emit("Button", p, p.children),
    Preview: ({ p }) => (
      <Button variant={p.variant} color={p.color} size={p.size} disabled={p.disabled} fullWidth={p.fullWidth}>
        {p.children}
      </Button>
    ),
  },
  "icon-button": {
    file: "icon-button.tsx",
    lead: ["图标按钮。必须 aria-label。", "Icon button. aria-label is required."],
    note: ["medium 热区 40px，必须 aria-label。", "medium hit area is 40px; aria-label is required."],
    defaults: { color: "primary", size: "medium", disabled: false },
    controls: [
      { name: "color", kind: "select", options: colors },
      { name: "size", kind: "radio", options: sizes },
      { name: "disabled", kind: "boolean" },
    ],
    props: [
      ["aria-label", "string", "required"],
      ["color", '"primary" | "error" | "inherit"', '"inherit"'],
      ["size", '"small" | "medium" | "large"', '"medium"'],
    ],
    code: (p) => emit("IconButton", { ...p, "aria-label": "add" }, "{icon}"),
    Preview: ({ p }) => (
      <IconButton aria-label="add" color={p.color} size={p.size} disabled={p.disabled}>
        <IconPlus />
      </IconButton>
    ),
  },
  "button-group": {
    file: "button-group.tsx",
    lead: ["按钮组。子节点必须是 Button。", "Button group. Children must be Button."],
    note: ["子节点必须是 Button。用子选择器切圆角、共用边框。", "Children must be Button. Child selectors clip corners and share the border."],
    defaults: { variant: "contained" },
    controls: [{ name: "variant", kind: "radio", options: ["contained", "outlined", "text"] }],
    props: [["variant", '"contained" | "outlined" | "text"', '"outlined"']],
    code: (p) => `<ButtonGroup variant="${p.variant}">\n  <Button variant="${p.variant}">One</Button>\n  <Button variant="${p.variant}">Two</Button>\n  <Button variant="${p.variant}">Three</Button>\n</ButtonGroup>`,
    Preview: ({ p }) => (
      <ButtonGroup variant={p.variant}>
        <Button variant={p.variant}>One</Button>
        <Button variant={p.variant}>Two</Button>
        <Button variant={p.variant}>Three</Button>
      </ButtonGroup>
    ),
  },
  checkbox: {
    file: "checkbox.tsx · FormControlLabel",
    defaults: { checked: true, indeterminate: false, disabled: false, size: "medium" },
    controls: [
      { name: "checked", kind: "boolean" },
      { name: "indeterminate", kind: "boolean" },
      { name: "disabled", kind: "boolean" },
      { name: "size", kind: "radio", options: ["medium", "small"] },
    ],
    props: [
      ["checked", "boolean", "", ["受控", "controlled"]],
      ["indeterminate", "boolean", "", ["横杠态", "dash state"]],
      ["disabled", "boolean", ""],
      ["size", '"medium" | "small"', ""],
      ["onChange", "(e: ChangeEvent<HTMLInputElement>) => void", "", ["读 e.target.checked", "read e.target.checked"]],
    ],
    code: (p) => `<FormControlLabel control={${emit("Checkbox", p)}} label="Agree" />`,
    Preview: ({ p, set }) => (
      <FormControlLabel
        disabled={p.disabled}
        control={<Checkbox checked={p.checked} indeterminate={p.indeterminate} disabled={p.disabled} size={p.size} onChange={(e) => set("checked", e.target.checked)} />}
        label="Agree"
      />
    ),
  },
  fab: {
    file: "fab.tsx",
    defaults: { variant: "circular", color: "primary", size: "medium" },
    controls: [
      { name: "variant", kind: "radio", options: ["circular", "extended"] },
      { name: "color", kind: "select", options: colors },
      { name: "size", kind: "radio", options: sizes },
    ],
    props: [
      ["variant", '"circular" | "extended"', '"circular"'],
      ["color", '"primary" | "error" | "inherit"', '"primary"'],
      ["size", '"small" | "medium" | "large"', '"medium"'],
    ],
    code: (p) => emit("Fab", { ...p, "aria-label": "add" }, p.variant === "extended" ? "Create" : "{icon}"),
    Preview: ({ p }) =>
      p.variant === "extended" ? (
        <Fab variant="extended" color={p.color} size={p.size}>
          <span className="mr-2 inline-flex [&>svg]:size-6">
            <IconPlus />
          </span>
          Create
        </Fab>
      ) : (
        <Fab aria-label="add" color={p.color} size={p.size}>
          <IconPlus />
        </Fab>
      ),
  },
  "radio-group": {
    file: "radio.tsx",
    note: ["Radio 的 value 必填。FormControlLabel：control + label。", "Radio value is required. FormControlLabel: control + label."],
    defaults: { value: "pro", row: true, disabled: false },
    controls: [
      { name: "value", kind: "select", options: ["free", "pro", "team"] },
      { name: "row", kind: "boolean" },
      { name: "disabled", kind: "boolean" },
    ],
    props: [
      ["value", "string", "", ["当前值", "current value"]],
      ["onChange", "(value: string) => void", ""],
      ["row", "boolean", "", ["横排", "horizontal"]],
    ],
    code: (p) => `<RadioGroup value="${p.value}" onChange={setValue}${p.row ? " row" : ""}>\n  <FormControlLabel control={<Radio value="free" />} label="Free" />\n</RadioGroup>`,
    Preview: ({ p, set }) => (
      <RadioGroup value={p.value} onChange={(v) => set("value", v)} row={p.row}>
        <FormControlLabel disabled={p.disabled} control={<Radio value="free" disabled={p.disabled} />} label="Free" />
        <FormControlLabel disabled={p.disabled} control={<Radio value="pro" disabled={p.disabled} />} label="Pro" />
        <FormControlLabel disabled={p.disabled} control={<Radio value="team" disabled={p.disabled} />} label="Team" />
      </RadioGroup>
    ),
  },
  rating: {
    file: "rating.tsx",
    defaults: { value: 3, size: "medium", readOnly: false },
    controls: [
      { name: "size", kind: "radio", options: sizes },
      { name: "readOnly", kind: "boolean" },
    ],
    props: [
      ["value", "number", "", ["必填", "required"]],
      ["onChange", "(value: number) => void", ""],
      ["max", "number", "5"],
      ["readOnly", "boolean", "", ["只读：不能点，方向键也不改值", "no pointer and no arrow-key changes"]],
      ["disabled", "boolean", "", ["禁用，不可聚焦", "dimmed and not focusable"]],
      ["size", '"small" | "medium" | "large"', '"medium"'],
    ],
    code: (p) => emit("Rating", { value: p.value, size: p.size, readOnly: p.readOnly }),
    Preview: ({ p, set }) => <Rating value={p.value} size={p.size} readOnly={p.readOnly} onChange={(v) => set("value", v)} />,
  },
  select: {
    file: "select.tsx",
    lead: ["单选、多选、Chip、占位、分组。value 多选时是 string[]。", "Single, multiple, chips, placeholder, grouping. Multiple value is string[]."],
    defaults: { label: "City", value: "kl", fullWidth: true, disabled: false },
    controls: [
      { name: "label", kind: "text" },
      { name: "disabled", kind: "boolean" },
      { name: "fullWidth", kind: "boolean" },
    ],
    props: [
      ["label", "string", ""],
      ["value", "string | string[]", ""],
      ["onChange", "(value: string | string[]) => void", ""],
      ["multiple", "boolean", ""],
      ["placeholder", "string", ""],
      ["renderValue", "(value) => ReactNode", "", ["自定义展示，Chip 用这个", "custom display; use for chips"]],
      ["checkmark", "boolean", "", ["选项前打勾", "check mark on selected items"]],
      ["fullWidth / disabled", "boolean", ""],
    ],
    code: (p) => `<Select label="${p.label}" value="${p.value}" onChange={setValue}${p.fullWidth ? " fullWidth" : ""}${p.disabled ? " disabled" : ""}>\n  <MenuItem value="kl">Kuala Lumpur</MenuItem>\n</Select>`,
    Preview: ({ p, set }) => (
      <div className="w-64">
        <Select label={p.label} value={p.value} onChange={(v) => set("value", v)} fullWidth={p.fullWidth} disabled={p.disabled}>
          <MenuItem value="kl">Kuala Lumpur</MenuItem>
          <MenuItem value="pg">Penang</MenuItem>
          <MenuItem value="jb">Johor Bahru</MenuItem>
        </Select>
      </div>
    ),
    examples: [
      {
        title: ["多选", "Multiple select"],
        code: `<Select label="Cities" multiple value={value} onChange={setValue}>\n  <MenuItem value="kl">Kuala Lumpur</MenuItem>\n</Select>`,
        Preview: SelectMultiple,
      },
      {
        title: ["选中指示", "Selection indicators"],
        code: `<Select label="Cities" multiple checkmark value={value} onChange={setValue}>\n  <MenuItem value="kl">Kuala Lumpur</MenuItem>\n</Select>`,
        Preview: SelectIndicators,
      },
      {
        title: ["Chip", "Chip"],
        code: `<Select multiple value={value} onChange={setValue} renderValue={(v) => v.map((id) => <Chip key={id}>{id}</Chip>)}>\n  <MenuItem value="kl">Kuala Lumpur</MenuItem>\n</Select>`,
        Preview: SelectChips,
      },
      {
        title: ["占位符", "Placeholder"],
        code: `<Select label="City" placeholder="Select a city" value={value} onChange={setValue}>\n  <MenuItem value="kl">Kuala Lumpur</MenuItem>\n</Select>`,
        Preview: SelectPlaceholder,
      },
      {
        title: ["分组", "Grouping"],
        code: `<Select label="City" value={value} onChange={setValue}>\n  <SelectGroup>Peninsular</SelectGroup>\n  <MenuItem value="kl">Kuala Lumpur</MenuItem>\n  <SelectGroup>Southern</SelectGroup>\n  <MenuItem value="jb">Johor Bahru</MenuItem>\n</Select>`,
        Preview: SelectGrouping,
      },
    ],
  },
  "native-select": {
    file: "native-select.tsx",
    note: ["原生 select 加 MUI 下划线。", "Native select with the MUI underline."],
    defaults: { value: "apple" },
    controls: [{ name: "value", kind: "select", options: ["apple", "orange"] }],
    props: [],
    code: (p) => `<NativeSelect value="${p.value}" onChange={(e) => setValue(e.target.value)}>\n  <option value="apple">Apple</option>\n</NativeSelect>`,
    Preview: ({ p, set }) => (
      <FormControl>
        <FormLabel htmlFor="fruit">Fruit</FormLabel>
        <NativeSelect id="fruit" value={p.value} onChange={(e) => set("value", e.target.value)}>
          <option value="apple">Apple</option>
          <option value="orange">Orange</option>
        </NativeSelect>
        <FormHelperText>Native select, MUI underline.</FormHelperText>
      </FormControl>
    ),
  },
  slider: {
    file: "slider.tsx · input type=range",
    defaults: { value: 40, disabled: false },
    controls: [{ name: "disabled", kind: "boolean" }],
    props: [
      ["value", "number", "0"],
      ["min / max", "number", "0 / 100"],
      ["onChange", "(value: number) => void", ""],
    ],
    code: (p) => emit("Slider", { value: p.value, disabled: p.disabled }),
    Preview: ({ p, set }) => (
      <div className="w-64">
        <Slider aria-label="Volume" value={p.value} disabled={p.disabled} onChange={(v) => set("value", v)} />
      </div>
    ),
  },
  switch: {
    file: "switch.tsx",
    defaults: { checked: true, disabled: false, size: "medium" },
    controls: [
      { name: "checked", kind: "boolean" },
      { name: "disabled", kind: "boolean" },
      { name: "size", kind: "radio", options: ["medium", "small"] },
    ],
    props: [
      ["checked", "boolean", ""],
      ["onChange", "(e: ChangeEvent<HTMLInputElement>) => void", "", ["读 e.target.checked", "read e.target.checked"]],
      ["disabled / size", "", "", ["同 Checkbox", "same as Checkbox"]],
    ],
    code: (p) => `<FormControlLabel control={${emit("Switch", p)}} label="On" />`,
    Preview: ({ p, set }) => (
      <FormControlLabel
        disabled={p.disabled}
        control={<Switch checked={p.checked} disabled={p.disabled} size={p.size} onChange={(e) => set("checked", e.target.checked)} />}
        label="On"
      />
    ),
  },
  "text-field": {
    file: "text-field.tsx",
    defaults: { label: "Email", variant: "outlined", size: "medium", error: false, disabled: false, fullWidth: true, helperText: "", value: "" },
    controls: [
      { name: "label", kind: "text" },
      { name: "variant", kind: "radio", options: ["outlined", "filled"] },
      { name: "size", kind: "radio", options: ["medium", "small"] },
      { name: "error", kind: "boolean" },
      { name: "disabled", kind: "boolean" },
      { name: "helperText", kind: "text" },
    ],
    props: [
      ["label", "string", "", ["必填", "required"]],
      ["variant", '"outlined" | "filled"', '"outlined"'],
      ["size", '"medium" | "small"', '"medium"'],
      ["error / disabled / fullWidth / multiline", "boolean", ""],
      ["helperText", "string", ""],
      ["minRows", "number", "3"],
      ["startAdornment / endAdornment", "ReactNode", ""],
    ],
    code: (p) => emit("TextField", { label: p.label, variant: p.variant, size: p.size, error: p.error, disabled: p.disabled, helperText: p.helperText || undefined }),
    Preview: ({ p, set }) => (
      <div className="w-72">
        <TextField
          label={p.label}
          variant={p.variant}
          size={p.size}
          error={p.error}
          disabled={p.disabled}
          fullWidth
          helperText={p.helperText || undefined}
          value={p.value}
          onChange={(e) => set("value", e.target.value)}
        />
      </div>
    ),
  },
  "form-control": {
    file: "form.tsx",
    note: [
      "FormControl / FormGroup / FormLabel / FormHelperText。FormControlLabel 在 form-control-label.tsx，见 Checkbox、Radio。",
      "FormControl / FormGroup / FormLabel / FormHelperText. FormControlLabel is in form-control-label.tsx — see Checkbox and Radio.",
    ],
    defaults: { value: "apple" },
    controls: [],
    props: [],
    code: () => `<FormControl>\n  <FormLabel>Fruit</FormLabel>\n  <NativeSelect>...</NativeSelect>\n  <FormHelperText>Hint</FormHelperText>\n</FormControl>`,
    Preview: ({ p, set }) => (
      <FormControl>
        <FormLabel htmlFor="fruit">Fruit</FormLabel>
        <NativeSelect id="fruit" value={p.value} onChange={(e) => set("value", e.target.value)}>
          <option value="apple">Apple</option>
          <option value="orange">Orange</option>
        </NativeSelect>
        <FormHelperText>Helper text under the field.</FormHelperText>
      </FormControl>
    ),
  },
  "transfer-list": {
    file: "transfer-list.tsx",
    defaults: { left: ["React", "Vue", "Svelte"], right: ["Angular"] },
    controls: [],
    props: [
      ["left / right", "string[]", ""],
      ["onChange", "(left: string[], right: string[]) => void", ""],
    ],
    code: () => `<TransferList left={left} right={right} onChange={setBoth} />`,
    Preview: ({ p, set }) => <TransferList left={p.left} right={p.right} onChange={(l, r) => { set("left", l); set("right", r); }} />,
  },
  "toggle-button": {
    file: "toggle-button.tsx · exclusive",
    defaults: { value: "left" },
    controls: [{ name: "value", kind: "radio", options: ["left", "center", "right"] }],
    propsHead: [
      ["组件", "Component"],
      ["Prop", "Prop"],
      ["类型", "Type"],
    ],
    props: [
      ["ToggleButtonGroup", "value / onChange", "string / (value: string) => void"],
      ["ToggleButton", "value", "string"],
    ],
    code: (p) => `<ToggleButtonGroup value="${p.value}" onChange={setAlign}>\n  <ToggleButton value="left">Left</ToggleButton>\n</ToggleButtonGroup>`,
    Preview: ({ p, set }) => (
      <ToggleButtonGroup value={p.value} onChange={(v) => set("value", v)}>
        <ToggleButton value="left">Left</ToggleButton>
        <ToggleButton value="center">Center</ToggleButton>
        <ToggleButton value="right">Right</ToggleButton>
      </ToggleButtonGroup>
    ),
  },
};
