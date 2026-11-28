export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/** Copies text, falling back to the old textarea trick where the Clipboard API is unavailable. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

const isAbort = (e: unknown) => e instanceof DOMException && e.name === "AbortError";

/** System share sheet on the phone; on desktop the link is copied to the clipboard. */
export async function shareLink(data: {
  title: string;
  text: string;
  url: string;
}): Promise<ShareResult> {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return "shared";
    } catch (e) {
      if (isAbort(e)) return "cancelled";
      // some browsers reject share() outside a secure context — copy instead
    }
  }
  return (await copyText(`${data.text}\n${data.url}`)) ? "copied" : "failed";
}

/** Shares an image file through the system sheet. */
export async function shareImage(file: File, title: string, text: string): Promise<ShareResult> {
  try {
    await navigator.share({ files: [file], title, text });
    return "shared";
  } catch (e) {
    return isAbort(e) ? "cancelled" : "failed";
  }
}
