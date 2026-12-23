import { CommandPalette as CommandPaletteShell } from "@omnidotdev/thornberry/command-palette";
import { ShortcutsDialog } from "@omnidotdev/thornberry/shortcuts-dialog";
import {
  GLOBAL_HOTKEYS,
  hotkeyLabel,
  useHotkey,
} from "@omnidotdev/thornberry/use-hotkeys";
import { useNavigate, useRouteContext } from "@tanstack/react-router";
import {
  CreditCard,
  HomeIcon,
  Keyboard,
  LayoutDashboard,
  MoonStar,
  Workflow,
} from "lucide-react";
import { useState } from "react";

import { useTheme } from "@/providers/ThemeProvider";

import type { CommandAction } from "@omnidotdev/thornberry/command-palette";

/** Bindings of the workflow editor's own keydown handler */
const WORKFLOW_EDITOR_SHORTCUTS = [
  {
    title: "Workflow editor",
    shortcuts: [
      { keys: "A", label: "Add a node" },
      { keys: "Mod+S", label: "Save the workflow" },
      { keys: "Mod+E", label: "Run the workflow" },
      { keys: "Mod+Shift+E", label: "Export the workflow" },
      { keys: "Mod+I", label: "Import a workflow" },
      { keys: "Delete", label: "Delete the selected node" },
      { keys: "Escape", label: "Close menus and dialogs" },
    ],
  },
];

/**
 * Global command palette (⌘/Ctrl+K). Mounted once at the app root so it works on
 * every route. Exposes top-level navigation and the theme toggle. Built on the
 * shared Thornberry palette so every Omni app shares the same behavior; this
 * wrapper only supplies Vortex's own actions. The shell owns the open state and
 * the Mod+K hotkey, so no local open state is needed here.
 */
const CommandPalette = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { session } = useRouteContext({ strict: false });

  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  // App-wide theme shortcut. A single key never fires while a form field has
  // focus, so typing in the palette input or any other field is unaffected
  useHotkey(GLOBAL_HOTKEYS.toggleTheme, toggleTheme);

  const commands: CommandAction[] = [
    {
      id: "home",
      label: "Home",
      group: "Navigation",
      icon: HomeIcon,
      onSelect: () => navigate({ to: "/" }),
    },
    {
      id: "pricing",
      label: "Pricing",
      group: "Navigation",
      icon: CreditCard,
      onSelect: () => navigate({ to: "/pricing" }),
    },
    {
      id: "demo",
      label: "Demo",
      group: "Navigation",
      icon: Workflow,
      keywords: ["playground", "canvas", "flow"],
      onSelect: () => navigate({ to: "/demo" }),
    },
    // Workspaces lives behind the authenticated app shell, so only surface it
    // to signed-in users (the route itself redirects unauthenticated visitors)
    ...(session?.user
      ? [
          {
            id: "workspaces",
            label: "Workspaces",
            group: "Navigation",
            icon: LayoutDashboard,
            keywords: ["dashboard", "org"],
            onSelect: () => navigate({ to: "/workspaces" }),
          } satisfies CommandAction,
        ]
      : []),
    {
      id: "toggle-theme",
      label:
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
      group: "Preferences",
      icon: MoonStar,
      keywords: ["theme", "dark", "light", "appearance"],
      shortcut: hotkeyLabel(GLOBAL_HOTKEYS.toggleTheme),
      onSelect: toggleTheme,
    },
    {
      id: "keyboard-shortcuts",
      label: "Keyboard shortcuts",
      group: "Preferences",
      icon: Keyboard,
      keywords: ["hotkeys", "keys", "help"],
      shortcut: hotkeyLabel(GLOBAL_HOTKEYS.showShortcuts),
      onSelect: () => setShortcutsOpen(true),
    },
  ];

  return (
    <>
      <CommandPaletteShell
        commands={commands}
        placeholder="Search actions..."
      />
      {/* `?` opens it anywhere; the palette entry opens it too */}
      <ShortcutsDialog
        globals={[
          "commandPalette",
          "showShortcuts",
          "toggleSidebar",
          "toggleTheme",
        ]}
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
        groups={WORKFLOW_EDITOR_SHORTCUTS}
      />
    </>
  );
};

export default CommandPalette;
