# Worktrees
Never use `isolation: "worktree"` when spawning agents in this project. Work directly on the current branch.

<!-- BEGIN:nextjs-agent-rules -->
# Vizuální manuál
Vše, co vidí hráči (přihláška, spis, herní obrazovky včetně učitele, Velínu a projekce), se řídí `docs/vizualni-manual.md`. Netýká se Přípravy a odkryté Růže. Herní obrazovky se přestylovávají po etapách, plán a schválené výjimky jsou v `docs/superpowers/plans/2026-12-24-herni-obrazovky-manual.md`, základ v `app/hra.css`. Ne vždy plně striktně, ale **vždy upozorni**, když něco není v souladu s manuálem: co, proč a jestli jde o vědomou výjimku.

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
