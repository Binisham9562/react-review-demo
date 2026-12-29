# React review demo

A small React app for testing repo-aware PR reviews with ts-morph and PR-Agent.

- `src/components/Table.jsx` is shared by `Orders.jsx` and `Users.jsx`.
- `src/hooks/index.js` is used by `Users.jsx`.

## Test

1. Add a repository secret named `GEMINI_API_KEY`.
2. On a new branch, rename the `rows` prop to `items` in `src/components/Table.jsx` only.
3. Open a pull request.

The review should say that `Orders.jsx` and `Users.jsx` still pass `rows`.
