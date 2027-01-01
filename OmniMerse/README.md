# OmniMerse: Immersive Audio-Video Generation from Text

Yaoting Wang · Zipei Zhang · Yun Zhou · Henghui Ding<br>
Fudan University

*Technical report · Work in progress*

> A seaside market at sunset, with a street musician, people chatting, and waves on the shore.

![The market prompt, a panoramic view of the scene, and the positions of the three sound sources around the listener](assets/teaser.png)

Imagine facing the musician and then turning toward the sea. The music should move to your side as the waves come into view. OmniMerse generates a panorama and a directional sound field from the same prompt so that a viewer can explore the scene from different angles.

## Generated videos

Each silent preview links to the full panoramic video (768 × 384, 24 fps). The MP4s use a fixed listening direction, with binaural audio rendered from the generated four-channel sound field. Listen with headphones.

| Church orchestra | Seaside market | Town square |
| :---: | :---: | :---: |
| [![Church orchestra preview](assets/orchestra.gif)](assets/orchestra.mp4?raw=true) | [![Seaside market preview](assets/seaside.gif)](assets/seaside.mp4?raw=true) | [![Town square preview](assets/square.gif)](assets/square.mp4?raw=true) |
| [MP4 with sound](assets/orchestra.mp4?raw=true) | [MP4 with sound](assets/seaside.mp4?raw=true) | [MP4 with sound](assets/square.mp4?raw=true) |
| “A woman in a navy gown sings operatically from an open score” | “At a seaside market at sunset, a woman seated on a wooden chair on the left plays an acoustic guitar resting across her lap.” | “Loud, resonant bell tolls from the clock tower recur throughout” |

| Cabin studio | Concert hall | Cyberpunk standoff |
| :---: | :---: | :---: |
| [![Cabin studio preview](assets/cabin.gif)](assets/cabin.mp4?raw=true) | [![Concert hall preview](assets/concert.gif)](assets/concert.mp4?raw=true) | [![Cyberpunk standoff preview](assets/standoff.gif)](assets/standoff.mp4?raw=true) |
| [MP4 with sound](assets/cabin.mp4?raw=true) | [MP4 with sound](assets/concert.mp4?raw=true) | [MP4 with sound](assets/standoff.mp4?raw=true) |
| “a man wearing over-ear headphones works at an illuminated music setup with a sunburst electric guitar hanging from his shoulder” | “An orchestra performs on a wooden stage in a large concert hall facing rows of empty burgundy seats” | “On a rain-soaked street in a cyberpunk city at night, a tall alien warrior on the left faces a heavily armored combat robot on the right across a narrow strip of wet pavement.” |

*The quoted lines are excerpts from the generation prompts.*

## How it works

![OmniMerse jointly generates panoramic video and stereo audio, then combines stereo with intermediate features to predict a four-channel sound field](assets/overview.png)

1. **Generate video and stereo audio together.** The video and audio streams exchange information during denoising. The model treats the left and right edges of the panorama as neighbors so the view wraps around the scene.
2. **Place sounds in the scene.** A second network combines the stereo waveform with intermediate features from the joint generator. It predicts four channels of first-order Ambisonics (FOA), which encode the sound field around the listener.

OmniMerse currently generates clips of about ten seconds.

## Data and evaluation

**OmniMerse-30K** pairs 28,991 panoramic video clips with first-order Ambisonics recordings and detailed captions describing both the sights and sounds.

**Pano-DeSync** measures audiovisual timing across the viewing sphere. It pairs six perspective views with audio from the corresponding directions, so events behind the viewer also contribute to the score.

## Results

On 1,114 test prompts, OmniMerse reduced Fréchet Video Distance by **30.0%** and Pano-DeSync by **17.6%** compared with generating panoramic video with PanoWan and then adding audio with OmniAudio.

| Method | Fréchet Video Distance ↓ | Pano-DeSync ↓ | Mean angular error ↓ |
| --- | ---: | ---: | ---: |
| PanoWan + OmniAudio | 746.753 | 1.1518 | 72.82° |
| **OmniMerse** | **522.416** | **0.9488** | **63.07°** |

Mean angular error compares the generated sound field with the reference recording over a whole clip. A generated scene can place objects differently, so this measure alone cannot tell whether each sound follows its visible source.
