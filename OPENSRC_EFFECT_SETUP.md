# Effect Source Setup

This project uses `opensrc` to fetch the Effect source code without manually cloning the repository yourself.

## What Happened

`opensrc` fetched the Effect repository into its global cache first:

```powershell
npx opensrc path Effect-TS/effect
```

That command resolved to a cached checkout at:

```text
C:\Users\hp\.opensrc\repos\github.com\Effect-TS\effect\main
```

After that, the cached repo was copied into this workspace so it would appear in the IDE file tree.

## Command Used To Move It Into The Workspace

```powershell
Copy-Item -LiteralPath 'C:\Users\hp\.opensrc\repos\github.com\Effect-TS\effect\main' -Destination 'C:\Users\hp\effectTodo\effect-source' -Recurse
```

That created this local folder:

```text
C:\Users\hp\effectTodo\effect-source
```

## Repeat The Process Later

If you want to fetch and place the full Effect repo into the workspace again, run these two commands from the project root:

```powershell
npx opensrc path Effect-TS/effect
Copy-Item -LiteralPath 'C:\Users\hp\.opensrc\repos\github.com\Effect-TS\effect\main' -Destination 'C:\Users\hp\effectTodo\effect-source' -Recurse
```

## Notes

- This was fetched by `opensrc`, not by running `git clone` directly in this workspace.
- The copied folder is ignored by Git through `.gitignore` with the entry `effect-source/`.
- If `effect-source/` already exists and you want a fresh copy, remove or rename the existing folder before copying again.
