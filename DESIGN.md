# Design

A technical manual: sober, left-aligned, read rather than admired. The values below are the CSS variables of `src/styles/global.css`.

## Color

One accent, derived from the blue of the companion icon (`#3D6FD9`). The theme follows the system.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--bg` | `#fbfbfa` | `#14171b` | Page |
| `--surface` | `#f1f2f3` | `#1c2026` | Code, table headers |
| `--text` | `#1b1f24` | `#e4e7eb` | Text |
| `--muted` | `#565e68` | `#a0a8b2` | Captions, secondary text |
| `--rule` | `#d6d9dd` | `#2f353c` | Rules and borders |
| `--accent` | `#2b5bc4` | `#8fb0f5` | Links, main button, reversed address |

Text contrast is at least 4.5:1.

## Typography

- Source Sans 3 for text (400, 600), Source Code Pro for code. Both are served by the site itself.
- Sizes: 14, 15 (code), 17 (body), 21, 28, and 36 to 52 for the title of the home page.
- Lines of 70 characters at most.

## Layout

- Spacing in multiples of 8px, content 1080px wide.
- Sections are separated by a 1px rule. No cards, no shadows, no gradients. Radius: 4px.
- Tables for comparisons. A single column under 860px.

## Images

Real screenshots only, with simulated computers, in light and dark versions. No illustrations, no emoji.
