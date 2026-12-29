# Change Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/) and this
project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased]

### Added

- Validate `config.json` when the plugin starts. If the file is missing or
  invalid, the plugin doesn't load and the browser console shows the reason.
- Log the plugin name, version, git hash and build date on startup, and include
  the same information in a `version.json` file in the build output.
- Prefix the plugin logs and errors with the plugin name to identify them in the
  browser console.
- Tests with Vitest.
- GitHub Actions workflows to check pull requests and to publish a release with
  the packaged plugin when a version tag is pushed.
- npm scripts `test`, `format` and `format:check`.
- `AGENTS.md` file with guidance for coding agents.
- Document logging, tests, configuration checks and npm scripts in the README
  file.

### Changed

- Rename the package and the plugin ID from `plugin-collaboard` to
  `webapp3-plugin-collaboard`.
- Use the major version of `package.json` as the plugin version.
- Replace the deprecated `participantJoined` and `participantLeft` events with
  `participantsActivities`.
- Update dependencies, including `@pexip/plugin-api` to 22.4.1, Vite to 8 and
  TypeScript to 6.
- Require Node.js 22.19 or later in version 22, 24, or 26 and later, and npm 10
  or later.
- Type-check the project as part of `npm run build`.
- Include a hash in the file name of the built entry script.
- Make the development server fail if `VITE_DEV_SERVER_PORT` is invalid or the
  port is already in use.
- Set the package license to Apache-2.0 and the author to Pexip AS.

### Removed

- `pino` dependency, replaced by a logger based on the browser console.

### Fixed

- Encode the parameters of the OAuth authorization URL, so redirect URIs that
  contain query parameters are preserved.
- Wait for a prompt to be removed before showing the next one, and avoid
  removing the same prompt twice.

## [1.0.4] - 2026-02-12

### Fixed

- Implement OTP regeneration for the "Manage Whiteboard" action by triggering a
  button state update on click.

## [1.0.3] - 2026-02-06

### Fixed

- Auto-login with OTP when opening the pop-up to manage whiteboards.
- Close form and prompts when the user is disconnected from the conference.
- Avoid showing a toast message indicating that the whiteboard is selected and
  undefined when the user closes the form.

## [1.0.2] - 2025-06-03

### Changed

- Update dependencies.
- Document sandbox values in the README file.

### Fixed

- Convert projectId from number to string to avoid problems with the Collaboard
  API and the select inputs.

## [1.0.1] - 2025-05-08

### Added

- Refresh token.
- Create a one-time-token when opening the popup.

### Changed

- Change invitation link from `/acceptProjectInvitation` to `/share`.

### Fixed

- Icon colors.

### Security

- Update dependencies to fix vulnerabilities.

## [1.0.0] - 2024-11-14

### Added

- First version of the plugin for Collaboard.
