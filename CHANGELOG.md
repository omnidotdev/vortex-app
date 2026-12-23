# @omnidotdev/vortex-app

## 0.2.0

### Minor Changes

- [#163](https://github.com/omnidotdev/vortex-app/pull/163) [`5701b3a`](https://github.com/omnidotdev/vortex-app/commit/5701b3aef681b9a347a596401ae9364cdde943a3) Thanks [@coopbri](https://github.com/coopbri)! - Runs paused on a collect step now show as Waiting and keep their live updates until they finish. The collect step's timeout field also lists the units it accepts.

### Patch Changes

- [#162](https://github.com/omnidotdev/vortex-app/pull/162) [`a9f7bb4`](https://github.com/omnidotdev/vortex-app/commit/a9f7bb40acb798e166f6dab6ae295d7ea5f676df) Thanks [@coopbri](https://github.com/coopbri)! - Self-hosted installs no longer trust a client-sent `cf-connecting-ip` header for sign-in rate limits and session IPs. Set `TRUSTED_PROXY_HEADERS=cf-connecting-ip` when the app runs behind Cloudflare.

- [#164](https://github.com/omnidotdev/vortex-app/pull/164) [`e1c6fff`](https://github.com/omnidotdev/vortex-app/commit/e1c6fffa0344bba0be02b6962fd52a57d3e3b197) Thanks [@coopbri](https://github.com/coopbri)! - The landing page, app description, and workflow export no longer offer a TypeScript SDK, which is not available. Workflows export as JSON, and the landing page points to the REST and GraphQL APIs.

- [#156](https://github.com/omnidotdev/vortex-app/pull/156) [`cdd1ee2`](https://github.com/omnidotdev/vortex-app/commit/cdd1ee2816d9dd303b6bf76a3a8ee5df0748a0d1) Thanks [@coopbri](https://github.com/coopbri)! - A workspace address typed with capital letters, like /@Acme, now opens the workspace at its lowercase address.

- [#161](https://github.com/omnidotdev/vortex-app/pull/161) [`607e6f3`](https://github.com/omnidotdev/vortex-app/commit/607e6f39c8687acb26e81627fb3963fda3e23e55) Thanks [@coopbri](https://github.com/coopbri)! - Starting an integration connection now keeps the cookie that ties it to your browser, which the API requires to finish the connection.

- [#159](https://github.com/omnidotdev/vortex-app/pull/159) [`08b9c22`](https://github.com/omnidotdev/vortex-app/commit/08b9c2266cf54e1b24f2b18e69c6292b8e997c89) Thanks [@coopbri](https://github.com/coopbri)! - The Free plan now shows unlimited users, single sign-on is no longer listed, and the pricing FAQ describes what happens to your data accurately.

- [#165](https://github.com/omnidotdev/vortex-app/pull/165) [`dcea5f2`](https://github.com/omnidotdev/vortex-app/commit/dcea5f2d2b72b8f5ec71b5bb6fcfb37e26224eff) Thanks [@coopbri](https://github.com/coopbri)! - Live updates on a run's page now connect. Before, the page requested the wrong address, so a run's status and steps did not update until the page was reloaded.

- [#119](https://github.com/omnidotdev/vortex-app/pull/119) [`77afd30`](https://github.com/omnidotdev/vortex-app/commit/77afd304f908b34721d06c399fd9ebc80c3c30fa) Thanks [@coopbri](https://github.com/coopbri)! - Scrollbars are thin and muted, with the same look as every other Omni app, in light and dark.

- [#119](https://github.com/omnidotdev/vortex-app/pull/119) [`77afd30`](https://github.com/omnidotdev/vortex-app/commit/77afd304f908b34721d06c399fd9ebc80c3c30fa) Thanks [@coopbri](https://github.com/coopbri)! - Buttons, badges, dialogs, menus, dropdowns, tabs, and form fields now use the shared Omni components, so they match the rest of Omni: dialogs keep a gutter on phones and scroll when tall, and confirmations name what they act on.

  Press `?` anywhere, or pick "Keyboard shortcuts" in the command palette, to see every keyboard shortcut, including the workflow editor's. Press `b` to collapse or expand the sidebar.

## 0.1.2

### Patch Changes

- [#148](https://github.com/omnidotdev/vortex-app/pull/148) [`7c82ccf`](https://github.com/omnidotdev/vortex-app/commit/7c82ccfba20d4f8c8076277146da412fa9205963) Thanks [@coopbri](https://github.com/coopbri)! - A running workflow's live events log stays at its newest event when the window is resized, and scrolling up to read an earlier event is no longer pulled back down when new events arrive. Following new events no longer scrolls the sidebar or the page

- [#153](https://github.com/omnidotdev/vortex-app/pull/153) [`dcef714`](https://github.com/omnidotdev/vortex-app/commit/dcef714d204eb211a0ab7a1ac58da96c7087029c) Thanks [@coopbri](https://github.com/coopbri)! - Fixed the maintenance page not showing when maintenance mode is turned on.

- [#145](https://github.com/omnidotdev/vortex-app/pull/145) [`ddf6860`](https://github.com/omnidotdev/vortex-app/commit/ddf6860dd26ef87217d830e988eb5b8226399417) Thanks [@coopbri](https://github.com/coopbri)! - Signing out of Omni and back in somewhere else no longer leaves Vortex showing "Workspace not found". Vortex notices its sign-in ended and signs you back in on its own (with no prompt while your Omni sign-in is active), returning you to the same page. With several Vortex tabs open, one tab signs in and the others reload once it is done. If signing back in on its own does not work, the page offers a "Sign in again" button instead.

- [#152](https://github.com/omnidotdev/vortex-app/pull/152) [`380361b`](https://github.com/omnidotdev/vortex-app/commit/380361bcd40c53eb350f2475d6822330c98b1120) Thanks [@coopbri](https://github.com/coopbri)! - The app now serves its own robots.txt and sitemap.xml, so search engines find its public pages at their current address. The structured data in each page's head is now escaped safely.

- [#149](https://github.com/omnidotdev/vortex-app/pull/149) [`d0bb9b5`](https://github.com/omnidotdev/vortex-app/commit/d0bb9b577ae7ca9d30837cbdccc8909a35f6f334) Thanks [@coopbri](https://github.com/coopbri)! - Opening a Vortex link while signed out (a workflow or run link, say) now goes straight to sign-in and returns to that page afterwards, instead of landing on the home page.

- [#154](https://github.com/omnidotdev/vortex-app/pull/154) [`a8ac116`](https://github.com/omnidotdev/vortex-app/commit/a8ac1165a226fdd3dad4355d35673edf5a2866da) Thanks [@coopbri](https://github.com/coopbri)! - Signing in now uses your existing Omni session instead of asking for your password again. Use "Switch account" or sign out to sign in as someone else.

- [#155](https://github.com/omnidotdev/vortex-app/pull/155) [`b704dfc`](https://github.com/omnidotdev/vortex-app/commit/b704dfc7d3275df89e4298b90a65e4b887bafed8) Thanks [@coopbri](https://github.com/coopbri)! - Stay signed in when you sign in to another Omni app.

- [#151](https://github.com/omnidotdev/vortex-app/pull/151) [`8fc5eab`](https://github.com/omnidotdev/vortex-app/commit/8fc5eab1a54fe8d6824c89655d3a149607a75ae4) Thanks [@coopbri](https://github.com/coopbri)! - Updates TanStack Start to fix a cross-site scripting issue.

## 0.1.1

### Patch Changes

- [#143](https://github.com/omnidotdev/vortex-app/pull/143) [`3108616`](https://github.com/omnidotdev/vortex-app/commit/3108616853aca3d5f608760594404ac21798ff8e) Thanks [@coopbri](https://github.com/coopbri)! - Say on the pricing page that the Pro and Team free trial needs a card to start and charges nothing until it ends

## 0.1.0

### Minor Changes

- [#127](https://github.com/omnidotdev/vortex-app/pull/127) [`d389670`](https://github.com/omnidotdev/vortex-app/commit/d38967069b3f334417fe2ea6a50d98ada738c9c6) Thanks [@coopbri](https://github.com/coopbri)! - Signing in or out of Omni in another app now carries over here

- [#126](https://github.com/omnidotdev/vortex-app/pull/126) [`11ae377`](https://github.com/omnidotdev/vortex-app/commit/11ae377d031d8087dca415104ed9504d823181f0) Thanks [@coopbri](https://github.com/coopbri)! - Links from Vortex to your Omni account (Manage account, workspaces, Upgrade, Manage billing) now open it as the same account you use in Vortex, even when another account is signed in on the browser

- [#116](https://github.com/omnidotdev/vortex-app/pull/116) [`614e3a9`](https://github.com/omnidotdev/vortex-app/commit/614e3a953d52055b56fb1b6d1833fbaa960ff985) Thanks [@coopbri](https://github.com/coopbri)! - AI Agent steps now let you pick a provider and model. Synapse is the default and uses your workspace's Synapse key; choose OpenAI, Anthropic, or another provider to use that provider's key instead.

- [#125](https://github.com/omnidotdev/vortex-app/pull/125) [`65c0cf9`](https://github.com/omnidotdev/vortex-app/commit/65c0cf9665a167351edfb64b474ef1698b1f96e2) Thanks [@coopbri](https://github.com/coopbri)! - Add a workspace switcher to the sidebar, in place of the workspace's name above its navigation. Choosing another workspace keeps you on the same page there (workflows, events, members, settings), or opens the list a single workflow or integration sits in. The menu also lists all workspaces and links to the account hub to create and manage them.

### Patch Changes

- [#138](https://github.com/omnidotdev/vortex-app/pull/138) [`b56a275`](https://github.com/omnidotdev/vortex-app/commit/b56a275caee636b288c405a52e7c782293519a6f) Thanks [@coopbri](https://github.com/coopbri)! - Workspace API keys in settings now load, create, and revoke. Every request was sent to an identity route that does not exist, so the list always came back empty and creating or revoking a key failed

- [#135](https://github.com/omnidotdev/vortex-app/pull/135) [`8d48762`](https://github.com/omnidotdev/vortex-app/commit/8d48762c30bf17332b3741abc525fced42f50d5d) Thanks [@coopbri](https://github.com/coopbri)! - Workspace settings no longer flash "No API keys yet" before your API keys load; the list shows a loading state until they arrive

- [#130](https://github.com/omnidotdev/vortex-app/pull/130) [`5d43ec7`](https://github.com/omnidotdev/vortex-app/commit/5d43ec7223f248b791253cd3060771fe42355ea0) Thanks [@coopbri](https://github.com/coopbri)! - A tab left open across an update now moves onto the latest version: coming back to an idle tab reloads it, and while something would be lost (typed text, a running request, or an open dialog) a "Vortex has been updated" notice offers a Reload button. A page that hits a file removed by an update reloads once instead of showing an error

- [#142](https://github.com/omnidotdev/vortex-app/pull/142) [`f8624d3`](https://github.com/omnidotdev/vortex-app/commit/f8624d3be7919acfa3528c429b727a6fbd7a5995) Thanks [@coopbri](https://github.com/coopbri)! - The "has been updated" notice no longer appears when nothing you use changed, and Reload always lands on the new version

- [#132](https://github.com/omnidotdev/vortex-app/pull/132) [`d864668`](https://github.com/omnidotdev/vortex-app/commit/d864668418ac852b90af43a3877a92a54c9611e0) Thanks [@coopbri](https://github.com/coopbri)! - The favicon, app icons, and the logo in the header, sidebar, and footer now use the current Vortex logo.

- [#110](https://github.com/omnidotdev/vortex-app/pull/110) [`0702eda`](https://github.com/omnidotdev/vortex-app/commit/0702eda9e2f728dbe0d0d73366353e92b7f8d2d1) Thanks [@coopbri](https://github.com/coopbri)! - The Anthropic model picker, demo workflow, and examples now use the current Claude 5.5 models.

- [#139](https://github.com/omnidotdev/vortex-app/pull/139) [`5ae07d8`](https://github.com/omnidotdev/vortex-app/commit/5ae07d8b85087a7d3b8d20689e82b7c90ffe66e2) Thanks [@coopbri](https://github.com/coopbri)! - The query cost check in CI now prices every GraphQL operation the way vortex-api does (at the rows each list reads, at most 100 per page), against its new limit.

- [#129](https://github.com/omnidotdev/vortex-app/pull/129) [`879ecc3`](https://github.com/omnidotdev/vortex-app/commit/879ecc3affa43cce1438d8b3d791eb6940c7d13a) Thanks [@coopbri](https://github.com/coopbri)! - Connect with OAuth works again from the integration dialog. The dialog now requests the provider sign-in link with your session and then opens it, returns you to the page you started from, and explains when your plan's connected-account limit has been reached

- [#136](https://github.com/omnidotdev/vortex-app/pull/136) [`674bf15`](https://github.com/omnidotdev/vortex-app/commit/674bf15c975559a731c790d38ab99315848ebae4) Thanks [@coopbri](https://github.com/coopbri)! - The share image now gets a new URL whenever it changes, so link previews on Threads, X, LinkedIn, and chat apps show the current image instead of a cached one

- [#112](https://github.com/omnidotdev/vortex-app/pull/112) [`452fd2c`](https://github.com/omnidotdev/vortex-app/commit/452fd2c794a9288b11912171fa2faf10ffcd0615) Thanks [@coopbri](https://github.com/coopbri)! - Buy and manage plans on the Omni account hub. A paid plan on the pricing page now opens the hub's confirm step for that plan and the workspace you pick (or lets the hub ask when you have none yet), and Manage Billing in a workspace's settings opens plan management on the hub; both come back to Vortex. The in-app checkout and billing portal are removed.

- [#129](https://github.com/omnidotdev/vortex-app/pull/129) [`879ecc3`](https://github.com/omnidotdev/vortex-app/commit/879ecc3affa43cce1438d8b3d791eb6940c7d13a) Thanks [@coopbri](https://github.com/coopbri)! - The pricing page no longer shows an Enterprise tier, so it lists only the Free, Pro, and Team plans that are actually offered

- [#117](https://github.com/omnidotdev/vortex-app/pull/117) [`38a27b2`](https://github.com/omnidotdev/vortex-app/commit/38a27b23cce8accae9f0a394828579573db9643d) Thanks [@coopbri](https://github.com/coopbri)! - Stop writing users' email addresses to the logs: a failed sign-in token check logs only the error message, not the user's email and name, by moving to `@omnidotdev/providers` v0.2.0.

- [#115](https://github.com/omnidotdev/vortex-app/pull/115) [`c0782bc`](https://github.com/omnidotdev/vortex-app/commit/c0782bce01c6f4fb87553d5d62d6a56ec5ce9e1f) Thanks [@coopbri](https://github.com/coopbri)! - Fix pages failing to load (HTTP 431) for accounts that belong to many workspaces

- [#122](https://github.com/omnidotdev/vortex-app/pull/122) [`5bcfe3d`](https://github.com/omnidotdev/vortex-app/commit/5bcfe3d4ada5b6047b885229b4fd132d44c262bd) Thanks [@coopbri](https://github.com/coopbri)! - Sign-in session data sent to the browser no longer includes the session token

- [#131](https://github.com/omnidotdev/vortex-app/pull/131) [`29d09b9`](https://github.com/omnidotdev/vortex-app/commit/29d09b9d8f17e54ea55b526cd21da1514105e401) Thanks [@coopbri](https://github.com/coopbri)! - The "Ask ChatGPT" model picker drops the retired `gpt-4`, `gpt-4-turbo`, and `gpt-3.5-turbo` and offers their documented replacements, `gpt-5.6-sol` and `gpt-5.6-terra`.

- [#134](https://github.com/omnidotdev/vortex-app/pull/134) [`3e8cc3b`](https://github.com/omnidotdev/vortex-app/commit/3e8cc3ba7569da21eaf66222c3e53b2d87c922ac) Thanks [@coopbri](https://github.com/coopbri)! - Show integration icons from Vortex itself instead of third-party icon hosts, which had stopped serving some of them

- [#124](https://github.com/omnidotdev/vortex-app/pull/124) [`76ac2b3`](https://github.com/omnidotdev/vortex-app/commit/76ac2b3e54ea44eb645fa9123c87848bb5a567d1) Thanks [@coopbri](https://github.com/coopbri)! - Your sign-in token now stays out of reach of scripts running on the page, so the session read from the browser no longer carries it

- [#128](https://github.com/omnidotdev/vortex-app/pull/128) [`5a6c0a1`](https://github.com/omnidotdev/vortex-app/commit/5a6c0a1e687557d5f4116f5db3f20d3ce1cfd956) Thanks [@coopbri](https://github.com/coopbri)! - The sign-in buttons on the workspaces page and the pricing cards now start sign-in. They did nothing before, because they looked for server-only configuration in the browser

- [#114](https://github.com/omnidotdev/vortex-app/pull/114) [`082a33c`](https://github.com/omnidotdev/vortex-app/commit/082a33c0b49a314d94da90a1fec4e147d4d24a9c) Thanks [@coopbri](https://github.com/coopbri)! - Scrollable panels (run history, run details, node settings, node picker, version history, integrations, debug pane) now use the shared Omni scroll area, and the live event log on a running workflow can now be scrolled

- [#133](https://github.com/omnidotdev/vortex-app/pull/133) [`ede3550`](https://github.com/omnidotdev/vortex-app/commit/ede3550e1020a2623e122fd5afe2123a0fa7b8c5) Thanks [@coopbri](https://github.com/coopbri)! - Picking a workspace for a plan on the pricing page now shows its logo, name, Personal badge and handle, like the workspace switcher, and the workspaces page shows the Personal badge and handle under each name. On a phone the menu drawer scrolls itself instead of the page behind it, the page stays put while the drawer or debug console is open, and the desktop sidebar scrolls when its navigation is taller than the window.

- [#140](https://github.com/omnidotdev/vortex-app/pull/140) [`ce9ce52`](https://github.com/omnidotdev/vortex-app/commit/ce9ce52d8605d154c103534752ee3958c4227f69) Thanks [@coopbri](https://github.com/coopbri)! - Yearly plans now cost 10 months of the monthly price (2 months free). Existing yearly subscriptions keep their current price
