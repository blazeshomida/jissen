/**
 * Command palette commands. Plain TypeScript with no router or DOM imports.
 */
export interface CommandApp {
  id: string;
  label: string;
  keywords: readonly string[];
}

export type CommandAction =
  | { kind: "open"; appId: string }
  | { kind: "add"; appId: string }
  | { kind: "remove"; appId: string }
  | { kind: "move"; appId: string; offset: -1 | 1 };

export interface Command {
  id: string;
  group: "Apps" | "Home";
  label: string;
  action: CommandAction;
  /** Text matched by search, lower-cased. */
  haystack: string;
}

export function buildCommands(
  apps: readonly CommandApp[],
  shortcuts: readonly string[],
): Command[] {
  const open: Command[] = [];
  const home: Command[] = [];
  for (const app of apps) {
    const haystack = [app.label, ...app.keywords].join(" ").toLowerCase();
    open.push({
      id: `open:${app.id}`,
      group: "Apps",
      label: app.label,
      action: { kind: "open", appId: app.id },
      haystack,
    });
    const index = shortcuts.indexOf(app.id);
    if (index === -1) {
      home.push({
        id: `add:${app.id}`,
        group: "Home",
        label: `Add ${app.label} to Home`,
        action: { kind: "add", appId: app.id },
        haystack: `${haystack} add home pin`,
      });
      continue;
    }
    home.push({
      id: `remove:${app.id}`,
      group: "Home",
      label: `Remove ${app.label} from Home`,
      action: { kind: "remove", appId: app.id },
      haystack: `${haystack} remove home unpin`,
    });
    if (index > 0) {
      home.push({
        id: `move-left:${app.id}`,
        group: "Home",
        label: `Move ${app.label} left on Home`,
        action: { kind: "move", appId: app.id, offset: -1 },
        haystack: `${haystack} move left reorder home`,
      });
    }
    if (index < shortcuts.length - 1) {
      home.push({
        id: `move-right:${app.id}`,
        group: "Home",
        label: `Move ${app.label} right on Home`,
        action: { kind: "move", appId: app.id, offset: 1 },
        haystack: `${haystack} move right reorder home`,
      });
    }
  }
  return [...open, ...home];
}

/** Every whitespace-separated term must start a word in the command's label or keywords. */
export function filterCommands(commands: readonly Command[], query: string): Command[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return [...commands];
  }
  return commands.filter((command) => {
    const words = `${command.label} ${command.haystack}`.toLowerCase().split(/\s+/);
    return terms.every((term) => words.some((word) => word.startsWith(term)));
  });
}
