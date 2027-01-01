const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const artworkFiles: Record<string, string> = {
  omnimerse: "project-omnimerse.svg",
  eye: "project-eye.svg",
  any: "project-any.svg"
};

export function ProjectArtwork({
  slug,
  index,
  variant = "card"
}: {
  slug: string;
  index: string;
  variant?: "card" | "feature";
}) {
  const image = artworkFiles[slug] ?? "project-omnimerse.svg";

  return (
    <div className={`project-artwork project-artwork-${variant}`}>
      <img
        src={`${basePath}/visuals/${image}`}
        alt=""
        loading={variant === "feature" ? "eager" : "lazy"}
      />
      <span className="project-art-index">{index}</span>
      <span className="project-art-caption">OMNIMERSE / RESEARCH</span>
    </div>
  );
}
