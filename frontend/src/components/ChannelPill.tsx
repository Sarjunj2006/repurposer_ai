const channelStyles: Record<string, string> = {
  tweet: "bg-accent/10 text-accent",
  linkedin: "bg-primary/10 text-primary",
  email: "bg-amber-100 text-amber-700",
  instagram: "bg-pink-100 text-pink-700",
  facebook: "bg-blue-100 text-blue-700",
  tiktok: "bg-gray-200 text-gray-800",
  youtube: "bg-red-100 text-red-700",
  pinterest: "bg-red-100 text-red-800",
};

const channelLabels: Record<string, string> = {
  tweet: "X thread",
  linkedin: "LinkedIn",
  email: "Email",
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
};

export default function ChannelPill({ channel }: { channel: string }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
        channelStyles[channel] || "bg-gray-100 text-gray-700"
      }`}
    >
      {channelLabels[channel] || channel}
    </span>
  );
}