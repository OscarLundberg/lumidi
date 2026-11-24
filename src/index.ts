import { MIDIParser } from './midi-parser.js';
import { MidiFile, MIDIFileFormat } from './midi-file.js';
import { generateFile } from './midi-convert.js';
import { ChannelEvent } from './events/channel-events.js';
import { MetaEvent } from './events/meta-events.js';
import { TextEvent } from './events/text-events.js';
import { isOfType } from './events/midi-event.js';
import { setTempo, singleNote } from './helpers.js';

const parseEvent = MIDIParser.parseEvent;
const parseFile = MIDIParser.parse;

export {
  parseFile,
  parseEvent,
  generateFile,
  isOfType,
  singleNote,
  setTempo,
  MIDIFileFormat,
  type MidiFile,
  type MetaEvent,
  type ChannelEvent,
  type TextEvent
}