# Contributing to Vortyx

Thanks for helping build the network where play has no edges. Contributions of every size are welcome: fixing a typo, improving documentation, reporting a bug or proposing a feature.

## Ways to contribute

- **Report a bug** using the bug report template.
- **Suggest an improvement** using the feature request template.
- **Improve the docs** in [`docs/`](docs).
- **Improve the website** in [`site/`](site).

## Before you start

1. Search existing issues to avoid duplicates.
2. For larger changes, open an issue first so we can agree on the approach.
3. Read and follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Workflow

```bash
# 1. Fork the repository and clone your fork
git clone https://github.com/<you>/vortyx.git
cd vortyx

# 2. Create a branch
git checkout -b fix/short-description

# 3. Make your change and preview the site
cd site && python -m http.server 8080

# 4. Commit with a clear message
git commit -m "docs: clarify vesting schedule"

# 5. Push and open a pull request
git push origin fix/short-description
```

## Commit messages

We use short, conventional prefixes:

| Prefix | Use for |
|---|---|
| `feat:` | New features |
| `fix:` | Bug fixes |
| `docs:` | Documentation only |
| `style:` | Visual or formatting changes |
| `refactor:` | Code changes that neither fix a bug nor add a feature |
| `chore:` | Maintenance |

## Pull request checklist

- [ ] The change is focused on one topic
- [ ] The website works on desktop and mobile
- [ ] No console errors
- [ ] Documentation is updated if behaviour changed
- [ ] No secrets, API keys or private data are committed

## Style

- Plain HTML, CSS and JavaScript: no build step, no framework.
- Keep animations smooth and respect `prefers-reduced-motion`.
- Write documentation in clear, plain English.
