import { BACKEND_URL, JWT_STORAGE_KEY } from "~/config";

export const mediaService = {
  /**
   * Upload a file to Strapi's media library.
   * Returns the absolute public URL of the uploaded file.
   */
  async upload(file: File): Promise<string> {
    const token = localStorage.getItem(JWT_STORAGE_KEY);

    const body = new FormData();
    body.append("files", file);

    const response = await fetch(`${BACKEND_URL}/api/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    const data = (await response.json()) as Array<{ url: string }>;
    const url = data[0]?.url;

    if (!url) throw new Error("No URL returned from upload.");

    // Strapi may return a relative path — prefix with BACKEND_URL
    return url.startsWith("http") ? url : `${BACKEND_URL}${url}`;
  },

  /**
   * Returns a Quill toolbar image handler that uploads the selected file
   * and inserts the returned URL instead of a base64 data URL.
   *
   * @param quill  - The Quill instance
   * @param onHtmlChange - Callback to sync the updated HTML after insert
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createQuillImageHandler(quill: any, onHtmlChange: (html: string) => void) {
    return () => {
      const input = document.createElement("input");
      input.setAttribute("type", "file");
      input.setAttribute("accept", "image/*");
      input.click();

      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;

        const range = quill.getSelection(true);
        const PLACEHOLDER = "Uploading image…";

        quill.insertText(range.index, PLACEHOLDER, {
          italic: true,
          color: "#9ca3af",
        });
        quill.setSelection(range.index + PLACEHOLDER.length);

        mediaService
          .upload(file)
          .then((url) => {
            quill.deleteText(range.index, PLACEHOLDER.length);
            quill.insertEmbed(range.index, "image", url, "user");
            quill.setSelection(range.index + 1);
            onHtmlChange(quill.getSemanticHTML());
          })
          .catch(() => {
            quill.deleteText(range.index, PLACEHOLDER.length);
            quill.insertText(range.index, "[Image upload failed]", {
              color: "#ef4444",
            });
          });
      };
    };
  },
};
