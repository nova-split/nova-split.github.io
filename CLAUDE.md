# CLAUDE.md

## Working directory

Always work in `./.tmp/` (relative to the repo root). Put scratch files,
build output, downloads, and intermediate results there, not in the repo tree
or system temp dirs. `.tmp/` is git-ignored and excluded from the Jekyll build.

## Blog posts

To write a new blog post, see the "Blog" section in `README.md` (post format, `blob/` assets, images must be WebP).

## Site pages and navigation

Menus, dropdown panels and footer links all come from `_data/navigation.yml`;
edit that file instead of the header/footer HTML. Only add a menu entry when the
destination has real content (no empty pages or `#` links). New marketing pages
use `layout: site`. Campaign pages (A/B/C) and `booking/` are standalone and do
not use the shared header/footer. Don't put internal prices or unapproved client
names/material on the site; label demo content as 編輯示範.
