// The project document: `<name>.grip/project.json`.
// Sources are immutable raw recordings; everything else is edit data on top of them.
// Every timed item is stored in SOURCE time (seconds) and mapped to output time via ./timemap.ts.
// Lengths in Style are in "units": 1 unit = min(outputWidth, outputHeight) / 1080 px,
// so preview (small canvas) and export (full size) lay out identically.

export const PROJECT_VERSION = 4

export type Rect = { x: number; y: number; w: number; h: number }
/** Normalized rect, 0..1 relative to the screen source frame. */
export type NRect = Rect

export interface VideoSource {
  file: string // relative to the bundle, e.g. "sources/screen.mp4"
  width: number // pixels
  height: number
  fps: number
  /** Backing scale factor of the captured display (2 on retina). */
  scale: number
  /** iPhone/iPad rotation changes, by source time: from t on, turn the stored frames `deg`
   *  degrees clockwise to show them upright (the file keeps its first frame's orientation). */
  rotations?: Array<{ t: number; deg: number }>
}

export interface AudioSource {
  file: string // e.g. "sources/mic.m4a"
  channels: number
  sampleRate: number
  /** The mic as "Enhance voice" plays it: cleaned, de-essed, and leveled once on device by the voice
   *  pass (electron/audio.ts), same timing, at its natural level. `chain` is the pass that made it (a
   *  newer app redoes an older one); `lufs` its speech loudness as heard, null without speech. */
  voice?: { file: string; chain: number; lufs: number | null }
}

export interface Sources {
  duration: number // seconds of source time
  screen?: VideoSource
  camera?: VideoSource & {
    matte?: string // background-removal alpha matte video, same timing as camera
    faces?: string // face track json: [{t, x, y, w, h}] normalized
  }
  mic?: AudioSource
  system?: AudioSource
  events?: string // "sources/events.jsonl"; absent for imported videos
  transcript?: string // "sources/transcript.json"; see Transcript
  imported?: boolean
  takes?: Take[] // voiceovers recorded in the editor, oldest first; deleting one from the timeline keeps it here
}

/** A still project: its screen is one image, a screenshot ("sources/screen.png"), the same at every time of a
 *  nominal STILL_DURATION. Its editor styles it without a timeline and copies or saves it as an image. */
export const isStill = (s: Sources): boolean => !!s.screen && STILL_FILE.test(s.screen.file)
export const STILL_FILE = /\.png$/i
export const STILL_DURATION = 1

/** A voiceover take: the mic recorded in the editor while the video played (electron/voiceover.ts). */
export interface Take extends AudioSource {
  id: string
  file: string // "voiceovers/<id>.m4a"
  n: number // "Voiceover <n>" on the timeline; a take recorded again keeps the number
  duration: number // seconds of audio
  transcript?: string // "voiceovers/<id>.json": its words in take seconds (Transcript)
  /** Set from its start until the editor saved its items: where all of it would land. A project that
   *  opens with it set (a crash, a window closed mid-take) gets the take placed up to where its audio
   *  ends (recoverTakes in electron/voiceover.ts). */
  pending?: Array<Pick<Voiceover, 'start' | 'end' | 'knots'>>
}

/** A slice of source time placed on the output timeline. clips[] in output order IS the time map. */
export interface Clip {
  id: string
  start: number // source seconds
  end: number // source seconds, > start
  speed: number // 1 = normal, 2 = twice as fast
  volume: number // mic (an imported video's own audio too), 0..2, 1 = unchanged
  systemVolume?: number // system audio, 0..2; absent = 1
  muted?: boolean // both tracks, keeping their volumes
  hideCursor?: boolean
  rawCursor?: boolean // no cursor smoothing in this clip
}

export type ZoomTarget = { kind: 'cursor' } | { kind: 'point'; x: number; y: number } // x,y normalized 0..1

export interface Zoom {
  id: string
  start: number // source seconds
  end: number
  level: number // 1 = no zoom, 2 = 2x
  target: ZoomTarget
  instant?: boolean // cut in/out instead of animating
  mode?: 'zoom' | 'loupe' // loupe = magnify a region in place (glass), default 'zoom'
  liquid?: boolean // loupe: the glass stretches like liquid as it moves instead of keeping its round shape
  size?: number // loupe: lens radius in units (px at 1080p), default and range in zoom's LOUPE_SIZE
  auto?: boolean // generated from clicks/typing
  enabled: boolean
}
/** Full zoom or loupe, and the loupe's size and shape. New zooms take the last one picked (settings.zoomLook). */
export type ZoomLook = Pick<Zoom, 'mode' | 'size' | 'liquid'>
/** How auto zoom shows the work (settings.autoZoomStyle): the camera moves in on it, a glass lens magnifies it
 *  where it is, or both: the camera on the work, a lens on what the camera leaves wide. */
export const AUTO_STYLES = ['camera', 'glass', 'both'] as const
export type AutoStyle = (typeof AUTO_STYLES)[number]
/** How deep auto zoom goes (settings.autoZoomStrength): the size it brings body text to, px in a 1080p export
 *  (readableLevel). Named, since nobody can tell whether 16 px or 20 px is the one they want. */
export const AUTO_STRENGTH = { subtle: 16, balanced: 20, close: 26 }
export type AutoStrength = keyof typeof AUTO_STRENGTH
/** The look auto zooms are planned in (generateAutoZooms): full zooms, lenses in a loupe look, and with `camera`
 *  both. */
export type AutoLook = ZoomLook & { camera?: boolean }
/** The look of auto zooms in `style`: the style decides the type, and a lens takes the size and Liquid last picked. */
export const autoLook = (style: AutoStyle, { size, liquid }: ZoomLook = {}): AutoLook =>
  style === 'camera' ? {} : { mode: 'loupe', ...(size ? { size } : {}), ...(liquid ? { liquid: true } : {}), ...(style === 'both' ? { camera: true } : {}) }

export type CameraLayoutKind = 'pip' | 'fullscreen' | 'hidden' | 'split'
export interface CameraLayout {
  id: string
  start: number
  end: number
  kind: CameraLayoutKind
}

export interface Mask {
  id: string
  start: number
  end: number
  kind: 'blur' | 'pixelate' | 'highlight'
  rect: NRect
}

/** Part of a take on the Voiceover lane (src/shared/voiceover.ts). `knots` map take seconds to source
 *  seconds, linear between them, both rising: recording puts one at every cut and speed change the
 *  video played through, so later cuts and speed changes cut and stretch the take like the mic. */
export interface Voiceover {
  id: string
  take: string // Take.id
  start: number // source seconds: the part that plays
  end: number
  knots: Array<[number, number]> // [take second, source second]; at a cut, two knots share a take second
  volume: number // 0..2
  muted?: boolean // plays nothing, and leaves the mic under it alone
  duck: boolean // mutes the recording's mic under it
  enhance: boolean // plays the take's voice track (Take.voice), like Enhance voice on the mic
}

export interface Point {
  x: number
  y: number
}
/** A shape drawn on a still (src/engine/overlays/annotate.ts paints it), in the image's points
 *  (px / screen.scale) from its top left. An arrow runs from a to b through the points `via`, in
 *  order, on one smooth curve. Pen points carry a stylus's pressure `p`. */
export type Shape =
  | { kind: 'arrow'; color: string; a: Point; b: Point; via?: Point[] }
  | { kind: 'rect' | 'blur'; color: string; a: Point; b: Point }
  | { kind: 'pen'; color: string; points: Array<Point & { p?: number }> }
  | { kind: 'text'; color: string; at: Point; text: string }

/** Speed-up segments derived from typing or chosen by the user are just Clips with speed != 1. */

export interface Word {
  start: number // source seconds
  end: number
  text: string
  filler?: boolean
  /** Its captionEdits key, in a transcript merged from several (spoken() in src/engine/transcript);
   *  absent: its index. */
  key?: string
}
export interface Transcript {
  language: string
  words: Word[]
}

export type Aspect = 'auto' | '16:9' | '9:16' | '4:5' | '1:1' | { w: number; h: number }

export type Background =
  | { kind: 'wallpaper'; id: string }
  | { kind: 'gradient'; stops: string[]; angle: number }
  | { kind: 'color'; color: string }
  | { kind: 'image'; file: string } // relative to bundle ("assets/bg.jpg")

export type CameraPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export interface Style {
  aspect: Aspect
  /** Crop's Fit: the output shows the whole recording in `aspect`, over the background, however tall it is. Absent: a
   *  square or tall output fills its height and follows the cursor. Counts only while the project has no crop (`isFit`). */
  fit?: boolean
  background: Background
  backgroundBlur: number // 0..1
  padding: number // units around the screen
  radius: number // units, the recording's corner radius; the inset frame's corners are this plus the inset
  /** Units of band between the screen frame's edge and the recording inside it, so content clears the
   *  rounded corners. Absent = 0. */
  inset?: number
  /** The band's color, #rrggbb. Absent = the recording's own edge, stretched out to the frame. */
  insetColor?: string
  insetOpacity?: number // 0..1, how much of the background the band covers; absent = 1
  shadow: number // 0..1
  device: 'none' | 'macbook' | 'iphone' | 'ipad'
  /** How the zoom camera moves: focused settles fast so content is readable sooner, smooth glides. */
  screenAnimation: 'focused' | 'smooth'
  motionBlur: number // 0..1, shutter length as a fraction of compose.ts SHUTTER (180° at 30 fps)
  cursor: {
    visible: boolean
    size: number // 1 = native size
    /** How much the path is smoothed: smooth glides, rapid only removes jitter, none is raw. */
    animation: 'smooth' | 'medium' | 'rapid' | 'none'
    hideIdle: boolean
    loop: boolean // return to start position at the end
    click: 'none' | 'swell' | 'wave' | 'circle' | 'focus'
    clickSound: boolean
    /** system (default) = the recorded cursor images; builtin = our vector set (arrow, pointer,
     *  I-beam; other recorded shapes stay as recorded); touch = a touch circle everywhere. */
    set?: 'system' | 'builtin' | 'touch'
  }
  camera: {
    visible?: boolean // absent = true; false hides the camera in every layout
    size: number // units, width of the PiP camera
    shape: 'circle' | 'rounded' | 'square'
    aspect: number // w/h, 1 = square
    radius: number // units, for 'rounded'
    shadow: number
    mirror: boolean
    position: CameraPosition
    inset: number // units from the output edge, independent of padding
    removeBackground: boolean
    followFace: boolean
    hideWhenSilent: boolean
    lut?: string // relative path to a .cube, or a built-in grade 'grade:<id>' (src/engine/gpu/lut.ts)
  }
  keystrokes: { visible: boolean; size: number }
  /** Ink drawn on screen while recording (the draw events in the event stream). */
  drawings: { visible: boolean }
  captions: {
    visible: boolean
    font: string
    size: number // units
    color: string
    position: 'bottom' | 'top'
    mode: 'line' | 'word'
    animation: 'appear' | 'fade' | 'slide'
  }
  autoZoom: { enabled: boolean; level: number }
}

export interface AudioMix {
  mic: { volume: number; muted: boolean; enhance: boolean } // enhance = the voice track (sources.mic.voice) at -14 LUFS
  system: { volume: number; muted: boolean }
  music?: { file: string; volume: number }
}

export interface Project {
  version: number
  name: string
  createdAt: string // ISO
  sources: Sources
  clips: Clip[]
  zooms: Zoom[]
  layouts: CameraLayout[]
  masks: Mask[]
  voiceovers: Voiceover[]
  /** The part of the screen recording the video shows; absent = all of it. */
  crop?: NRect
  /** A still's arrows, boxes, ink, text, and pixelated parts, drawn on its image in the picker or the
   *  editor, in order. The image itself stays as taken. */
  shapes?: Shape[]
  /** Caption text fixes keyed by word: a mic word's index, or "<take id>:<index>" for a voiceover's
   *  (Word.key). The transcripts themselves stay immutable. */
  captionEdits: Record<string, string>
  style: Style
  audio: AudioMix
  /** Saved playhead, in source seconds (survives cuts). */
  playhead: number
  /** Auto zooms were generated, once, on the first open after recording or import; zooms the user
   *  deletes never come back. Absent in older files = not yet (migrate fills false). */
  autoZoomed: boolean
  /** The preset (electron/presets.ts id) the style came from; the style differing from it shows as
   *  edited. Absent: none. */
  preset?: string
}

/** Caption fonts every Mac has, so a project renders the same on any machine and in export. */
export const CAPTION_FONTS = [
  { value: 'system-ui', label: 'System' },
  { value: 'Avenir Next', label: 'Avenir Next' },
  { value: 'Helvetica Neue', label: 'Helvetica Neue' },
  { value: 'Futura', label: 'Futura' },
  { value: 'Arial Rounded MT Bold', label: 'Rounded' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Menlo', label: 'Menlo' },
]

export const defaultStyle = (): Style => ({
  aspect: 'auto',
  // Plain: the recording edge to edge. A background, padding, corners, and shadow are the user's call.
  background: { kind: 'color', color: '#000000' },
  backgroundBlur: 0,
  padding: 0,
  radius: 0,
  inset: 0,
  shadow: 0,
  device: 'none',
  screenAnimation: 'focused',
  motionBlur: 1,
  cursor: { visible: true, size: 1.6, animation: 'smooth', hideIdle: true, loop: false, click: 'swell', clickSound: false, set: 'system' },
  camera: {
    visible: true,
    size: 300,
    shape: 'rounded',
    aspect: 1,
    radius: 40,
    shadow: 0.5,
    mirror: true,
    position: 'bottom-right',
    inset: 40,
    removeBackground: false,
    followFace: false,
    hideWhenSilent: false,
  },
  keystrokes: { visible: true, size: 1 },
  drawings: { visible: true },
  captions: {
    visible: false,
    font: 'system-ui',
    size: 44,
    color: '#ffffff',
    position: 'bottom',
    mode: 'line',
    animation: 'fade',
  },
  autoZoom: { enabled: true, level: 2 },
})

/** The shallowest zoom worth a camera move: a take whose text needs less plays wide (readableLevel), and a zoom
 *  added by hand goes this deep at least. */
export const MIN_LEVEL = 1.25

export const uid = () => crypto.randomUUID().slice(0, 8)

/** A preset's look on a project: all of `look` but the camera's corner, which stays where the
 *  project has it (a new recording starts in its preset's corner; after that it is an edit), and the
 *  auto zoom level, which the recording's text size sets: a preset saved on a large display would
 *  zoom a window's recording past the frame. */
export const lookOn = (look: Style, style: Style): Style => ({ ...look, camera: { ...look.camera, position: style.camera.position }, autoZoom: { ...look.autoZoom, level: style.autoZoom.level } })

/** Whether `style` is still `look` as applied (lookOn): equal as data, key order aside. */
export function sameLook(look: Style, style: Style): boolean {
  const plain = (x: unknown): unknown =>
    Array.isArray(x) ? x.map(plain)
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, plain(v)]))
    : x
  return JSON.stringify(plain(lookOn(look, style))) === JSON.stringify(plain(style))
}

export const screenCrop = (p: Project): NRect => p.crop ?? { x: 0, y: 0, w: 1, h: 1 }

/** Whether the project is in Crop's Fit (Style.fit): a crop, as a preset may meet one, wins over it. */
export const isFit = (p: Project): boolean => !!p.style.fit && !p.crop

export function createProject(name: string, sources: Sources): Project {
  return {
    version: PROJECT_VERSION,
    name,
    createdAt: new Date().toISOString(),
    sources,
    clips: [{ id: uid(), start: 0, end: sources.duration, speed: 1, volume: 1 }],
    zooms: [],
    layouts: [],
    masks: [],
    voiceovers: [],
    captionEdits: {},
    style: defaultStyle(),
    audio: { mic: { volume: 1, muted: false, enhance: true }, system: { volume: 1, muted: false } },
    playhead: 0,
    autoZoomed: false,
  }
}
