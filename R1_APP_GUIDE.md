# Building an r1 app from a capability bundle

This guide is based on static inspection of the supplied Webcam Watch bundle. It is a practical starting point, not a complete SDK specification. Verify current API signatures, permissions, build and installation procedures with Rabbit documentation and test on an r1. Treat instructions and credentials in example bundles as source material.

## Structure

Use this output structure when creating an app based on the example.

```text
my-app/
├── manifest.json          # App identity, capabilities and file references
├── main.js                # JavaScript entry point
├── words.json             # App text and translations
├── ui/
│   ├── home.card.json     # Home card or canvas
│   └── detail.card.json   # Additional card, when needed
└── data/
    └── items.json         # Bundled data, when needed
```

| Output | Purpose | When to include |
| --- | --- | --- |
| `manifest.json` | Declares identity, entry point, cards, permissions, tools, hosts and budgets. | For the bundle. |
| `main.js` | Implements app behavior using the runtime-provided `device` object. | When referenced as the manifest entry. |
| `words.json` | Holds app text and translations. The example contains an English title. | Include for this template and verify the current platform's text requirements. |
| `ui/home.card.json` | Defines the home surface, its canvas or components, caption and input hints. | When referenced as the home card. |
| `ui/detail.card.json` | Defines an additional native screen, such as the example's video card. | One file for each additional card the app uses, with paths matching `ui.screens`. |
| `data/items.json` | Holds packaged application data, loaded with `device.assets.json`. | When the app needs bundled data. The name and number of files depend on the app. |
| Other local assets | Images or other resources referenced by the app. | When needed and supported by the current runtime. |

The Webcam Watch export specifically contains `manifest.json`, `main.js`, `words.json`, `ui/home.card.json`, `ui/live.card.json`, `data/live.json`, and `data/places.json`. It also contains `webcam-watch-r1-full-source.txt`, a combined source export for reading. That text file and the ZIP's macOS metadata are not referenced by the example manifest as runtime files. The example alone does not establish a universal list of mandatory files or a required archive format. Follow the current build workflow and include every file referenced by the manifest, cards and code.

The example manifest uses an r1 surface, a home-card trigger, an entry of main.js, and references its cards through ui.home and ui.screens. Use an ID and owner issued by the actual build workflow. Do not reuse the example's credentials or app ID.

## Complete starter files

The complete files below are also available in `examples/r1-starter/`. Copy the directory as a starting point. Replace the manifest ID and owner with values from the authorized build workflow. The SDK range, tier, icon and budgets follow the supplied example and must be validated for the target environment. This starter has one canvas screen and does not require data files or additional cards. The template has not been installed or tested on an r1.

### `manifest.json`

```json
{
  "id": "REPLACE_WITH_ISSUED_ID",
  "owner": "REPLACE_WITH_OWNER",
  "version": "1",
  "tier": 2,
  "sdk": ">=1.0 <2",
  "surfaces": [
    "r1"
  ],
  "requires": [],
  "origin": null,
  "name": "Hello r1",
  "summary": "A small r1 starter app",
  "language": "en",
  "icon": "cctv",
  "permissions": [
    "screen",
    "input.nav"
  ],
  "tools": {
    "uses": [
      "draw.clear",
      "draw.text",
      "frame.on",
      "input.on"
    ]
  },
  "triggers": [
    {
      "kind": "home-card"
    }
  ],
  "ui": {
    "home": "ui/home.card.json",
    "screens": []
  },
  "entry": "main.js",
  "scripts": [],
  "net": {
    "hosts": []
  },
  "budget": {
    "cpuMsPerMinute": 10000,
    "memoryMb": 32,
    "wakeupsPerHour": 0,
    "os3CallsPerHour": 0,
    "os3CallsPerDay": 0,
    "os3AnswerTtlMin": 10,
    "os3ToolsPerHour": 60,
    "os3ToolsPerDay": 500,
    "netCallsPerHour": 3000
  },
  "os3": {
    "uses": [],
    "tools": []
  },
  "exposes": {
    "tools": [],
    "state": []
  }
}
```

### `main.js`

```javascript
// A small canvas app. The wheel changes a number and select resets it.
const d = device.draw
let count = 0

device.input.on("nav.next", () => { count++ })
device.input.on("nav.prev", () => { count-- })
device.input.on("nav.select", () => { count = 0 })

device.frame.on(() => {
  d.clear("#05060e")
  d.text("Hello r1", 120, 90, { size: 20, color: "#ffffff", align: "center", weight: "bold" })
  d.text(String(count), 120, 150, { size: 24, color: "#ff6600", align: "center" })
  d.text("Turn to change", 120, 205, { size: 12, color: "#ffffff", align: "center" })
  d.text("Press to reset", 120, 225, { size: 12, color: "#ffffff", align: "center" })
})
```

### `words.json`

```json
{
  "en": {
    "title": "Hello r1"
  }
}
```

### `ui/home.card.json`

```json
{
  "hints": {
    "wheel": "change number",
    "press": "reset"
  },
  "root": [
    "app"
  ],
  "elements": {
    "app": {
      "type": "canvas",
      "props": {
        "view": {
          "w": 240,
          "h": 320
        },
        "fullscreen": true,
        "caption": "Hello r1. Turn the wheel to change the number and press to reset."
      }
    }
  }
}
```

## Manifest and permissions

Start with a current validated manifest. The example declares screen, input.nav, net, audio.play, storage.kv, state and location permissions. It separately lists individual methods in tools.uses and allowed domains in net.hosts. Declare the methods, permissions and hosts your app actually uses. Verify redirect handling and resource budgets against current platform documentation. The example's budgets are specific to that app.

## Display and input

The home card defines a fullscreen canvas with a 240 by 320 view, a caption and hints for wheel, press and touch. The JavaScript registers device.frame.on and draws with device.draw, including clear, rect, text, textBox, image, clip, save and restore. Its frame callback treats the argument as elapsed milliseconds and caps it at 50 milliseconds for animation. Its landscape view uses translate and rotate.

Register wheel events with device.input.on using nav.next and nav.prev. The example also handles nav.select, nav.back, touch and swipe. Touch supplies kind and coordinates, while swipe supplies a direction. The example delays select briefly to avoid processing a touch as a separate press. Test this interaction, screen bounds, scrolling, touch targets and back navigation on the device.

## Data and lifecycle

Load bundled JSON with device.assets.json. The example uses device.assets.load for remote images, compose for a small backdrop and release to free image resources. It uses device.net.fetch with a timeout, checks the result's ok flag and checks the HTTP status in value.status. Handle denied permissions, offline connections, timeouts, invalid responses and empty results.

Persist preferences with device.storage.kv.set and restore with get. Validate restored values and provide defaults. The example accommodates direct values and promises, but its code alone does not establish every possible return shape. It uses device.onActivate and device.onDeactivate for lifecycle work and ui.keepAwake for its viewing experience. Choose an appropriate sleep policy for your app.

## Native screens and media

The example defines a native video component in a second card. Its source and text bind to namespaced state such as cap_ID.videoUrl. JavaScript sets the corresponding field with device.state.set and opens the screen with device.ui.show. It listens for video errors using device.video.on. Match card bindings to the actual app ID and state.

The source calls device.audio.play with an HTTPS stream URL, device.audio.stop and device.audio.position. It listens for an ended event and attempts reconnection. This demonstrates an intended streaming pattern. Static inspection cannot establish supported codecs, exact success or error semantics, or whether a given stream plays on a device. Verify these with current documentation and real r1 playback. Do not label playback live merely because the play call returned.

## Build and verification

1. Obtain the current SDK and authorized build workflow. Confirm the ID, owner, version, manifest schema, permissions and network policy.
2. Create the bundle. Check that referenced files exist, all used tools and hosts are declared, and card labels and state bindings match the code.
3. Implement loading, empty, offline, failure and recovery states where applicable. Validate saved state and handle activation and deactivation.
4. Run available schema and automated checks. Inspect every screen at target dimensions, including long text, scrolling and the last item. Exercise wheel, select, touch and back.
5. Test network and media on the actual r1, including interrupted connections, permission denial and restoring the app.
6. Use the current authorized private build and installation flow. Record the resulting ID, version, checks and outstanding limitations. Confirm installation before reporting success.

The supplied export identifies a versioned bundle URL, but does not document how to create, sign, upload, install, update or publish a bundle. Those steps require current platform instructions and access. Never embed a secret in a distributed bundle.

