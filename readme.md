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


This library converts data between Standard Midi File-format (SMF, ".mid") into a JSON object. 

It adheres to the the MIDI Associations' SMF specification which you can find on https://midi.org/


Supports most events and includes full typescript types.
Sysex events / multi packet events are not implemented.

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
import { generateFile, MIDIFileFormat } from "lumidi"; 

const a = document.createElement("a");
a.href = URL.createObjectURL(
    new Blob([
        generateFile({
            type: MIDIFileFormat.MultipleTracksSync,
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
import fs from "fs"
import { generateFile, MIDIFileFormat } from "lumidi";

const contents = generateFile({
        type: MIDIFileFormat.MultipleTracksSync,
        ticksPerQuarter: 480,
        tracks: [
            // ... 
            [{ type: "TrackEnd", ticks: 0 }]
        ]
    }
);

fs.writeFileSync("myMidiFile.mid", contents);
```

#### helper functions

##### isOfType(event, type): MIDIEvent 

>
> test for specific MIDI events
> type guard
>

```ts
event.text // <--- NOT OK, event.text may be undefined

if (isOfType(event, "Lyric")) {
    console.log(event.text); // <-- OK
}
```

##### singleNote(noteNumber, duration, [velocity, channel]): MIDIEvent[] 


>
> Generates a NoteOn event followed by a NoteOff event
>

```ts
singleNote(
    127,    // note number 0-127,
    480,    // duration in ticks
    127,    // velocity 0-127
    0,      // midi channel 0-15
)
```


##### setTempo(bpm): MIDIEvent 


>
> Generates a SetTempo event
>

```ts
setTempo(
    120     // tempo as bpm
)
```



