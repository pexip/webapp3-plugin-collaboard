# Webapp3 Plugin: Collaboard

This plugin enables the user to share whiteboard during the meetings with the
rest of the participants.

## Requirements

In order to use this plugin, you need to comply with the following requirements:

| Component      | Version |
| -------------- | ------- |
| Pexip Infinity | v36     |

## How to use

This plugin will create a new button in the interface. That will allow us to
share a whiteboard with the rest of the participants.

Once you click on the button, the first thing you will see is a button to log
in:

<div align='center'>

![Login button](./images/login-button.png)

</div>

After you click on log in, you will see a new pop up window with a panel to log
in with username/password and other social login options:

<div align='center'>

![Login pop up](./images/login.png)

</div>

Once you log in, you will see new buttons in the interface:

<div align='center'>

![Buttons](./images/buttons.png)

</div>

We have two main options to share a whiteboard:

- **Create whiteboard**: This button will create a new whiteboard and share it
  with the rest of participants.

<div align='center'>

![Create whiteboard](./images/create-whiteboard.png)

</div>

- **Open whiteboard**: This button will show a list of all available whiteboards
  and share the selected one with the rest of participants.

<div align='center'>

![Open whiteboard](./images/open-whiteboard.png)

</div>

Once the user has created or open a whiteboard, the app will show a new window
with the whiteboard:

<div align='center'>

![Whiteboard](./images/whiteboard.png)

</div>

## How to configure the branding

This plugin uses `oAuth` authentication and, to support this, we need to enable
the redirections in the `manifest.json` file:

```json
{
  "applicationConfig": {
    "handleOauthRedirects": true
    ...
  }
  ...
}
```

### Configuration requirements starting from Infinity v37

The `id` of the plugin in the manifest should be `plugin-collaboard` to support
the new Widget concept.

In addition, because of the tightened security in v37,
`"sandboxValues": ["allow-same-origin", "allow-popups", "allow-popups-to-escape-sandbox"]`
needs to be added to the plugin config in the manifest.

More information about the above change can be found here:
https://developer.pexip.com/docs/infinity/web/plugins/webapp-3/sandbox-security

Your manifest will now look something like the following.

```
{
  ...
  "plugins": [
    {
    	"id": "plugin-collaboard",
    	"src": "...",
      "sandboxValues": [
        "allow-same-origin",
        "allow-popups",
        "allow-popups-to-escape-sandbox"
      ]
    }
  ]
}
```

## How to configure the plugin

This plugin uses the `config.json` file to store the configuration. You should
create the file in the `public` folder in your are developing or in the root of
folder of your plugin, if you are creating a package.

```json
{
  "apiUrl": "<collaboard-api-url>",
  "webappUrl": "<collaboard-webapp-url>",
  "clientId": "<client_id-provisioned>",
  "redirectUri": "<redirect-uri-after-login>"
}
```

All the properties are mandatory, and `apiUrl`, `webappUrl` and `redirectUri`
should be absolute `http(s)` URLs. The plugin checks the file when it starts. If
the file is missing or invalid, the plugin won't load and the browser console
will show an error with the reason.

## Run for development

- To be able to build the plugin, you need to comply with the following versions
  or higher:

  | NodeJS   | NPM     |
  | -------- | ------- |
  | v22.19.0 | v10.0.0 |

- Create a file `.env` in the root of the project with the following content:

```env
VITE_INFINITY_TARGET=<infinity_url>
VITE_DEV_SERVER_PORT=<dev_server_port>
```

The `VITE_INFINITY_TARGET` variable is **mandatory** and should contain the URL
of the Pexip Infinity system where you want to test the plugin.

The `VITE_DEV_SERVER_PORT` variable is an optional variable used to specify the
port on which the development server will run. If not provided, it defaults to
`5173`.

You can check an example in the provided `.env.example` file.

- Install all the dependencies:

```bash
$ npm i
```

- Run the dev environment:

```bash
$ npm start
```

This opens `https://localhost:5173/webapp3/` (or the port set in
`VITE_DEV_SERVER_PORT`) in your browser. The dev server proxies Webapp3 and its
API from `VITE_INFINITY_TARGET` and serves a development branding manifest that
loads your plugin from the dev server, so no manual branding setup is needed. A
locally trusted HTTPS certificate is generated automatically with
[mkcert](https://github.com/FiloSottile/mkcert) on the first run (it may ask for
your password to install its local CA).

## Logs and errors

Webapp3 can load several plugins at the same time and all of them write to the
same browser console. To identify the logs and errors of your plugin, use the
`logger` and the `PluginError` class instead of `console` and `Error`. Both add
the plugin name defined in [`package.json`](./package.json):

For example, if the plugin is named `webapp3-plugin-example`, its logs and
errors will look like this:

```typescript
import { logger } from './logger'
import { PluginError } from './PluginError'

logger.info('Loading config')
// [webapp3-plugin-example] Loading config

logger.info('Participant joined', participant)
// [webapp3-plugin-example] Participant joined {...}

throw new PluginError('Failed to get user info')
// Uncaught webapp3-plugin-example Error: Failed to get user info
```

The prefix isn't part of the `message` of the error, so you can still display it
to the user. The logger has the methods `debug`, `info`, `warn` and `error`,
which accept multiple values like the `console` ones. However, they don't
support format specifiers such as `%s`, `%d` or `%c`, so use template literals
instead.

## Run tests

Tests use [Vitest](https://vitest.dev) and live next to the source files with
the `.test.ts` suffix:

```bash
$ npm test
```

## Build for production

To create a package, you will need to first install all the dependencies:

```bash
$ npm i
```

And now to create the package itself:

```bash
$ npm run build
```

Congrats! Your package is ready and it will be available in the `dist` folder.
The next step is to create a Webapp3 branding and copy `dist` into that
branding.

## Available npm scripts

| Script                 | Description                                                  |
| ---------------------- | ------------------------------------------------------------ |
| `npm start`            | Start the development server.                                |
| `npm test`             | Run the tests with Vitest.                                   |
| `npm run lint`         | Check the code with ESLint.                                  |
| `npm run format`       | Format files with Prettier; this modifies files in the repo. |
| `npm run format:check` | Check formatting without modifying files.                    |
| `npm run build`        | Type-check the project and create the production build.      |

If you want to know more about how to deploy your plugin in Pexip Infinity,
check our [Developer Portal](https://developer.pexip.com).
