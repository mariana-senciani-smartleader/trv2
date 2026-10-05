# StudioEditorToolbar · generated DS snapshot

Source of truth: `sml-ui/packages/components/src/StudioEditorToolbar`.
Do not edit generated JS/CSS. Rebuild with `node scripts/build-studio-toolbar.mjs`.

The installed UI library is 0.20.0; the sibling checkout is 0.10.0 with unrelated
changes. This isolated build consumes the new `previewControls` slot without
downgrading/replacing the rest of the package. It adds no local CSS override.

The generated files are committed so ordinary development/build does not require
the sibling checkout. Once the slot is released, switch the page import back to
`@smartleader/ui` and remove this snapshot and its build script.

Only `index.js`, `index.d.ts` and `style.css` belong here. An earlier build also
dropped the sibling app's `images/`, `videos/` and `assets/` folders here, 218 MB
byte-identical to `public/` and referenced by nothing. If a rebuild brings them
back, delete them before committing.
