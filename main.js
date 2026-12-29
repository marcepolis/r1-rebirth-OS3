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
