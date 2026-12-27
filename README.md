# Prescriptions

An offline-capable personal medication list for showing a pharmacist in Thailand what you want to buy. The app starts empty. It uses plain HTML, CSS and JavaScript, with no build step, accounts, analytics or backend.

## Run on Windows

Use Node.js 24 and PowerShell. There are no packages to install.

```powershell
Set-Location 'C:\GameDev\Projects\prescription-tracker'
node .\serve.mjs
```

Open [Prescriptions on this PC](http://127.0.0.1:4173/prescription-tracker/) in a current browser. Leave PowerShell open while testing and press Ctrl+C to stop the server. It serves only this PC on port 4173. Opening the HTML file directly will bypass the server and prevent normal module and service worker operation.

## Use the app

1. Tap **Add prescription** or **Admin**. Enter the medication name, dosage with units and a positive whole purchase quantity. Use **Add** for another entry.
2. Use the arrows to reorder entries and the trash button to remove one after confirmation. **Save changes** applies all edits. **Cancel** discards them, including confirmed deletions.
3. Tap rows to select prescriptions. The count on **Buy** updates and selections save immediately.
4. Tap **Buy** to show only those entries under **รายการยาที่ต้องการซื้อ**. For example, the values `Telmisartan`, `80 mg` and `60` display as **Telmisartan 80 mg 60 เม็ด**. **Back** preserves the selection.

Buy only displays the list. The app sends no order or prescription data and does no medical calculations. It displays the name and dosage you enter.

## Storage and privacy

The browser stores a version 1 JSON record in [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage). It contains IDs, names, dosages, quantities, selection flags and display order. The key includes the app path. The offline cache contains static app files only.

- Use the same device, browser profile and address to return to your list. A different address, profile or Home Screen installation can have separate storage. Enter your list in the installed app if that is where you plan to use it.
- There is no account, cloud sync, app-level encryption or backup. Anyone with access to the unlocked app can view and edit the list. Scripts on the same web origin can access its storage. Choose a host you trust.
- **Clearing website data, uninstalling the app or losing browser storage may erase your prescriptions.** Private browsing data can disappear when the session ends. Keep a separate copy of anything important.
- The app warns about unreadable data and asks before replacing it. If a write fails, check free space and browser storage permissions before retrying.

## Files

| Path | Purpose |
| --- | --- |
| `docs/index.html`, `docs/styles.css` | Main, Admin and Buy views, device themes and safe areas |
| `docs/app.js`, `docs/model.js` | Interaction, validation and local persistence |
| `docs/manifest.webmanifest`, `docs/sw.js` | Installation, versioned offline cache and updates |
| `docs/icons/`, `docs/medications.svg` | App icons and empty-list artwork |
| `serve.mjs`, `test/` | Local development server and Node tests |

## Test

Run `node --test` from the project root. The built-in tests cover validation, Thai quantity formatting, storage round trips, damaged records, the manifest and icon dimensions.

For browser testing, use a fresh profile with example data. Keep personal data out of tests and screenshots.

| Criteria | Browser check |
| --- | --- |
| AC01–05, AC14 | Add three examples, edit and reorder them, dismiss a deletion, then confirm one. Try blank fields, zero, negative and fractional quantities. Check that Cancel leaves saved entries intact and Save applies valid changes. |
| AC06–10 | Check that Buy starts disabled. Select two of three entries. Verify the count, exact Thai heading, selected lines and `เม็ด` suffix. Go back and reload. Confirm the same rows remain selected. |
| AC11, AC13 | In Chrome DevTools → Application, inspect the manifest and icons. Wait for the worker to activate and check Cache Storage. Stop the server and reload the same URL. Edit, save, reload and use Buy offline. |
| AC12 | Check all three screens at 320 px and wider in portrait and landscape. Try very long names and both color schemes. Verify no horizontal scrolling and at least 44 × 44 CSS pixels per touch target. |
| AC15 | Inspect the Network panel as you edit, select and use Buy. Expect only local static asset requests with no prescription content. |

## Deploy after owner approval

Serve the contents of `docs/` together at a stable **HTTPS** address. The iPhone installation needs a reachable HTTPS host for offline operation. Browsers allow a [local development exception for service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) on loopback. A phone cannot use the PC's loopback URL.

For [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), push the approved repository to GitHub, then open **Settings → Pages**. Choose **Deploy from a branch**, select **main** and **/docs**, and save. Open the published HTTPS project URL with its trailing slash. Another static host can serve the same folder, including at a subdirectory. Keep JavaScript and manifest MIME types correct.

The service worker preloads the full app during its first successful online installation. When changing any served file, bump the cache version in `docs/sw.js` and update its asset list as needed. Reopen online to fetch the update. Close all open app windows and tabs so the new worker can activate, then reopen. Updating replaces old app caches while leaving saved prescriptions in place.

## Install and check on iPhone

1. Open the deployed HTTPS URL in Safari. Use the [Safari Share menu](https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iph42ab2f3a7/ios) and select **Add to Home Screen**. Enable **Open as Web App** if shown, then tap **Add**.
2. Launch from the new icon while online and let the app load. Check the icon and standalone appearance. Save and select a few examples.
3. Close the app, enable Airplane Mode with Wi-Fi off and reopen from the icon. Verify the saved items, Buy and Back, offline edits, and persistence after another launch.
4. Check Thai readability, comfortable tap areas, keyboard behavior, light and dark modes, and spacing around the camera area and Home indicator in both orientations.

These device checks require a physical iPhone. Desktop browser simulation does not verify iOS installation or standalone behavior.
