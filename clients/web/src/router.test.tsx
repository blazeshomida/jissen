import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import { routeTree } from "@/router";

async function render(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  return renderToStaticMarkup(<RouterProvider router={router} />);
}

describe("router", () => {
  it("renders Home at the root path", async () => {
    const markup = await render("/");

    expect(markup).toContain("<h1");
    expect(markup).toContain("Jissen");
  });
});
