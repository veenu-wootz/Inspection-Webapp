import { WebView } from "react-native-webview";

// Native (iOS/Android) drawing/report viewer — mirrors the web app's
// <iframe src={docUrl}>. Routed through Google's doc viewer so PDFs render
// consistently on Android, where the system WebView can't open a raw PDF URL
// directly (iOS's WKWebView can, but this keeps both platforms identical).
// See DrawingViewer.web.tsx for the web-target counterpart (a plain iframe) —
// react-native-webview ships no web implementation of its own.
export function DrawingViewer({ url, height }: { url: string; height: number }) {
  const viewerUrl = `https://docs.google.com/viewer?embedded=true&url=${encodeURIComponent(url)}`;
  return (
    <WebView source={{ uri: viewerUrl }} style={{ height, backgroundColor: "#0f1117" }} />
  );
}
