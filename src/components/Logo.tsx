import logo1 from "@/image/Logo_1.jpeg";
import logo2 from "@/image/logo_2.jpeg";
import logo3 from "@/image/logo_3.jpeg";

export function Logo({ size = "md", sidebar = false }: { size?: "sm" | "md" | "lg"; sidebar?: boolean }) {
  if (sidebar) {
    return (
      <img
        src={logo3}
        alt="Naturalink"
        className="h-12 w-auto object-contain"
        style={{ mixBlendMode: "screen" }}
      />
    );
  }

  if (size === "sm") {
    return (
      <img src={logo2} alt="Naturalink" className="h-9 w-9 object-contain rounded-md" />
    );
  }

  const heights = { md: "h-10", lg: "h-14" };
  return (
    <img src={logo1} alt="Naturalink" className={`${heights[size]} w-auto object-contain`} />
  );
}
