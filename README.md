<p align="center"><img src="media/views-for-x.png" width="88" alt=""></p>

<h1 align="center">Views for X</h1>

<p align="center">See how many views a post has without opening it.</p>

<p align="center"><a href="https://github.com/vishalvinjapuri/views-for-x/releases/latest/download/views-for-x.zip"><strong>Download for Chrome ↓</strong></a> &nbsp; · &nbsp; Chrome Web Store coming soon</p>

| Before | After |
|:---:|:---:|
| ![A sample X post with likes but no views](media/before.png) | ![The same example with 128.4K views beside likes](media/after.png) |

## Install in Chrome

1. [Download the ZIP](https://github.com/vishalvinjapuri/views-for-x/releases/latest/download/views-for-x.zip) and unzip it somewhere you’ll keep it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Refresh your open X tabs. The view count appears next to likes when X supplies it.

Cloned this repository? Select the **extension** folder in step 3. No build step or API key is required.

## What you’ll see

Hover over a count for the full number. Open **Views for X** from Chrome’s extensions menu to turn on either extra metric.

- **Views per hour** divides total views by the age of the post in hours. It appears after the first minute. This is the average since publication, so it can’t tell you how fast a post is growing right now.
- **Engagement rate** divides likes, replies and reposts by views. For example, 100 interactions on 10,000 views gives 1%. X’s own analytics may include other interactions.

Narrow layouts drop the extra labels first. If a post already shows a native view count, the extension leaves it alone.

## How it works

The extension reads view counts already delivered to your browser in X timeline responses. It matches them to post IDs as you scroll. It makes no extra requests, opens no posts and sends no data anywhere. Counts refresh when X sends new data. If a count is missing, the space stays empty.

The extension runs on `https://x.com` only. Chrome’s storage permission saves the three switches locally. The post cache lives in tab memory and clears on reload. [Privacy details](PRIVACY.md)

## Troubleshooting

**No counts?** Check that the extension is enabled and allowed on x.com. Reload the tab, then scroll to newly loaded posts. X experiments with different versions of its website, so some layouts may be unsupported.

**Updating from a ZIP?** Replace the extracted files in the same folder, click the reload icon on `chrome://extensions`, then refresh X. Unpacked installs require manual updates.

## Development

To run the browser tests, use Node 22 or newer and run `npm ci`, `npm exec -- playwright install chromium`, then `npm test`. The tests load the unpacked extension in Chromium against simulated X responses. They require no X login. Run `npm run package` to build the ZIP using the system zip utility.

Independent project by [Vishal Vinjapuri](https://x.com/vishalvinjapuri). Unaffiliated with X Corp. The images use a sample post with simulated metrics.

## License

MIT for the extension and tests. The profile photo and example screenshots are demonstration assets.
