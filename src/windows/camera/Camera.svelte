<!-- Camera bubble while picking and recording: live preview of the chosen camera, mirrored like a
     mirror, circular, draggable. Out of the recording (the camera is its own track), and only for the
     person recording: it sits under the camera, and fades while the pointer is over it. -->
<script lang="ts">
  import Icon from '../recorder/Icon.svelte'
  import { inputs, shell } from '../recorder/shell.svelte.ts'
  import { on } from '../../lib/ipc.ts'
  import { t } from '../../shared/i18n.ts'

  let { params }: { params: URLSearchParams } = $props()

  let error = $state('')
  let faded = $state(false)
  let attempt = $state(0)
  $effect(() => on('shell:bubble-hover', (over: boolean) => (faded = over)))
  // A camera plugged in or out: a bubble showing why it has no picture tries again.
  $effect(() => on('camera:devices', () => void (error && attempt++)))

  /** Attachment: streams the chosen camera into the video; reruns when the choice changes or a camera
   *  comes back. A camera unplugged mid-preview says so instead of freezing on its last frame. */
  function preview(video: HTMLVideoElement) {
    const id = shell.settings?.camera
    void attempt
    if (!id) return
    let stream: MediaStream | null = null
    let gone = false
    open(id).then(
      (s) => {
        if (gone) return s.getTracks().forEach((track) => track.stop())
        stream = s
        error = ''
        video.srcObject = s
        s.getVideoTracks()[0]?.addEventListener('ended', () => void (gone || (error = t('Camera disconnected'))))
      },
      (e: DOMException) => (error = e?.name === 'NotAllowedError' ? t('Allow camera access in System Settings') : e?.name === 'NotFoundError' ? t('Camera not connected') : t('Camera unavailable')),
    )
    return () => {
      gone = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }

  /** Capture devices are named alike in AVFoundation and Chromium, but their ids differ. One no longer
   *  connected is not swapped for the default camera: that is not what records. */
  async function open(id: string) {
    const name = (await inputs()).cameras.find((c) => c.id === id)?.name
    if (!name) throw new DOMException('The chosen camera is not connected.', 'NotFoundError')
    const match = (await navigator.mediaDevices.enumerateDevices()).find((d) => d.kind === 'videoinput' && d.label === name)
    return navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { deviceId: match ? { exact: match.deviceId } : undefined, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
    })
  }
</script>

<main class="bubble" class:faded>
  <video {@attach preview} autoplay muted playsinline class:hidden={!!error}></video>
  {#if error}
    <div class="off">
      <Icon name="camera-off" size={28} />
      <span>{error}</span>
    </div>
  {/if}
</main>

<style>
  :global(body) {
    background: transparent;
  }
  .bubble {
    position: fixed;
    inset: 16px;
    overflow: hidden;
    border-radius: 50%;
    background: var(--surface-root);
    box-shadow:
      0 0 0 1.5px var(--ring-faint),
      0 8px 22px rgb(0 0 0 / 0.38);
    -webkit-app-region: drag;
    transition: opacity var(--come) var(--ease-out);
  }
  .faded {
    opacity: 0.3;
  }
  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scaleX(-1);
  }
  .hidden {
    display: none;
  }
  .off {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 0 30px;
    text-align: center;
    font-size: 12px;
    line-height: 1.3;
    color: var(--fg-secondary);
  }
</style>
