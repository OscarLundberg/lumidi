# lumidi

> Convert between MIDI and JSON. 
>
> ✔️ Compatible with browser and nodejs 


- [Example Usage](#example-usage)
  - [browser](#browser)
    - [parse file from input element](#parse-file-from-input-element)
    - [parse live events from midi devices](#parse-live-events-from-midi-devices)
    - [download midi file](#download-midi-file)
  - [nodejs](#nodejs)
    - [parse file from disk](#parse-file-from-disk)
    - [write file to disk](#write-file-to-disk)


This library converts data between Standard Midi File-format (SMF, ".mid") into a JSON object

It adheres to the the MIDI Associations' SMF specification which you can find on https://midi.org/

Some features are not implemented, for example sysex events / multi packet events.


## Example Usage

### browser

#### parse file from input element

```ts
import { parseFile } from "lumidi"

const file = document.createElement("input")
file.type = "file"
file.accept = ".mid,.midi"
file.addEventListener("change", async (evt) => {
    for (let f of file.files) {
        const contents = await f.bytes();
        const midi = parseFile(contents);
        console.log({ midi })
    }
});
```


#### parse live events from midi devices  

```ts
import { parseEvent } from "lumidi"

const midi = await window.navigator.requestMIDIAccess();

midi.inputs.forEach(inp => {
    inp.addEventListener("midimessage", (evt) => {
        const midi = parseEvent(evt.data)
        console.log({ midi })
    })
})
```


#### download midi file 

```ts
import { generateFile } from "lumidi"; 

const a = document.createElement("a");
a.href = URL.createObjectURL(
    new Blob([
        generateFile({
            type: 1,
            ticksPerQuarter: 480,
            tracks: [
                [
                    { type: "SequenceOrTrackName", ticks: 0, text: "My Song" },
                    { type: "SetTempo", ticks: 0, microSecondsPerQuarter: 500000 },
                    // ...
                    { type: "TrackEnd", ticks: 0 },
                ]
            ]
        })
    ])
);
a.download = "my-filename.midi"
a.click()
```


### nodejs

#### parse file from disk

```ts
import fs from "fs";
import { isOfType, parseFile } from "lumidi"

const file = fs.readFileSync("sample.mid")
const { tracks } = parseFile(file);

for (let track of tracks) {
    for (let event of track) {
        if (isOfType(event, "Lyric")) {
            console.log(event.text)
        }
    }
}
```


#### write file to disk


```ts
import { writeFileSync } from "fs"
import { generateFile } from "lumidi";

const contents = generateFile({
        type: MIDIFileFormat.MultipleTracksSync,
        ticksPerQuarter: 480,
        tracks: [
            // Tracks contain event objects
            [{ type: "TrackEnd", ticks: 0 }]
        ]
    }
);

writeFileSync("myMidiFile.mid", contents);
```

