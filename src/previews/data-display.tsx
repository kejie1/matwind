// Docs-only previews for the data-display group. Not part of the CLI registry.
import { useState } from "react";
import { Avatar, AvatarGroup, Badge } from "../components/avatar";
import { Chip } from "../components/chip";
import { Divider } from "../components/divider";
import { IconButton } from "../components/icon-button";
import { List, ListItem, ListItemButton, ListItemIcon, ListItemText, ListSubheader } from "../components/list";
import { Paper } from "../components/paper";
import { SvgIcon } from "../components/svg-icon";
import { Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel } from "../components/table";
import { Tooltip } from "../components/tooltip";
import { Typography } from "../components/typography";
import { IconClose, IconHome } from "../docs-ui";
import { emit, type PlaygroundSpec } from "../playground";

function TablePreview() {
  const [page, setPage] = useState(0);
  return (
    <div className="w-full">
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel active direction="asc">
                  Dessert
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">Calories</TableCell>
              <TableCell align="right">Fat (g)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow hover>
              <TableCell>Frozen yoghurt</TableCell>
              <TableCell align="right">159</TableCell>
              <TableCell align="right">6</TableCell>
            </TableRow>
            <TableRow hover selected>
              <TableCell>Ice cream sandwich</TableCell>
              <TableCell align="right">237</TableCell>
              <TableCell align="right">9</TableCell>
            </TableRow>
            <TableRow hover>
              <TableCell>Eclair</TableCell>
              <TableCell align="right">262</TableCell>
              <TableCell align="right">16</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination count={13} page={page} rowsPerPage={5} onPageChange={setPage} />
    </div>
  );
}

export const previews: Record<string, PlaygroundSpec> = {
  avatar: {
    file: "avatar.tsx",
    note: ["AvatarGroup：max 默认 5，超出显示 +N。", "AvatarGroup: max defaults to 5; overflow shows +N."],
    defaults: { children: "R", size: "40" },
    controls: [
      { name: "children", kind: "text" },
      { name: "size", kind: "select", options: ["32", "40", "56"] },
    ],
    props: [
      ["src / alt", "string", "", ["有 src 就显示图片", "image if src is set"]],
      ["size", "number", "40"],
      ["children", "ReactNode", "", ["字母", "initials"]],
    ],
    code: (p) => emit("Avatar", { size: Number(p.size) }, p.children),
    Preview: ({ p }) => (
      <div className="flex items-center gap-3">
        <Avatar size={Number(p.size)}>{p.children}</Avatar>
        <AvatarGroup max={3}>
          <Avatar>OP</Avatar>
          <Avatar>J</Avatar>
          <Avatar>K</Avatar>
          <Avatar>L</Avatar>
        </AvatarGroup>
      </div>
    ),
  },
  badge: {
    file: "avatar.tsx",
    defaults: { badgeContent: "4", color: "error", variant: "standard" },
    controls: [
      { name: "badgeContent", kind: "text" },
      { name: "color", kind: "radio", options: ["error", "primary"] },
      { name: "variant", kind: "radio", options: ["standard", "dot"] },
    ],
    props: [
      ["badgeContent", "ReactNode", ""],
      ["color", '"error" | "primary"', '"error"'],
      ["variant", '"standard" | "dot"', '"standard"'],
      ["max", "number", "99"],
    ],
    code: (p) => `<Badge badgeContent={${JSON.stringify(p.badgeContent)}} color="${p.color}" variant="${p.variant}">\n  <Avatar>R</Avatar>\n</Badge>`,
    Preview: ({ p }) => (
      <Badge badgeContent={p.badgeContent} color={p.color} variant={p.variant}>
        <Avatar>R</Avatar>
      </Badge>
    ),
  },
  chip: {
    file: "chip.tsx",
    defaults: { children: "Chip", variant: "filled", size: "medium", color: "default", deletable: false },
    controls: [
      { name: "children", kind: "text" },
      { name: "variant", kind: "radio", options: ["filled", "outlined"] },
      { name: "size", kind: "radio", options: ["medium", "small"] },
      { name: "color", kind: "radio", options: ["default", "primary"] },
      { name: "deletable", kind: "boolean" },
    ],
    props: [
      ["variant", '"filled" | "outlined"', '"filled"'],
      ["size", '"medium" | "small"', '"medium"'],
      ["color", '"default" | "primary"', ""],
      ["onClick", "handler", "", ["有则 clickable + ripple", "if set: clickable + ripple"]],
      ["onDelete", "() => void", "", ["删除叉", "delete ×"]],
      ["icon", "ReactNode", "", ["左侧图标", "left icon"]],
    ],
    code: (p) => emit("Chip", { variant: p.variant, size: p.size, color: p.color === "default" ? undefined : p.color }, p.children),
    Preview: ({ p }) => (
      <Chip variant={p.variant} size={p.size} color={p.color} onDelete={p.deletable ? () => {} : undefined}>
        {p.children}
      </Chip>
    ),
  },
  divider: {
    file: "divider.tsx",
    defaults: { children: "middle" },
    controls: [{ name: "children", kind: "text" }],
    props: [
      ["orientation", '"horizontal" | "vertical"', ""],
      ["children", "ReactNode", "", ["有则中间文字、两边线", "text in the middle, lines on both sides"]],
      ["flexItem", "boolean", "", ["垂直时随 flex 拉伸", "stretch with flex when vertical"]],
    ],
    code: (p) => (p.children ? `<Divider>${p.children}</Divider>` : `<Divider />`),
    Preview: ({ p }) => (
      <div className="w-64">
        <Divider>{p.children || undefined}</Divider>
      </div>
    ),
  },
  icons: {
    file: "svg-icon.tsx",
    defaults: { color: "primary", fontSize: "medium" },
    controls: [
      { name: "color", kind: "select", options: ["inherit", "primary", "secondary", "error", "action", "disabled"] },
      { name: "fontSize", kind: "radio", options: ["inherit", "small", "medium", "large"] },
    ],
    props: [
      ["color", '"inherit" | "primary" | "secondary" | "error" | "action" | "disabled"', '"inherit"'],
      ["fontSize", '"inherit" | "small" | "medium" | "large"', '"medium"'],
      ["viewBox", "string", '"0 0 24 24"'],
    ],
    code: (p) => `<SvgIcon color="${p.color}" fontSize="${p.fontSize}">\n  <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />\n</SvgIcon>`,
    Preview: ({ p }) => (
      <SvgIcon color={p.color} fontSize={p.fontSize}>
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
      </SvgIcon>
    ),
  },
  list: {
    file: "list.tsx",
    note: [
      "List → ul。ListItem 静态行；ListItemButton 可点 + ripple。ListItemText：primary / secondary。ListItemButton 有 selected。",
      "List → ul. ListItem is a static row; ListItemButton is clickable + ripple. ListItemText: primary / secondary. ListItemButton has selected.",
    ],
    defaults: {},
    controls: [],
    props: [],
    code: () => `<List>\n  <ListItemButton selected>\n    <ListItemText primary="Inbox" />\n  </ListItemButton>\n</List>`,
    Preview: () => (
      <Paper variant="outlined" className="w-72">
        <List>
          <ListSubheader>Inbox</ListSubheader>
          <ListItem>
            <ListItemIcon>
              <IconHome />
            </ListItemIcon>
            <ListItemText primary="Home" secondary="ListItem + icon" />
          </ListItem>
          <ListItemButton selected>
            <ListItemText primary="Inbox" secondary="2 new messages" />
          </ListItemButton>
          <ListItemButton>
            <ListItemText primary="Drafts" />
          </ListItemButton>
        </List>
      </Paper>
    ),
  },
  table: {
    file: "table.tsx",
    defaults: {},
    controls: [],
    propsHead: [
      ["组件", "Component"],
      ["关键 props", "Key props"],
    ],
    props: [
      ["TableRow", "hover, selected", ""],
      ["TableCell", 'align?: "left" | "right" | "center"', ""],
      ["TableSortLabel", "active, direction, onClick", ""],
      ["TablePagination", "count, page, rowsPerPage, onPageChange", ""],
    ],
    Preview: TablePreview,
  },
  tooltip: {
    file: "tooltip.tsx",
    defaults: { title: "Close", placement: "top" },
    controls: [
      { name: "title", kind: "text" },
      { name: "placement", kind: "radio", options: ["top", "bottom", "left", "right"] },
    ],
    props: [
      ["title", "string", "", ["必填", "required"]],
      ["placement", '"top" | "bottom" | "left" | "right"', '"top"'],
      ["children", "ReactNode", "", ["触发器", "trigger"]],
    ],
    code: (p) => `<Tooltip title="${p.title}" placement="${p.placement}">\n  <IconButton aria-label="close">{icon}</IconButton>\n</Tooltip>`,
    Preview: ({ p }) => (
      <Tooltip title={p.title} placement={p.placement}>
        <IconButton aria-label="close">
          <IconClose />
        </IconButton>
      </Tooltip>
    ),
  },
  typography: {
    file: "typography.tsx",
    defaults: { variant: "h4", color: "inherit", gutterBottom: true, children: "h4. Heading" },
    controls: [
      { name: "variant", kind: "select", options: ["h1", "h2", "h3", "h4", "h5", "h6", "subtitle1", "subtitle2", "body1", "body2", "button", "caption", "overline"] },
      { name: "color", kind: "select", options: ["inherit", "primary", "secondary", "error"] },
      { name: "gutterBottom", kind: "boolean" },
      { name: "children", kind: "text" },
    ],
    props: [
      ["variant", "h1–h6 / subtitle1 / subtitle2 / body1 / body2 / button / caption / overline", '"body1"'],
      ["component", "string", "", ["按 variant 映射标签", "maps to a tag from variant"]],
      ["gutterBottom", "boolean", "", ["下边距 0.35em", "bottom margin 0.35em"]],
      ["color", '"primary" | "secondary" | "error" | "inherit"', ""],
    ],
    code: (p) => emit("Typography", { variant: p.variant, color: p.color === "inherit" ? undefined : p.color, gutterBottom: p.gutterBottom }, p.children),
    Preview: ({ p }) => (
      // h1–h6 / subtitle variants render as <div> in the demo: the docs page has its own heading
      // outline and a preview must not inject <h1>/<h4> into it. The component itself still maps
      // variant -> semantic tag by default.
      <Typography
        variant={p.variant}
        component={/^(h\d|subtitle)/.test(String(p.variant)) ? "div" : undefined}
        color={p.color}
        gutterBottom={p.gutterBottom}
      >
        {p.children}
      </Typography>
    ),
  },
};
