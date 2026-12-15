<p align="center"><img src="media/views-for-x.png" width="80" alt=""></p>
<h1 align="center">Views for X</h1>
<p align="center">Bring view counts back next to likes on your X timeline.</p>
<p align="center">
  <a href="https://github.com/vishalvinjapuri/views-for-x/releases/latest/download/views-for-x.zip"><strong>Download for Chrome (.zip)</strong></a> &nbsp; · &nbsp;
  <a href="#install-with-an-agent">Install with an agent</a> &nbsp; · &nbsp;
  <a href="#install-in-chrome">Manual install</a> &nbsp; · &nbsp;
  <a href="PRIVACY.md">Privacy</a>
</p>

| Before | After |
|:---:|:---:|
| ![X timeline post with no view count beside likes](media/before.png) | ![Same post with 128.4K views beside likes](media/after.png) |

Views for X uses the counts X already sends to your browser. It works on Home, profiles, replies, threads and other feeds with a standard post action row. It makes no extra requests. Hover over a count to see the exact number.

## Install with an agent

Copy this prompt into an agent that can manage files and control desktop Chrome. If you use multiple profiles, add the profile name to the first line.

```text
Install Views for X in the Chrome profile I use for X.
Ask which profile if it's unclear. Use my existing desktop browser.

1. Open chrome://extensions and check for Views for X first.
2. Get views-for-x.zip from the latest release at
   https://github.com/vishalvinjapuri/views-for-x/releases/latest
   Skip the download if the current version is already installed.
3. For a new install, unzip into a permanent folder such as
   Documents/Views-for-X. Confirm manifest.json is at its root.
   Enable Developer mode, click Load unpacked and select that folder.
4. For an older unpacked install, update the existing folder and click
   Reload. Preserve local edits and never load a second copy.
5. Confirm the extension is enabled. Open a fresh x.com/home tab and
   check for a visible [data-views-for-x] count next to likes.
   Leave my posts, account and other tabs untouched.
6. Report the version, install path and what you verified. If Chrome
   blocks automation, tell me the exact next click and folder to select.
```

## Install in Chrome

**Available now as an unpacked extension for desktop Chrome.** Chrome Web Store version coming soon.

![Five steps to install Views for X in desktop Chrome](media/install.gif)

1. **[Download views-for-x.zip](https://github.com/vishalvinjapuri/views-for-x/releases/latest/download/views-for-x.zip)** and unzip it. Move the extracted folder somewhere permanent, such as Documents.
2. **Open the Extensions page.** Paste `chrome://extensions` into Chrome’s address bar and press Enter.
3. **Turn on Developer mode** in the upper right, then click **Load unpacked** in the upper left.
4. **Select the extracted folder** that contains `manifest.json`. Keep that folder in place while the extension is installed.
5. **Refresh [X](https://x.com/home).** Look for the small bar chart and view count next to likes.

> **Cloned the repo or downloaded the source code?** In step 4, choose the [extension](extension) subfolder. No build step or API key required.

## Optional metrics

Click the puzzle piece in Chrome’s toolbar and choose **Views for X**. Both extras start off.

| Setting | What it shows |
| --- | --- |
| **Views per hour** | Average since publication. A two-hour-old post with 10,000 views shows 5K/h. Available after the first minute. |
| **Engagement rate** | Likes, replies and reposts divided by views. For example, 100 interactions on 10,000 views gives 1%. X Analytics may include other interactions. |

On narrow screens, the extra labels disappear first to keep the post controls accessible.

## Privacy

The extension runs only on `https://x.com`. It matches post IDs to view counts in timeline responses and keeps them in tab memory until reload. Chrome’s storage permission saves your switches locally. No data leaves your browser through this extension. [Read the privacy policy](PRIVACY.md).

## Troubleshooting

<details>
<summary><strong>Chrome can’t load the extension</strong></summary>

Unzip the download first. Open the folder and check that you can see `manifest.json` directly inside it. Select that folder in **Load unpacked**.

</details>

<details>
<summary><strong>Some or all counts are missing</strong></summary>

Check that Views for X is enabled in the Chrome profile you use for X and has access to x.com. Refresh the tab and scroll to new posts. If needed, widen the window.

The extension leaves native counts alone and skips posts when X supplies no count. Counts update when X sends new data. Some experimental layouts may be unsupported.

</details>

<details>
<summary><strong>How do I update or remove it?</strong></summary>

**Update** by extracting the [latest ZIP](https://github.com/vishalvinjapuri/views-for-x/releases/latest/download/views-for-x.zip) into the same folder. Click the reload icon on the extension card at `chrome://extensions`, then refresh X.

**Remove** by clicking **Remove** on that card. You can then delete the extracted folder.

</details>

<details>
<summary><strong>Development and testing</strong></summary>

Use Node.js 22 or newer. From the repository root, run

```sh
npm ci
npm exec -- playwright install chromium
npm test
```

Tests load the unpacked extension in Chromium using simulated X responses. No X login is required. Run `npm run package` to build the release ZIP with the system zip utility.

</details>

---

Built by [Vishal Vinjapuri](https://x.com/vishalvinjapuri). Independent of X Corp. [MIT license](LICENSE) for the extension and tests. Screenshots show an example post with simulated metrics.
