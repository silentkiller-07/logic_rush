# Contributing to Logic Rush

Thank you for your interest in contributing to **Logic Rush**!

## How to Contribute

1. **Fork the repository** on GitHub and clone your fork locally.
2. **Create a new branch** from `main` for your work:
   - Feature: `git checkout -b feat/your-feature-name`
   - Bug fix: `git checkout -b fix/your-bug-fix`
   - Docs/chore: `git checkout -b docs/your-update`
3. **Set up your local environment** by following the instructions in [README.md](README.md) (be sure to copy `.env.example` to `.env` and never commit `.env`).
4. **Make your changes** following the existing code style and TypeScript conventions.
5. **Verify locally** before pushing:
   ```bash
   npm run lint
   npm run build
   ```
6. **Commit your changes** with clear, descriptive commit messages (e.g., `feat: add keyboard shortcut for level reset`).
7. **Open a Pull Request** against `main` using the PR template.

## Reporting Bugs or Suggesting Features

- Check existing [Issues](https://github.com/silentkiller/logic_rush/issues) first to avoid duplicates.
- Use the provided **Bug Report** or **Feature Request** issue templates.
- Include clear steps to reproduce, expected behavior, and screenshots if applicable.

## Code of Conduct

Please note that this project is released with a [Contributor Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to abide by its terms.
