const repository = "https://github.com/yaotingwangofficial/immersive";
export const paper = repository + "/blob/main/OmniMerse/OmniMerse_Paper.pdf";
export const results = repository + "/tree/main/OmniMerse#results";
const base = process.env.NEXT_PUBLIC_BASE_PATH;
export const media = base
  ? base + "/media"
  : "https://raw.githubusercontent.com/yaotingwangofficial/immersive/main/OmniMerse/assets";
