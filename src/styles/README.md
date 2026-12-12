# Site styles

The site has one stylesheet entry point: `site.css`. It imports the layers below in order.

| File | Owns |
| --- | --- |
| `design/tokens.css` | Theme colors, typography, spacing, layout limits, motion curves |
| `design/base.css` | Reset, default elements, focus treatment, reduced-motion support |
| `design/layout.css` | Header, navigation, footer, shared page width and heading primitives |
| `design/components.css` | Reusable actions, project cards, article cards and grids |
| `design/pages.css` | Homepage composition, listing pages and responsive page sections |
| `design/articles.css` | Project details, blog reading layout, article backgrounds and sidebars |
| `design/galleries.css` | Media strips and the shared full-screen media viewer |

## Conventions

- Use descriptive classes for presentation, such as `.project-card__image` and `.article-header__summary`.
- Keep content and conditional rendering in Astro components.
- Keep interaction hooks in `data-*` attributes; JavaScript should not depend on presentation class names.
- Put shared colors, typefaces, spacing and dimensions in `tokens.css` instead of repeating values.
- Add responsive rules beside the component or page they affect.
- Keep body copy in the system sans-serif stack. The pixel font is reserved for display headings.
- Respect `prefers-reduced-motion` for new transitions and animations.

Avoid adding utility-class stacks or one-off global overrides. If a component needs a new visual treatment, give it a clear semantic class and define it in the layer that owns that component.
