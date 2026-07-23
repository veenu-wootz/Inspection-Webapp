// Web-target counterpart to DrawingViewer.tsx. Metro/react-native-web picks
// this file automatically on web builds (the `.web.tsx` suffix). A raw
// iframe is the same thing the original Inspection-Webapp project uses
// directly, and it's the one element react-native-webview can't give us on
// web at all, so we drop to the DOM tag react-native-web itself renders on.
export function DrawingViewer({ url, height }: { url: string; height?: number }) {
  return (
    <iframe src={url} title="Document viewer"
      style={{ height: height != null ? height : "100%", width: "100%", border: 0, backgroundColor: "#0f1117" }} />
  );
}
