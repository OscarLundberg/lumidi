import fs from "fs";
import { generateFile, isOfType, parseFile } from "lumidi"

const file = fs.readFileSync("sample.mid")
const { tracks } = parseFile(file);

for (let track of tracks) {
    for (let event of track) {
        if (isOfType(event, "Lyric")) {
            console.log(event.text)
        }
    }
}

generateFile({
    type: 1,
    ticksPerQuarter: 480,
    tracks: [
        // Tracks contain event objects
        [
            { type: "SequenceOrTrackName", ticks: 0, text: "Test" },
            { type: "SetTempo", ticks: 0, microSecondsPerQuarter: 500000 },
            { type: "TrackEnd", ticks: 0 }
        ]
    ]
}
)

