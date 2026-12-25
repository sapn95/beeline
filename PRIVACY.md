# Privacy Policy — Beeline (Fast App Launcher)

**Effective date:** 25 December 2026

Beeline is a browser extension that lets you search and open your own
Microsoft My Apps / Microsoft Entra single sign-on applications from a fast,
keyboard-driven popup. This policy explains exactly what data Beeline handles
and what it does **not** do.

## Summary

- Beeline stores your data **locally in your browser**. It does **not** send any
  of your data to the developer or to any third party. The one thing it loads
  from the network is the logo of an imported app, see
  [Where the data is stored](#where-the-data-is-stored).
- There is **no analytics, no telemetry, no tracking, and no advertising**.
- Beeline **never** handles your passwords, credentials, or any authentication
  data. Apps open through their normal single sign-on flow.

## What data Beeline handles

Beeline stores, only on your device:

1. **Your app list** — the names and URLs of the apps you add manually or
   import, and for an imported app the address of its logo. When you choose
   **Import from My Apps**, Beeline opens `myapplications.microsoft.com` in a
   window of its own and reads the app tiles there (website content) so it can
   add them to your launcher. Once you have given it access to that page, which
   it asks for when you first import, it also reads the tiles **by itself**:
   whenever you open My Apps, and every six hours, unless you change that, from
   a My Apps tab that is still open. Each of the two can be switched off in the
   settings. Beeline reads no other site.
2. **Your preferences** — small settings such as "open in a new tab" and
   "close after launching."
3. **Local usage counts** — how often and how recently you launch each app or
   bookmark, used only to rank your results so what you use most appears first.
4. **From your bookmarks, only that usage count.** If you switch on the optional
   _"Also search this browser's bookmarks"_ setting, Beeline reads your
   bookmarks from the browser **while the launcher popup is open**, purely to
   show matching ones in the result list. The bookmarks themselves are **not
   stored** by Beeline, not copied into your app list, and not sent anywhere.
   The count of a bookmark you launch is kept under a code computed from its
   address, not under the address itself. Switching the setting off (or revoking
   the permission in your browser's extension settings) stops the reading
   immediately.

Beeline does **not** collect personally identifiable information, health data,
financial or payment data, authentication data, personal communications,
location, or your web browsing history.

## Where the data is stored

- The app list and usage counts are stored in `chrome.storage.local`.
- A few small settings are stored in `chrome.storage.sync`.

This data stays within your browser. If you have **Chrome Sync** enabled,
Chrome itself may synchronise the `chrome.storage.sync` settings across your
signed-in devices via your Google Account. That synchronisation is performed by
Google under Google's own privacy policy; the Beeline developer has no access to
it. In Firefox, **Firefox Sync** can do the same through your Mozilla account,
under Mozilla's privacy policy.

The logo of an imported app is not stored, only its address. The popup loads the
picture from the host My Apps served it from when it shows that app, so that host
sees the request, as it does for any picture on a web page. An app list imported
from a JSON file can carry such addresses too: import only a file you trust.

## Permissions and why they are used

- **storage** — to save your app list, preferences, and local usage counts.
- **scripting** — used only to read the app tiles from your My Apps tab (when
  you import, and when Beeline syncs by itself, as you visit My Apps or on its
  timer). A small function bundled inside the extension is injected for this; no
  remotely-hosted code is ever loaded or executed.
- **alarms** — to schedule a periodic background check that refreshes the list
  from an already-open My Apps tab.
- **search** — only used if you enable the "web" fallback: it runs your typed
  query in your browser's default search engine when no app matches.
- **favicon** _(Chrome only; the Firefox build ships without it)_ — to show each entry's site icon in the launcher. It reads the
  icon your browser has **already cached locally** for a page you have visited.
  No network request is made, no page is read, and nothing is transmitted. Only
  entries that carry no icon of their own (bookmarks, apps whose tenant uploaded
  no logo, apps you added by hand) are looked up this way.
- **Host access to `https://myapplications.microsoft.com/*`** — an _optional_
  permission, requested the first time you import, and used solely to read your
  own app tiles from that page (on import and on auto-sync).
- **bookmarks** — an _optional_ permission, requested only when you switch on
  "Also search this browser's bookmarks", and used solely to list matching
  bookmarks in the launcher popup. Switching the setting off gives the
  permission back. No bookmark is stored or transmitted; only the usage count of
  one you launch is kept, as described above.
- **contextualIdentities** _(Firefox only)_ — to read the **names and colours**
  of your containers, so an app can say which one it belongs to and be opened
  there. Firefox offers no optional form of this permission, which is why it is
  requested up front. It reads nothing else: not what is in a container, not
  what you do in one.
- **cookies** _(Firefox only)_ — an _optional_ permission, requested the first
  time you choose a container. Despite the name, Beeline never reads or writes a
  cookie: this permission is simply what makes Firefox honour "open this tab in
  that container" (`cookieStoreId`) at all. Without it a container-pinned app
  would silently open in the ordinary context.

## Data sharing

Beeline does not sell, transfer, or share your data with any third party. Your
data is not used for any purpose other than providing the launcher, and is never
used for creditworthiness or lending purposes.

## Removing your data

Removing apps in the options page deletes them from storage. An app that My Apps
still lists is added again the next time Beeline reads that page, unless you
switch the automatic reading off. The usage counts of removed apps, and of
bookmarks you launched, stay until you uninstall the extension. Uninstalling it
removes all data Beeline stored on your device.

## Changes

If this policy changes, the updated version will be published in this file in the
project repository, with a new effective date.

## Contact

Questions or concerns: please open an issue at
<https://github.com/sapn95/beeline/issues>, or use the publisher contact
email shown on the extension's Chrome Web Store listing.
