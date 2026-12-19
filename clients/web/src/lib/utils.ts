import { createCn } from "cn/config";

/**
 * `cn` with the iOS text style tokens from `src/index.css` registered as font
 * sizes, so `text-body` and a text color such as `text-muted-foreground` no longer
 * cancel each other out. The `cn` import that shadcn components use resolves here
 * through the `paths` entry in `tsconfig.app.json`.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "large-title",
            "title-1",
            "title-2",
            "title-3",
            "headline",
            "body",
            "callout",
            "subheadline",
            "footnote",
            "caption-1",
            "caption-2",
          ],
        },
      ],
    },
  },
});
