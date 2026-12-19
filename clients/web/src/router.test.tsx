import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import { routeTree } from "@/router";
import { apps, defaultHomeShortcuts } from "@/shell/registry";

async function render(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  return { markup: renderToStaticMarkup(<RouterProvider router={router} />), router };
}

describe("router", () => {
  it("renders Home with the default shortcuts", async () => {
    const { markup } = await render("/");

    expect(markup).toContain("Jissen</h1>");
    for (const id of defaultHomeShortcuts) {
      const app = apps.find((candidate) => candidate.id === id);
      expect(markup).toContain(`href="${app?.to}"`);
    }
  });

  it("renders every app's entry screen", async () => {
    const screens = await Promise.all(apps.map(async (app) => (await render(app.to)).markup));
    for (const [index, app] of apps.entries()) {
      expect(screens[index]).toContain(`${app.label}</h1>`);
    }
  });

  it("renders a not-found screen for unknown paths", async () => {
    const { markup } = await render("/does-not-exist");

    expect(markup).toContain("Page not found");
  });
});

describe("accounts", () => {
  it("renders the list and a detail screen", async () => {
    expect((await render("/accounts")).markup).toContain("Evaluation 50K");
    const { markup } = await render("/accounts/demo-02");
    expect(markup).toContain("Funded 100K</h1>");
    expect(markup).toContain("$100,875.00");
    expect(markup).toContain('href="/accounts"');
  });

  it("renders an account not-found screen for unknown ids", async () => {
    const { markup } = await render("/accounts/missing");
    expect(markup).toContain("Account not found");
  });
});

describe("app registry", () => {
  it("has unique ids", () => {
    const ids = apps.map((app) => app.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(apps.map((app) => [app.id, app] as const))("%s entry route resolves", async (_, app) => {
    const { router, markup } = await render(app.to);

    expect(router.state.location.pathname).toBe(app.to);
    expect(markup).toContain(`${app.label}</h1>`);
    expect(markup).not.toContain("Page not found");
  });
});
