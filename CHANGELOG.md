# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Entries are derived from Conventional Commits.

## [Unreleased]

### Added

- Added the `mcp-git-readonly` executable, which starts the server over stdio.
- Added read-only MCP server with git_log, git_diff and git_blame tools, argument-injection-safe refs and paths, disabled external drivers, and capped output.
- Initial project structure from the factory utility template.
