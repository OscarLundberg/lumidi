import { Byte, byteToHexStr } from './helpers.js';
import { MidiFile } from "./midi-file.js";
import { MidiEvent, EventTypes } from './events/midi-event.js';

enum ChunkType {
  Header = "MThd",
  Track = "MTrk",
  Unknown = "Unknown"
}
export class MIDIParser {
  bytePointer: number;
  /**
   * While handling an event, this number should be set to the index of `data` pointing to the first byte of the current event's data, not including deltaTime
   */
  eventStartPointer: number;
  data: Byte[] | Uint8Array = [];
  fileDraft: MidiFile;
  trackDraft: MidiEvent[] = [];
  runningStatus: number;
  constructor() {
    this.bytePointer = 0;
    this.eventStartPointer = 0;
    this.runningStatus = 0;
    this.fileDraft = {
      type: 1,
      ticksPerQuarter: 0,
      tracks: [],
    }
  }

  /**
   * Read the next n bytes and return them as an array, advances the pointer
   */
  read(length: number) {
    const result = this.data.slice(this.bytePointer, this.bytePointer + length);
    this.bytePointer += length;
    return [...result] as Byte[];
  }

  /**
   * Read the next byte
   */
  nextByte() {
    const result = this.data[this.bytePointer];
    this.bytePointer++;
    return result as Byte;
  }

  /**
   * read the next n-byte word
   */
  nextWord(length: number = 2) {
    const hexStr = this.read(length).reduce((prev, cur) => prev + byteToHexStr(cur), "0x");
    let value = parseInt(hexStr);
    return value;
  }

  /**
   * Reads a variable length quantity
   */
  readVariableLengthQty(): number {
    let str = "";
    let cacheBytePointer = this.bytePointer;
    while (this.data[this.bytePointer] > 127) {
      let b = this.data[this.bytePointer].toString(2).padStart(8, "0").slice(1);
      str += b
      this.bytePointer++
    }
    str += this.data[this.bytePointer].toString(2).padStart(8, "0").slice(1);
    this.bytePointer++;
    let val = parseInt(str, 2)
    return val;
  }

  public parseData(data: Uint8Array) {
    this.data = data;
    while (this.bytePointer < this.data.length) {
      this.parseChunk();
    }
    return this.fileDraft;
  }

  public static parse(input: Uint8Array) {
    const parser = new MIDIParser();
    return parser.parseData(input);
  }


  private getChunkType() {
    let type = String.fromCharCode(...this.read(4))

    if (type === "MTrk") {
      return ChunkType.Track;
    } else if (type === "MThd") {
      return ChunkType.Header;
    } else {
      return ChunkType.Unknown;
    }
  }

  static parseEvent(buf: Uint8Array): MidiEvent;
  static parseEvent(buf: Uint8Array | null): MidiEvent | null;
  static parseEvent(buf: Uint8Array | null) {
    if(!buf) { return null; }
    const parser = new MIDIParser();
    parser.data = buf;
    // const ticks = parser.readVariableLengthQty();
    const eventTypeByte = parser.nextByte();

    const matchingEventType = Object.entries(EventTypes()).find(([key, val]) => {
      let diff = eventTypeByte - val.identifier;
      return diff >= 0 && diff < 16
    })?.[1]

    if (!matchingEventType)
      throw `Unknown event type ${byteToHexStr(eventTypeByte)}`

    return matchingEventType.parse(parser, 0);
  }

  private parseChunk() {
    let type = this.getChunkType();
    let len = this.nextWord(4);
    switch (type) {
      case ChunkType.Header:
        const type = this.nextWord();
        const noOfTracks = this.nextWord();
        const ticksPerQuarter = this.nextWord();
        this.fileDraft.type = type;
        this.fileDraft.ticksPerQuarter = ticksPerQuarter;

        break;
      case ChunkType.Track:
        let eventTypeByte = 0x00;
        while (eventTypeByte != EventTypes().TrackEnd.identifier) {
          const ticks = this.readVariableLengthQty();
          this.eventStartPointer = this.bytePointer;

          // find event type
          eventTypeByte = this.nextByte();
          if (eventTypeByte == 0xFF) {
            // Meta event
            eventTypeByte = this.nextByte();
          } else if (eventTypeByte == 0xF0 || eventTypeByte == 0x7F) {
            // sysex / multipacket event
            throw "sysex / multipacket event not implemented";
          } else if (eventTypeByte > 0x7F) {

            const matchingEvent = Object.entries(EventTypes()).find(([key, val]) => {
              let diff = eventTypeByte - val.identifier;
              return diff >= 0 && diff < 16
            })?.[1]
            if (!matchingEvent)
              throw `Unknown event type ${byteToHexStr(eventTypeByte)}`

            eventTypeByte = matchingEvent.identifier
            this.runningStatus = eventTypeByte;
          } else {
            // Running status
            eventTypeByte = this.runningStatus;
          }
          const matchingType = Object.entries(EventTypes()).find(([key, val]) => {
            return val.identifier == eventTypeByte
          });

          if (!matchingType)
            throw `Unknown event type ${eventTypeByte} at ${this.bytePointer}`;

          const [type, typeData] = matchingType;
          this.trackDraft = [...this.trackDraft, typeData.parse(this, ticks)];
        }
        this.fileDraft.tracks.push(this.trackDraft);
        this.trackDraft = [];
        break;
      default:
        this.bytePointer += len;
        break;
    }
  }
}

