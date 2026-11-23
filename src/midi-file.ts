import { MidiEvent } from './events/midi-event.js';

export enum MIDIFileFormat {
  SingleTrack = 0,
  MultipleTracksSync = 1,
  MultipleTracksAsync = 2,
}

export interface MidiFile {
  type: MIDIFileFormat;
  ticksPerQuarter: number;
  tracks: MidiEvent[][];
}
