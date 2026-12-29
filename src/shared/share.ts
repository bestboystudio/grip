// Owner: sharing. How private a project's next link is: the Share button shows it and sends it (ShareButton.svelte), and
// main gives it to a share that does not say (electron/share.ts: the result card's Link, an agent's share_project).

/** As the link that shows. With none, or a failed upload: as `chosen` last for the project, which its bundle keeps
 *  (share:choice), so a deleted link, a restart, or 200 later shares never make the next one public. */
export const nextPrivate = (last?: { private: boolean; state: string }, chosen?: boolean) => (last && last.state !== 'failed' ? last.private : (chosen ?? last?.private ?? false))
