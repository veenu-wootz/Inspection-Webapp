import { useState } from "react";
import { View, Text, Pressable, Image } from "react-native";
import { FileText, Eye } from "../icons";
import { DrawingOverlay } from "./DrawingOverlay";

// Compact drawing attachment: a small row showing a thumbnail of the drawing
// plus its filename, that opens the full PDF in a scrollable/zoomable overlay.
// Meant to sit inside the details card as an attachment. A real PDF-page
// thumbnail needs server-side rendering; `thumbnailUri` stands in with a
// placeholder image so there's a visible preview.
export function DrawingPreview({ url, fileName, thumbnailUri }: {
  url: string; fileName: string; thumbnailUri?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)}
        style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
        className="px-3 py-2.5 bg-[#13161e] border border-[#2a2d35] rounded-xl active:bg-[#1e2130]">
        <View style={{ position: "relative", width: 44, height: 44, borderRadius: 8, overflow: "hidden" }}
          className="bg-red-500/10 border border-red-500/20 items-center justify-center">
          <FileText size={18} color="#f87171" />
          {thumbnailUri && (
            <Image source={{ uri: thumbnailUri }}
              style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
              resizeMode="cover" />
          )}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="text-white text-[13px] font-medium">Drawing</Text>
          <Text numberOfLines={1} className="text-[#6b7280] text-[11px] mt-0.5">{fileName}</Text>
        </View>
        <Eye size={16} color="#6b7280" />
      </Pressable>

      <DrawingOverlay visible={open} url={url} title="Drawing" onClose={() => setOpen(false)} />
    </>
  );
}
