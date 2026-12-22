# Motion Atlas · Making Video with Code

LLM edition · English · [HTML](atlas.en.html) · [简体中文](llms.zh.md)

[Rendering guide](studio/README.md) · “In this clip” describes the rendered example. Frame methods and timing are suggestions for adaptations. Install the dependencies and prepare any input plates first, then run the entry command at the repository root.

## Code-generation methods

Choose the production tool, then the frame-generation method. A single shot can analyze audio or cache a simulation before compositing the result.

### ManimGL · Spatial geometry and cameras

Use a 3D scene when depth order or viewpoint carries the message. Place the subject, camera and foreground reference in the same coordinate system. [Workflow details](references/methods.en.html#route-a) · [087](#entry-087)

~~~text
Build a five-second ManimGL shot. Keep a lighthouse centered as the camera orbits. A nearby roof should briefly occlude the base and then clear it. Provide a fixed-frame-rate render command, first/middle/last frames, and the video.
~~~

### Canvas 2D · Frame-by-frame drawing and particles

Use frame numbers to drive a known path, brush stroke or particle system. Define the motion separately from draw order and seed any randomness. [Workflow details](references/methods.en.html#route-b) · [056](#entry-056)

~~~text
Draw a coastal route in Canvas 2D. Advance its tip by arc length. Show the bridge label on the first frame the tip reaches the bridge. Rendering a frame twice must reproduce the same tip position.
~~~

### Manim Community · Mathematical explanations

Use identifiable objects for each quantity in a derivation so viewers can follow what moved, what stayed fixed and what the new relationship means. [Workflow details](references/methods.en.html#route-c) · [054](#entry-054)

~~~text
Use Manim Community to explain the area of a right triangle. Rotate a congruent copy about the indicated vertex to form a rectangle. Keep the base and height labels attached. Reveal the area equation only after the pieces meet.
~~~

### HyperFrames · HTML layers and timeline

Let the browser handle text layout and masks. Drive all layers from one timeline when the timing or occlusion of a page turn matters. [Workflow details](references/methods.en.html#route-d) · [072](#entry-072)

~~~text
Build a field-notebook page turn in HyperFrames. Rotate about the spine, layering the reverse side, transmitted light and cast shadow correctly. Make the midpoint seekable and finish with the second page fully readable.
~~~

### Remotion · Data templates and versioned output

When a table, caption track or locale drives the shot, validate the input first. Let components determine layout, timing and layer visibility. [Workflow details](references/methods.en.html#route-e) · [048](#entry-048)

~~~text
Read two library rankings from JSON in Remotion. Key rows by book ID and reorder them continuously. Use the same interpolated value for bar length and readout. Test a long title and a tie.
~~~

### OpenMontage · Multi-shot assembly

Track each shot’s inputs, cut point, audio bridge and renderer. A changed input can then be traced to the shots that need another render. [Workflow details](references/methods.en.html#route-f) · [073](#entry-073)

~~~text
Plan a match cut from a record to a wall clock in OpenMontage. Give each shot to its renderer. Match the circle center, diameter and rotation direction across the cut, and record the source time for each output shot.
~~~

### Four frame-generation methods

- **D · Frame functions** — Map the output frame to progress, then compute position, color or mask coverage. The first, peak and final frames must be directly seekable.
- **K · Assets or keyframes** — Lock asset versions and key poses. Keep object IDs and coordinates continuous across adjacent frames.
- **S · Cached simulation** — Fix the initial conditions and simulation step. Cache events before sampling them at the output frame rate.
- **A · Input analysis** — Extract source timestamps and features first. Map word boundaries, onsets or tracked positions to output frames.

## Using this file with a model

Choose one to three IDs from the index. Retrieve the entire level-two section for each ID and adapt its prompt to the actual inputs. Retrieve by the stable anchor entry-157 or the heading prefix “## 157”. Context-limited systems can load just those sections and the workflow guide above.

Supply a subject, audience, frame size, frame rate, available assets and fidelity constraints. Structure the response as tool choice, frame plan, runnable code and render command, then acceptance checks. When two sources disagree, keep their assumptions and propose a discriminating test frame for the user to judge. The fixed achooachoo mark in the top right identifies the demonstration clips.

~~~text
Create a code-generated shot for [topic, audience, viewing context] at [duration, resolution, frame rate]. Use effect [ID and name]. The viewer should first feel [perceptual effect]. Inputs are [versioned assets, data, audio or key poses]. Preserve [exact text, values, identity or framing].
Choose a production tool and frame-generation method and explain the choice. Specify the setup, peak and settling frames and layer order. Deliver runnable code, a render command and an MP4. Check real-time playback and keyframes against [observable acceptance criterion]. Identify any missing inputs.
~~~

## Index of 200 effects

**Object Motion and Performance Timing**　[001 Slide In and Slide Out](#entry-001) · [002 Pop-In Scale](#entry-002) · [003 Anticipation and Launch](#entry-003) · [004 Arcing Flight](#entry-004) · [005 Staggered Motion](#entry-005) · [006 Squash and Stretch](#entry-006) · [007 Follow-Through and Overlapping Action](#entry-007) · [008 Idle Breathing and Sway](#entry-008) · [200 Pendulum Waves from Detuned Oscillators](#entry-200)

**Titles and Typography**　[009 Typewriter Reveal](#entry-009) · [010 Staggered Word Reveal](#entry-010) · [011 Animated Handwritten Signature](#entry-011) · [012 Outline-to-Fill Reveal](#entry-012) · [013 Closing Letter Spacing](#entry-013) · [014 Rolling Type](#entry-014) · [015 Footage Inside Letterforms](#entry-015) · [016 Glyph Morph](#entry-016) · [181 Split-Flap Clock](#entry-181) · [182 Type Wrapped Around an Object](#entry-182)

**Captions, Callouts, and Pointers**　[017 Word-by-Word Highlighting](#entry-017) · [018 Karaoke Color Sweep](#entry-018) · [019 Caption Roll-Up by Phrase](#entry-019) · [020 Name Lower Third](#entry-020) · [021 Tracked Callout and Leader Line](#entry-021) · [022 Circles and Highlighter Strokes](#entry-022)

**Paths, Vectors, and Contour Morphing**　[023 Draw-On Linework](#entry-023) · [024 Motion Path and Auto-Orientation](#entry-024) · [025 Contour Morphing](#entry-025) · [026 Shape Splitting and Merging](#entry-026) · [027 Rope and Cord Sway](#entry-027) · [028 Evenly Spaced Repeats and Arrays](#entry-028) · [164 Fourier Epicycle Drawing](#entry-164) · [190 Tendril Search and Coiling](#entry-190)

**Masks and Local Reveals**　[029 Geometric Mask Reveal](#entry-029) · [030 Luma Matte](#entry-030) · [031 Radial Scan and Sector Reveal](#entry-031) · [032 Spotlight Window and Magnifier](#entry-032) · [033 Before-and-After Slider](#entry-033) · [034 Textured Dissolve](#entry-034) · [186 Barrier-Grid Animation](#entry-186)

**Interface Interaction and Layout Changes**　[035 Card-to-Detail Expansion](#entry-035) · [036 Animated List Reordering](#entry-036) · [037 Cursor Click Feedback](#entry-037) · [038 Scroll and Snap](#entry-038) · [039 Tab and Toggle Transitions](#entry-039) · [040 Loading and Progress Indicators](#entry-040) · [041 Progressive Interface Assembly](#entry-041)

**Multiple Views and Window Layouts**　[042 Side-by-Side Split Screen](#entry-042) · [043 Picture-in-Picture](#entry-043) · [044 Grid Montage](#entry-044) · [045 Primary and Secondary View Handoff](#entry-045) · [046 Filmstrip and Comic Panels](#entry-046) · [047 Cross-Panel Handoff](#entry-047) · [180 Photomosaic Zoom Reveal](#entry-180)

**Charts, Metrics, and Explanatory Diagrams**　[048 Growing Bars and Bar Chart Race](#entry-048) · [049 Progressive Line Chart](#entry-049) · [050 Counters and Gauges](#entry-050) · [051 Scatterplot Rearrangement](#entry-051) · [052 Network Propagation](#entry-052) · [053 Process and Mechanism Animation](#entry-053) · [054 Equation and Geometry Derivations](#entry-054) · [055 Distribution and Heatmap Changes](#entry-055) · [199 Sankey Flow Redistribution](#entry-199)

**Maps, Routes, and Geographic Storytelling**　[056 Route Draw-On](#entry-056) · [057 Choropleth Map](#entry-057) · [058 Marker Clustering and Expansion](#entry-058) · [059 Map Flyover and Follow](#entry-059) · [060 Territorial and Boundary Changes](#entry-060) · [061 Terrain Layers and Contours](#entry-061)

**Frame-by-Frame Drawing and 2D Styles**　[062 Cut-Paper Collage](#entry-062) · [063 Watercolor Wash](#entry-063) · [064 Ink Wash and Dry Brush](#entry-064) · [065 Engraved Hatching](#entry-065) · [066 Pixel Art Sprites](#entry-066) · [067 Frame-by-Frame Cel Animation and Smear Frames](#entry-067)

**Shot Transitions**　[068 Cross Dissolve](#entry-068) · [069 Directional Wipe](#entry-069) · [070 Iris In and Out](#entry-070) · [071 Foreground Occlusion Cut](#entry-071) · [072 Page Turn and Folding Curtain](#entry-072) · [073 Shape Match Cut](#entry-073) · [074 Whip-Pan Transition](#entry-074) · [075 Push-Through Transition](#entry-075) · [076 Mosaic Reassembly](#entry-076) · [166 Zipper Reveal Transition](#entry-166) · [167 Paper-Tear Transition Along the Grain](#entry-167) · [168 Film Burn Transition](#entry-168) · [169 Flipping Venetian Blinds Transition](#entry-169)

**Time Remapping and Editing Rhythm**　[077 Freeze Frame and Release](#entry-077) · [078 Speed Ramp](#entry-078) · [079 Slow-Motion Frame Interpolation](#entry-079) · [080 Reverse and Ping-Pong Playback](#entry-080) · [081 Jump Cuts and Time Compression](#entry-081) · [082 Seamless Loop](#entry-082) · [083 Split Edits (J-Cut and L-Cut)](#entry-083) · [161 Infinite Zoom Loop](#entry-161) · [171 Slit-Scan Time Freeze](#entry-171) · [177 Stroboscopic Sampling and the Wagon-Wheel Effect](#entry-177)

**Camera Movement, Parallax, and Focus**　[084 Dolly In and Out](#entry-084) · [085 Optical Zoom](#entry-085) · [086 Dolly Zoom](#entry-086) · [087 Orbit Shot](#entry-087) · [088 Multiplane Parallax](#entry-088) · [089 Rack Focus](#entry-089) · [090 Handheld Motion and Impact Shake](#entry-090) · [091 Pan, Tracking Shot, and Crane Move](#entry-091) · [154 Anamorphic Alignment](#entry-154) · [170 Bullet-Time Viewpoint Orbit](#entry-170) · [172 Traveling Time-Lapse (Hyperlapse)](#entry-172) · [173 Tiny-Planet Panorama Unfold](#entry-173) · [174 Tilt-Shift Miniature Effect](#entry-174)

**3D Objects, Structures, and Scenes**　[092 Turntable Presentation](#entry-092) · [093 Exploded View](#entry-093) · [094 Cutaway and Cross Section](#entry-094) · [095 Wireframe-to-Solid Reveal](#entry-095) · [096 Assembly from Instanced Elements](#entry-096) · [097 Point Cloud to Surface](#entry-097) · [183 Mechanical Flip-Dot Display](#entry-183) · [187 Linked Pop-Up Book Mechanism](#entry-187) · [188 Continuous-Crease Origami](#entry-188) · [189 Warp-and-Weft Weaving](#entry-189)

**Characters, Rigs, and Facial Performance**　[098 Skeletal Joint Animation](#entry-098) · [099 Walk and Run Cycles with Foot Plants](#entry-099) · [100 Inverse Kinematics Reach and Grasp](#entry-100) · [101 Lip Sync](#entry-101) · [102 Facial Blending and Eye Gaze](#entry-102) · [103 Motion Capture and Retargeting](#entry-103)

**Particles, Flocks, and Environmental Emitters**　[104 Directional Emission and Sparks](#entry-104) · [105 Particle Assembly and Dispersal](#entry-105) · [106 Trails and Motion Ribbons](#entry-106) · [107 Flocking and Schooling](#entry-107) · [108 Rain, Snow, and Drifting Dust](#entry-108) · [109 Flow Fields and Pathlines](#entry-109) · [110 Confetti and Flakes](#entry-110) · [152 Multistage Fireworks (Cascading Emitters)](#entry-152) · [155 Gesture-Controlled Particle States](#entry-155) · [159 Undulating Particle Surface](#entry-159)

**Physics, Deformation, and Volumetric Simulation**　[111 Rigid-Body Collisions and Chain Reactions](#entry-111) · [112 Springs and Suspended Objects](#entry-112) · [113 Cloth, Flags, and Hair](#entry-113) · [114 Soft Bodies and Elastic Compression](#entry-114) · [115 Liquids and Splashes](#entry-115) · [116 Smoke, Fire, and Cloud Plumes](#entry-116) · [117 Fracture and Collapse](#entry-117) · [156 Surface Snow Accumulation and Shedding](#entry-156) · [157 Ground-Slam Shockwave and Hit Feedback](#entry-157) · [162 Funnel Vortex](#entry-162) · [163 Surface Ripples and Wave Superposition](#entry-163) · [192 Ferrofluid Peaks](#entry-192) · [193 Granular Deposition and Slope Failure](#entry-193) · [194 Viscous Liquid Bridge Thinning and Breakup](#entry-194) · [195 Thin-Film Rupture and Bubble Popping](#entry-195) · [196 Inflation with Seam Constraints](#entry-196) · [197 Alternating Vortex Shedding (Kármán Vortex Street)](#entry-197)

**Procedural Textures, Surfaces, and Print**　[118 Spot-Color Overprinting and Misregistration](#entry-118) · [119 Halftone Dots and Dithering](#entry-119) · [120 Fractal Noise and Cloud Patterns](#entry-120) · [121 Kaleidoscopes and Polar Patterns](#entry-121) · [122 Material Blending and Replacement](#entry-122) · [123 Reaction–Diffusion Patterns](#entry-123) · [124 ASCII Art and Luminance Mosaics](#entry-124) · [185 Moiré from Overlaid Grids](#entry-185) · [191 Nucleation and the Freezing Front](#entry-191)

**Lighting, Shadows, and Lens Effects**　[125 Raking Light and Sweeping Highlights](#entry-125) · [126 Moving Cast Shadows and Contact Shadows](#entry-126) · [127 Glow and Bloom](#entry-127) · [128 Lens Flare and Light Leaks](#entry-128) · [129 Motion Blur](#entry-129) · [130 Volumetric Light Shafts](#entry-130) · [131 Reflection and Refraction Distortion](#entry-131) · [158 Branching Lightning and Electric Arcs](#entry-158) · [160 Refractive Caustics](#entry-160) · [165 Glitter and Microflake Highlights](#entry-165) · [175 Long-Exposure Light Painting](#entry-175)

**Color, Image Styles, and Signal Distortion**　[132 Color Grade Transitions and LUT Blending](#entry-132) · [133 Color Channel Separation](#entry-133) · [134 Scanlines and CRT Displays](#entry-134) · [135 Signal Tearing and Block Glitches](#entry-135) · [136 Film Grain and Gate Weave](#entry-136) · [137 Afterimages and Multiple Exposures](#entry-137) · [138 Posterization and Contour Lines](#entry-138) · [153 Indexed Palette Cycling](#entry-153) · [176 Rolling-Shutter Distortion](#entry-176) · [178 Red–Cyan Anaglyph Stereo](#entry-178) · [184 Segmented Pixel Sorting](#entry-184)

**Tracking, Keying, and Live-Action Compositing**　[139 Point-Tracked Labels](#entry-139) · [140 Four-Corner Planar Replacement](#entry-140) · [141 3D Camera Matchmoving](#entry-141) · [142 Green-Screen Keying and Despill](#entry-142) · [143 Rotoscoping and Holdout Mattes](#entry-143) · [144 Object Removal and Clean Plates](#entry-144) · [145 Stabilization and Reframing](#entry-145) · [179 Same-Actor Split-Screen Dialogue](#entry-179)

**Audio-Driven Visuals**　[146 Waveforms and Oscilloscope Traces](#entry-146) · [147 Spectrum Displays and Frequency-Band Lights](#entry-147) · [148 Amplitude Envelope Control](#entry-148) · [149 Downbeat Triggers and Onset Flashes](#entry-149) · [150 Semantic Keyword Triggers](#entry-150) · [151 Musical Section Cues and Energy Buildup](#entry-151) · [198 Vibrating-Plate Sand Patterns (Chladni Figures)](#entry-198)

<a id="entry-001"></a>

## 001 Slide In and Slide Out

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Captions / Talking heads and interviews / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/001.mp4) · [HTML](atlas.en.html#entry-001)

- **In this clip**　Ice, bergs, penguin and fish are all drawn in shaders from a locked camera. The penguin's position is computed per frame: it slows as it arrives, pitches forward and throws snow as it stops, pulls back with raised flippers, then speeds away, leaving a groove of dark blue ice behind it.
- **Source**　[films/001/film.js](studio/films/001/film.js) · `node guide/kit/kit.mjs render studio/films/001 --force`
- **Reference scene**　On the ice at dawn, a penguin in a red scarf toboggans in from the left and brakes right in front of a fish. When the fish flips away, the penguin draws back and accelerates out to the right.
- **Uses or shot design**　An object enters from the edge and slows to a stop. Often used for lower thirds and information straps.
- **Visual intent**　A bold black, white and red shape rushes into an empty view and looks as if it might not stop. It does, takes a glance at the camera, then kicks off and takes the eye out of frame with it.
- **Implementation**　Make position a pure function of time: 1−(1−p)^n for an entrance that slows, t^n for an exit that speeds up. Layer body pitch, lagging attachments and debris on the stop and the launch so the same curve reads as weight. Draw a trail up to the furthest point reached.
- **Timing and parameters**　Enter at 0.35 s and take 1.35 s to reach the resting point (exponent 2.6). Hold for about 1.7 s with a head turn and a blink; the fish leaves at 3.12 s. Pull back 0.21 m from 3.42 to 3.90 s, then accelerate as 5.4×t^2.4 and clear the frame in about 0.7 s. Total 5.25 s.
- **Troubleshooting**　If the stop looks like hitting a wall, lengthen the deceleration and let the body, scarf and snow each settle a few frames later. If the exit feels weak, pull further back with a clearer change of pose and make the exit about half as long as the entrance.
- **Playback check**　From 1.5 to 2.0 s, the motion should slow to a stop while the snow carries on past the body. From 3.9 to 4.6 s, step through frames: the spacing should keep widening, and the subject should still be accelerating on its last visible frame.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Slide In and Slide Out. Reference scene: On the ice at dawn, a penguin in a red scarf toboggans in from the left and brakes right in front of a fish. When the fish flips away, the penguin draws back and accelerates out to the right.
Implementation: Make position a pure function of time: 1−(1−p)^n for an entrance that slows, t^n for an exit that speeds up. Layer body pitch, lagging attachments and debris on the stop and the launch so the same curve reads as weight. Draw a trail up to the furthest point reached.
Timing: Enter at 0.35 s and take 1.35 s to reach the resting point (exponent 2.6). Hold for about 1.7 s with a head turn and a blink; the fish leaves at 3.12 s. Pull back 0.21 m from 3.42 to 3.90 s, then accelerate as 5.4×t^2.4 and clear the frame in about 0.7 s. Total 5.25 s.
Review: From 1.5 to 2.0 s, the motion should slow to a stop while the snow carries on past the body. From 3.9 to 4.6 s, step through frames: the spacing should keep widening, and the subject should still be accelerating on its last visible frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-002"></a>

## 002 Pop-In Scale

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Playful / Sudden / Focused
- **Use cases**　Opening / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 96 frames · silent · [MP4](media/002.mp4) · [HTML](atlas.en.html#entry-002)

- **In this clip**　Pan, tiles, kernels and popcorn are drawn in shaders. Each popcorn is a cluster of fused lumps with a crinkled surface, scaled per frame from small to 113% of its final size and back to 100%, with a small hop and a rocking landing.
- **Source**　[films/002/film.js](studio/films/002/film.js) · `node guide/kit/kit.mjs render studio/films/002 --force`
- **Reference scene**　A red enamel pan in a white-tiled kitchen. One kernel rattles and swells in the hot oil, bursts into a big piece of popcorn, and three more pop after it.
- **Uses or shot design**　An element grows from small to large, briefly overshoots its final scale, then settles.
- **Visual intent**　The eye locks on the kernel as its rattling speeds up. The burst jumps out of the centre, settles at full size, and then the neighbours follow.
- **Implementation**　Write the scale as a function of frame: shoot past the final value quickly, then ease back to 1 over a short second segment. Pin the scaling point near the base so the shadow grows with the object, and add rattle and swelling beforehand as anticipation.
- **Timing and parameters**　Rattle from 0 to 0.9 s, getting faster. Pop at 0.9 s: 30% to 113% in 0.16 s, back to 100% over 0.18 s, with the hop and landing lasting about 0.46 s. The other three pop at 1.95, 2.35 and 2.8 s on the same curve. Total 4 s.
- **Troubleshooting**　If the overshoot is hard to see, keep the peak above 112% and hold the camera still during the pop. If it reads as bouncing, remove the second rebound.
- **Playback check**　Step through 1.0 to 1.3 s: the size should pass its final value, come back, and then stay put.

**Adaptable production prompt**

~~~text
Create a 96-frame shot at 24 fps (1280 × 720) using Pop-In Scale. Reference scene: A red enamel pan in a white-tiled kitchen. One kernel rattles and swells in the hot oil, bursts into a big piece of popcorn, and three more pop after it.
Implementation: Write the scale as a function of frame: shoot past the final value quickly, then ease back to 1 over a short second segment. Pin the scaling point near the base so the shadow grows with the object, and add rattle and swelling beforehand as anticipation.
Timing: Rattle from 0 to 0.9 s, getting faster. Pop at 0.9 s: 30% to 113% in 0.16 s, back to 100% over 0.18 s, with the hop and landing lasting about 0.46 s. The other three pop at 1.95, 2.35 and 2.8 s on the same curve. Total 4 s.
Review: Step through 1.0 to 1.3 s: the size should pass its final value, come back, and then stay put. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-003"></a>

## 003 Anticipation and Launch

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Sudden / Fast
- **Use cases**　Character performance / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 96 frames · silent · [MP4](media/003.mp4) · [HTML](atlas.en.html#entry-003)

- **In this clip**　Car, blocks, floor and window light are drawn in shaders. The car's position is computed per frame: an eased reverse with the rear squatting, then a power-curve launch. After impact the blocks fly on parabolas, spin and settle flat.
- **Source**　[films/003/film.js](studio/films/003/film.js) · `node guide/kit/kit.mjs render studio/films/003 --force`
- **Reference scene**　On a sunlit wooden floor a red wind-up car creeps backwards as its key turns, pauses, then shoots forward into a tower of blocks. The top block flips and lands on the roof.
- **Uses or shot design**　The subject draws back slightly in the opposite direction, then accelerates toward its target.
- **Visual intent**　The turning key and the body rocking back say it is about to go right. The dash smears, the blocks scatter, and one lands neatly on the roof.
- **Implementation**　Write anticipation, drive and stop as three position curves: a small eased move back, a t^2.2 acceleration, then exponential slow-down after impact. Let pitch follow the winding and the release.
- **Timing and parameters**　Reverse 0.55 units (a little over a quarter of the car's length) from 0.35 to 1.45 s; hold and tremble until 1.68 s; hit the tower at 2.18 s; stop by 2.75 s; the block lands on the roof at 3.02 s. Total 4 s.
- **Troubleshooting**　If it looks like simple reversing, squat the rear more and keep the key clearly turning. If the launch feels weak, shorten the dash time rather than lengthening the distance.
- **Playback check**　Step through 1.4 to 1.9 s: pull-back, hold and launch should read as three beats, with spacing widening after the start.

**Adaptable production prompt**

~~~text
Create a 96-frame shot at 24 fps (1280 × 720) using Anticipation and Launch. Reference scene: On a sunlit wooden floor a red wind-up car creeps backwards as its key turns, pauses, then shoots forward into a tower of blocks. The top block flips and lands on the roof.
Implementation: Write anticipation, drive and stop as three position curves: a small eased move back, a t^2.2 acceleration, then exponential slow-down after impact. Let pitch follow the winding and the release.
Timing: Reverse 0.55 units (a little over a quarter of the car's length) from 0.35 to 1.45 s; hold and tremble until 1.68 s; hit the tower at 2.18 s; stop by 2.75 s; the block lands on the roof at 3.02 s. Total 4 s.
Review: Step through 1.4 to 1.9 s: pull-back, hold and launch should read as three beats, with spacing widening after the start. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-004"></a>

## 004 Arcing Flight

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Smooth / Playful
- **Use cases**　Opening / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 96 frames · silent · [MP4](media/004.mp4) · [HTML](atlas.en.html#entry-004)

- **In this clip**　Sky, clouds, grass, sheet, bucket and rocket are drawn in shaders; water drops are particles placed by time. The rocket follows a cubic Bezier arc and its nose angle is the tangent at the current point.
- **Source**　[films/004/film.js](studio/films/004/film.js) · `node guide/kit/kit.mjs render studio/films/004 --force`
- **Reference scene**　On a sunny lawn a water rocket trembles on its stand, blasts off, arcs high over a hanging bedsheet and dives into a red bucket with a splash.
- **Uses or shot design**　An element follows a curved path around a foreground object or into a target.
- **Visual intent**　One complete high arc reads at a glance: take-off at lower left, apex well above the clothesline, the nose tipping from up to down, a clean finish in the bucket.
- **Implementation**　Define the path as a Bezier and sample it by arc length. Drive speed with its own curve: fast off the stand, slow over the top, a little faster down, easing into the bucket. Derive heading from neighbouring points instead of keyframing it.
- **Timing and parameters**　Launch at 0.7 s, splash at 2.8 s; apex at about 53% of the way; the sheet billows from 1.45 s; rocket and bucket wobble to rest after impact. Total 4 s.
- **Troubleshooting**　If the nose disagrees with the path, check the sign of the tangent angle. If the arc is hard to see, let trail drops live longer. If the landing feels abrupt, slow the last fifth.
- **Playback check**　Step through and confirm the heading never flips or jumps; the still at 2 s should show the whole arc.

**Adaptable production prompt**

~~~text
Create a 96-frame shot at 24 fps (1280 × 720) using Arcing Flight. Reference scene: On a sunny lawn a water rocket trembles on its stand, blasts off, arcs high over a hanging bedsheet and dives into a red bucket with a splash.
Implementation: Define the path as a Bezier and sample it by arc length. Drive speed with its own curve: fast off the stand, slow over the top, a little faster down, easing into the bucket. Derive heading from neighbouring points instead of keyframing it.
Timing: Launch at 0.7 s, splash at 2.8 s; apex at about 53% of the way; the sheet billows from 1.45 s; rocket and bucket wobble to rest after impact. Total 4 s.
Review: Step through and confirm the heading never flips or jumps; the still at 2 s should show the whole arc. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-005"></a>

## 005 Staggered Motion

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 96 frames · silent · [MP4](media/005.mp4) · [HTML](atlas.en.html#entry-005)

- **In this clip**　Paving, reflections, ripples, people and umbrellas are drawn in shaders; rain and spray are time-driven particles. Each umbrella's opening and spin are delayed only by its distance from the centre.
- **Source**　[films/005/film.js](studio/films/005/film.js) · `node guide/kit/kit.mjs render studio/films/005 --force`
- **Reference scene**　People with folded umbrellas stand on a grey, wet plaza. The first raindrop lands in the middle, a red umbrella opens, and the rest open ring by ring. Then a second wave spins them, flinging water.
- **Uses or shot design**　Similar objects respond in sequence or progressively outward from the center.
- **Visual intent**　First a few small spots of colour on grey, then, after one drop, colour spreads outward ring after ring until it fills the frame. The direction of spread is obvious on first viewing.
- **Implementation**　Write opening as one function of time minus start minus distance times step, and let canopy radius and height follow it with a little overshoot. Run the same delay again for the spin.
- **Timing and parameters**　The drop lands at 0.52 s; opening starts at 0.62 s, each ring 0.125 s later, 0.26 s per umbrella; full by about 1.6 s; the spin wave starts at 2.3 s. Total 4 s.
- **Troubleshooting**　If they seem to open at once, widen the step or raise the camera to show more rings. If colours blur together, colour by ring and space umbrellas so the ground shows between them.
- **Playback check**　The still at 1.1 s should show open inner rings and closed outer ones together; the outward direction should read in a thumbnail.

**Adaptable production prompt**

~~~text
Create a 96-frame shot at 24 fps (1280 × 720) using Staggered Motion. Reference scene: People with folded umbrellas stand on a grey, wet plaza. The first raindrop lands in the middle, a red umbrella opens, and the rest open ring by ring. Then a second wave spins them, flinging water.
Implementation: Write opening as one function of time minus start minus distance times step, and let canopy radius and height follow it with a little overshoot. Run the same delay again for the spin.
Timing: The drop lands at 0.52 s; opening starts at 0.62 s, each ring 0.125 s later, 0.26 s per umbrella; full by about 1.6 s; the spin wave starts at 2.3 s. Total 4 s.
Review: The still at 1.1 s should show open inner rings and closed outer ones together; the outward direction should read in a thumbnail. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-006"></a>

## 006 Squash and Stretch

- **Family**　Object Motion and Performance Timing
- **Effect type**　Physics
- **Perceptual effect**　Playful / Rhythmic
- **Use cases**　Character performance / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 96 frames · silent · [MP4](media/006.mp4) · [HTML](atlas.en.html#entry-006)

- **In this clip**　Balloon, pin, empty balloons, seamless backdrop and softbox reflection are drawn in shaders. Each frame sets one vertical scale; horizontal scale follows from constant volume.
- **Source**　[films/006/film.js](studio/films/006/film.js) · `node guide/kit/kit.mjs render studio/films/006 --force`
- **Reference scene**　In a bright yellow studio a cobalt water balloon drops, squashes and bounces lower each time, then lands beside a red push pin, its bulging side stopping just short of the point.
- **Uses or shot design**　A shape flattens under load and stretches as it leaves the ground, giving it a sense of weight.
- **Visual intent**　Flat as a dish on impact and pear-shaped on take-off, it reads as full of water. The pin makes every widening a small scare.
- **Implementation**　Scale height by h and width by 1 over the square root of h, pivoting at the contact point; raise the lowest point only in flight. Squash fast, recover with acceleration, settle with a damped cosine.
- **Timing and parameters**　Contacts at 0.45, 1.36 and 2.06 s. Flattest at about 54% height and 136% width, leaving the floor about 0.2 s after impact at 124% height; after the third landing it wobbles about 2.5 times a second and fades. Total 4 s.
- **Troubleshooting**　If it looks like a hard ball, squash further and add wobble. If it seems to change size, check the inverse square root. If the pin goes unnoticed, enlarge it and aim the point at the balloon.
- **Playback check**　Step through the lowest point: it touches the floor on contact and only gaps in flight; at 2.17 s a visible gap remains before the needle.

**Adaptable production prompt**

~~~text
Create a 96-frame shot at 24 fps (1280 × 720) using Squash and Stretch. Reference scene: In a bright yellow studio a cobalt water balloon drops, squashes and bounces lower each time, then lands beside a red push pin, its bulging side stopping just short of the point.
Implementation: Scale height by h and width by 1 over the square root of h, pivoting at the contact point; raise the lowest point only in flight. Squash fast, recover with acceleration, settle with a damped cosine.
Timing: Contacts at 0.45, 1.36 and 2.06 s. Flattest at about 54% height and 136% width, leaving the floor about 0.2 s after impact at 124% height; after the third landing it wobbles about 2.5 times a second and fades. Total 4 s.
Review: Step through the lowest point: it touches the floor on contact and only gaps in flight; at 2.17 s a visible gap remains before the needle. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-007"></a>

## 007 Follow-Through and Overlapping Action

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Lifelike / Smooth
- **Use cases**　Character performance / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 108 frames · silent · [MP4](media/007.mp4) · [HTML](atlas.en.html#entry-007)

- **In this clip**　Basin, ripples, caustics, fish, petal and shadows are drawn top-down in one shader. The body follows a curve; each tail segment takes the body's heading from slightly earlier, later toward the tip.
- **Source**　[films/007/film.js](studio/films/007/film.js) · `node guide/kit/kit.mjs render studio/films/007 --force`
- **Reference scene**　In a blue-and-white porcelain basin a vermilion goldfish darts after a petal and stops short. Its long veil tail keeps rushing forward and swings back. The fish then nips the petal.
- **Uses or shot design**　The main subject stops first, with the tail or attachments settling a little later.
- **Visual intent**　The body halts first; the tail arrives late, flares and settles. The softness reads at once and the frame stays alive after the stop.
- **Implementation**　Integrate speed for the body. For each tail segment read heading and speed at time minus a lag that grows along the tail, and add a decaying sine at the brake so it flares and returns.
- **Timing and parameters**　Dart from 0.35 s, stopped by 2.05 s; lag from 0 to 0.24 s root to tip; after the stop one flare, one return and a smaller swing, each about half the last; nip at 3.05 s. Total 4.5 s.
- **Troubleshooting**　If it looks stiff, increase tip lag and amplitude. If it thrashes, drop the integrated spring chain for a damped swing computed from time. Draw each segment from the previous end so it never detaches.
- **Playback check**　Step through 1.9 to 2.6 s: on the frames where the head stops, the tip is still travelling forward and the tail stays attached.

**Adaptable production prompt**

~~~text
Create a 108-frame shot at 24 fps (1280 × 720) using Follow-Through and Overlapping Action. Reference scene: In a blue-and-white porcelain basin a vermilion goldfish darts after a petal and stops short. Its long veil tail keeps rushing forward and swings back. The fish then nips the petal.
Implementation: Integrate speed for the body. For each tail segment read heading and speed at time minus a lag that grows along the tail, and add a decaying sine at the brake so it flares and returns.
Timing: Dart from 0.35 s, stopped by 2.05 s; lag from 0 to 0.24 s root to tip; after the stop one flare, one return and a smaller swing, each about half the last; nip at 3.05 s. Total 4.5 s.
Review: Step through 1.9 to 2.6 s: on the frames where the head stops, the tip is still travelling forward and the tail stays attached. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-008"></a>

## 008 Idle Breathing and Sway

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Calm / Lifelike
- **Use cases**　Narrative shot / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/008.mp4) · [HTML](atlas.en.html#entry-008)

- **In this clip**　Robot, screw, lamp, pegboard and tools are drawn in shaders, the screen face from glowing shapes. Periodic functions drive breath, head and antenna, with the peek and kick layered on top.
- **Source**　[films/008/film.js](studio/films/008/film.js) · `node guide/kit/kit.mjs render studio/films/008 --force`
- **Reference scene**　On a night-time workbench a small mint-white robot dozes, its chest rising and falling. A brass screw rolls to its foot; it opens one eye, then the other, looks, kicks the screw away and goes back to sleep.
- **Uses or shot design**　Add subtle cyclic motion to an otherwise still interface, ornament, or character.
- **Visual intent**　Even at rest it reads as alive: a slight swell of the body, a slow indicator glow, a swaying antenna. The interruption raises a smile and then everything returns.
- **Implementation**　Give cyclic motion periods that divide the 6 s exactly so the loop closes. Wrap one-off actions in eases with zero speed at both ends that return to zero. Keep feet and seat anchored.
- **Timing and parameters**　One breath every 3 s, two in all; the screw touches at 2.25 s, first eye at 2.55 s, second at 3.2 s, kick at 3.95 s, eyes closed by about 4.7 s. Total 6 s.
- **Troubleshooting**　If the loop jumps, check periods divide the length and one-off moves end at zero. If it looks frozen, widen the chest swell and antenna sway. If the light flickers, narrow the glow range.
- **Playback check**　Compare first and last frames side by side, then play twice and watch that speed is continuous across the seam.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Idle Breathing and Sway. Reference scene: On a night-time workbench a small mint-white robot dozes, its chest rising and falling. A brass screw rolls to its foot; it opens one eye, then the other, looks, kicks the screw away and goes back to sleep.
Implementation: Give cyclic motion periods that divide the 6 s exactly so the loop closes. Wrap one-off actions in eases with zero speed at both ends that return to zero. Keep feet and seat anchored.
Timing: One breath every 3 s, two in all; the screw touches at 2.25 s, first eye at 2.55 s, second at 3.2 s, kick at 3.95 s, eyes closed by about 4.7 s. Total 6 s.
Review: Compare first and last frames side by side, then play twice and watch that speed is continuous across the seam. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-009"></a>

## 009 Typewriter Reveal

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Opening / Captions / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/009.mp4) · [HTML](atlas.en.html#entry-009)

- **In this clip**　The cursor advances by the measured width of the line, pausing twice as the message arrives.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 009 --output out`
- **Reference scene**　Beside the window of a radio station on a rainy night, a shift log appears one character at a time. The cursor stops after “The last bus has crossed the bridge.”
- **Uses or shot design**　Characters appear one at a time in reading order, as in terminal output or a quotation.
- **Visual intent**　A message appears character by character in the shift log. The cursor waits at the end of the completed sentence, suggesting someone is still on duty at the station.
- **Implementation**　Lay out the complete text first. Reveal it one grapheme cluster at a time and time the pauses at punctuation separately.
- **Timing and parameters**　Start with 0.09–0.13 seconds per character and pause briefly after “last bus.” Once the sentence is complete, blink the cursor on a cycle of about 0.8 seconds. Lay out the text boxes in advance.
- **Troubleshooting**　If the message grows outward like a centered subtitle, lock the first character and the line width. Move only the cursor, placing it just to the right of the newest character. When the final character appears, the first should still occupy its original cell.
- **Playback check**　Keep grapheme clusters intact and prevent later characters from rewrapping the whole passage as they appear.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Typewriter Reveal. Reference scene: Beside the window of a radio station on a rainy night, a shift log appears one character at a time. The cursor stops after “The last bus has crossed the bridge.”
Implementation: Lay out the complete text first. Reveal it one grapheme cluster at a time and time the pauses at punctuation separately.
Timing: Start with 0.09–0.13 seconds per character and pause briefly after “last bus.” Once the sentence is complete, blink the cursor on a cycle of about 0.8 seconds. Lay out the text boxes in advance.
Review: Keep grapheme clusters intact and prevent later characters from rewrapping the whole passage as they appear. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-010"></a>

## 010 Staggered Word Reveal

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Opening / Captions / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/010.mp4) · [HTML](atlas.en.html#entry-010)

- **In this clip**　A darker headland keeps the three staggered title fragments legible against the surf.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 010 --output out`
- **Reference scene**　A gold-lit cliff line opens the Fog Cape coastal documentary. The title groups “Cross” and “the mountain pass” drop into place in turn, then “see the sea” spans the sea and sky.
- **Uses or shot design**　Groups of words arrive by meaning and assemble into a title.
- **Visual intent**　“Cross” and “the mountain pass” lead the reading. “See the sea” follows as the payoff on a second level. The order of movement makes the hierarchy clear.
- **Implementation**　Group the text and measure each group's final bounds before calculating its offset and opacity.
- **Timing and parameters**　Start the first two groups about 0.15 seconds apart, then delay the final group by a further 0.25 seconds or so. Each group settles from about half a character height above its final position. Hold the last group for about 0.8 seconds.
- **Troubleshooting**　If the final group draws the eye first, delay the moment it reaches full brightness and shorten its entrance travel. With the sound muted, the words should still read naturally as one sentence on the first pass.
- **Playback check**　The full title reads in the correct order at a glance. Punctuation stays with its phrase.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Staggered Word Reveal. Reference scene: A gold-lit cliff line opens the Fog Cape coastal documentary. The title groups “Cross” and “the mountain pass” drop into place in turn, then “see the sea” spans the sea and sky.
Implementation: Group the text and measure each group's final bounds before calculating its offset and opacity.
Timing: Start the first two groups about 0.15 seconds apart, then delay the final group by a further 0.25 seconds or so. Each group settles from about half a character height above its final position. Hold the last group for about 0.8 seconds.
Review: The full title reads in the correct order at a glance. Punctuation stays with its phrase. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-011"></a>

## 011 Animated Handwritten Signature

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Handmade / Smooth
- **Use cases**　Opening / Ending
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/011.mp4) · [HTML](atlas.en.html#entry-011)

- **In this clip**　The handwriting is a set of time-stamped centerlines, rasterized into a height field on the GPU every frame, then shaded with refraction, highlights and shadows. A thread of syrup from the spout lands on the current pen point. For the lift, the same height field turns upright as a thin sheet.
- **Source**　[films/011/film.js](studio/films/011/film.js) · `node guide/kit/kit.mjs render studio/films/011 --force`
- **Reference scene**　At a sugar-painting stall in a night market, a copper ladle pours amber syrup onto a stone slab, writing Lina in one flowing script, dotting the i and drawing a long underline. A bamboo stick is pressed on, and the whole name is lifted against the lanterns, where it glows.
- **Uses or shot design**　A pen tip follows the original stroke order to complete a signature or inscription.
- **Visual intent**　Viewers first see the thread touch the stone and pull a stroke out of it, then watch the letters join in one gesture. The dot and underline finish the signature, and the written name becomes a glowing object you could hold.
- **Implementation**　Define the stroke order with Bézier centerlines, sample a point every 2 pixels and store when the pen reaches it. Draw only the segments reached by the current frame, combine them with max blending, thicken downstrokes, slow down on turns, then blur the field slightly and derive normals.
- **Timing and parameters**　Letters from 0.4 to 3.12 s. The dot lands at 3.46 s and spreads in about 2 frames, a hair-thin tail follows from 3.54 to 3.70 s, and the underline runs left to right from 3.98 to 4.38 s. The stick sticks at 4.8 s, the lift lasts from 4.98 to 5.95 s, and the shot holds until 7 s.
- **Troubleshooting**　If a second stroke shows up early at a crossing, clip segments by their timestamps instead of masking the whole path. If the writing tool hides the pen point, let it travel slightly ahead of the landing point, toward the side that has not been written yet.
- **Playback check**　Step through and confirm the landing point always sits at the end of the written line. At the crossing on the lower left of the L, the second stroke should appear only after the thread arrives. Downstrokes should be clearly heavier than upstrokes.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Animated Handwritten Signature. Reference scene: At a sugar-painting stall in a night market, a copper ladle pours amber syrup onto a stone slab, writing Lina in one flowing script, dotting the i and drawing a long underline. A bamboo stick is pressed on, and the whole name is lifted against the lanterns, where it glows.
Implementation: Define the stroke order with Bézier centerlines, sample a point every 2 pixels and store when the pen reaches it. Draw only the segments reached by the current frame, combine them with max blending, thicken downstrokes, slow down on turns, then blur the field slightly and derive normals.
Timing: Letters from 0.4 to 3.12 s. The dot lands at 3.46 s and spreads in about 2 frames, a hair-thin tail follows from 3.54 to 3.70 s, and the underline runs left to right from 3.98 to 4.38 s. The stick sticks at 4.8 s, the lift lasts from 4.98 to 5.95 s, and the shot holds until 7 s.
Review: Step through and confirm the landing point always sits at the end of the written line. At the crossing on the lower left of the L, the second stroke should appear only after the thread arrives. Downstrokes should be clearly heavier than upstrokes. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-012"></a>

## 012 Outline-to-Fill Reveal

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Showy / Rhythmic / Focused
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 108 frames · silent · [MP4](media/012.mp4) · [HTML](atlas.en.html#entry-012)

- **In this clip**　The empty glass letters read as outlines first. On the accent, a foaming liquid line shoots from the bottom to the top; bubbles keep rising and droplets slowly form on the glass. The openings in O, D and A stay clear.
- **Source**　[films/012/film.js](studio/films/012/film.js) · `node guide/kit/kit.mjs render studio/films/012 --force`
- **Reference scene**　In a turquoise studio at noon, four hollow glass letters spelling SODA stand on metal sockets on a white counter. A tap lever is pulled, orange soda surges up through the strokes, the bottle caps pop one by one and a striped straw drops into the O.
- **Uses or shot design**　Letter outlines appear first and fill on the accented beat.
- **Visual intent**　Make outline-to-fill physical: empty, there is only the edge of the glass; filled, the letters are solid.
- **Implementation**　One fragment shader raymarches rounded extrusions of 2D letter distance fields as glass shells, integrates liquid colour inside them up to an animated surface, and computes sun shadows and counter reflections analytically. Foam spray is drawn on a 2D canvas.
- **Timing and parameters**　4.5 s. Letters land at 0.26–0.56 s; they stay empty until 1.15 s; the lever winds up and pulls at 0.86–1.15 s; filling runs right to left, 0.065 s apart, 0.4 s each; caps pop at 1.75–2.02 s; the straw settles at 2.85 s.
- **Troubleshooting**　Lever swing and cap velocities were narrowed to stay inside the frame, and the counter reflection was toned down.
- **Playback check**　Frames through the fill were inspected: the surface moves continuously with no clipping; motion analysis reports no jumps.

**Adaptable production prompt**

~~~text
Create a 108-frame shot at 24 fps (1280 × 720) using Outline-to-Fill Reveal. Reference scene: In a turquoise studio at noon, four hollow glass letters spelling SODA stand on metal sockets on a white counter. A tap lever is pulled, orange soda surges up through the strokes, the bottle caps pop one by one and a striped straw drops into the O.
Implementation: One fragment shader raymarches rounded extrusions of 2D letter distance fields as glass shells, integrates liquid colour inside them up to an animated surface, and computes sun shadows and counter reflections analytically. Foam spray is drawn on a 2D canvas.
Timing: 4.5 s. Letters land at 0.26–0.56 s; they stay empty until 1.15 s; the lever winds up and pulls at 0.86–1.15 s; filling runs right to left, 0.065 s apart, 0.4 s each; caps pop at 1.75–2.02 s; the straw settles at 2.85 s.
Review: Frames through the fill were inspected: the surface moves continuously with no clipping; motion analysis reports no jumps. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-013"></a>

## 013 Closing Letter Spacing

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Opening / Ending
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 103 frames · silent · [MP4](media/013.mp4) · [HTML](atlas.en.html#entry-013)

- **In this clip**　The central O stays put while the others close in, the outer sheep travelling farther than the inner ones, quick to start and easing into place over the last half second. The dog runs across the foreground and lies down, tail wagging.
- **Source**　[films/013/film.js](studio/films/013/film.js) · `node guide/kit/kit.mjs render studio/films/013 --force`
- **Reference scene**　A sunny meadow seen from above at noon: five sheep with red letters painted on their backs graze apart. A sheepdog runs in and barks twice, the startled sheep bunch up, and their backs spell FLOCK; the middle one answers with a baa.
- **Uses or shot design**　Widely spaced letters draw together and lock into the finished title.
- **Visual intent**　Give the tightening of letter spacing a visible cause: a flock being herded together.
- **Implementation**　An instanced 3D scene: each back is made of about two thousand small wool balls, tinted red where they fall inside a letter mask. Grass, flowers and fence are placed once; sheep and dog are posed every frame, with soft shadows, depth of field and motion blur accumulated over many samples.
- **Timing and parameters**　4.3 s. Barks at 0.92 and 1.12 s; sheep set off between 1.18 and 1.5 s and are in place around 2.65 s; the middle sheep answers at 3.0 s; the camera pushes in slowly.
- **Troubleshooting**　Start offsets are about 0.75 of a letter width for the outer sheep and half that for the inner ones; the resting dog was moved clear of the heads and the frame edge.
- **Playback check**　Frames across the film show no sheep passing through one another; motion analysis reports no jumps.

**Adaptable production prompt**

~~~text
Create a 103-frame shot at 24 fps (1280 × 720) using Closing Letter Spacing. Reference scene: A sunny meadow seen from above at noon: five sheep with red letters painted on their backs graze apart. A sheepdog runs in and barks twice, the startled sheep bunch up, and their backs spell FLOCK; the middle one answers with a baa.
Implementation: An instanced 3D scene: each back is made of about two thousand small wool balls, tinted red where they fall inside a letter mask. Grass, flowers and fence are placed once; sheep and dog are posed every frame, with soft shadows, depth of field and motion blur accumulated over many samples.
Timing: 4.3 s. Barks at 0.92 and 1.12 s; sheep set off between 1.18 and 1.5 s and are in place around 2.65 s; the middle sheep answers at 3.0 s; the camera pushes in slowly.
Review: Frames across the film show no sheep passing through one another; motion analysis reports no jumps. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-014"></a>

## 014 Rolling Type

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Retro / Rhythmic
- **Use cases**　Data explanation / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 96 frames · silent · [MP4](media/014.mp4) · [HTML](atlas.en.html#entry-014)

- **In this clip**　All four wheels start together and brake from left to right about 0.1 s apart, the right-hand ones travelling farther; the lock jolts at each stop. At rest each window holds exactly one letter at equal width.
- **Source**　[films/014/film.js](studio/films/014/film.js) · `node guide/kit/kit.mjs render studio/films/014 --force`
- **Reference scene**　In morning sun before a yellow roller shutter, a brass combination lock holds a chain to a cobalt-blue bicycle. A winding key on the side is twisted and released; four wheels roll from LOCK to OPEN, the shackle springs open and the chain slides away.
- **Uses or shot design**　A column of characters rolls vertically until the selected digit or word stops within the window.
- **Visual intent**　Give rolling type a visible mechanism and a payoff: land on the right word and the lock opens.
- **Implementation**　One fragment shader raymarches the lock body, bezels, shackle, chain, frame and wheel as distance fields; the letter wheels are cylinders that sample a letter atlas by rotation angle. Several sub-frames are averaged for motion blur.
- **Timing and parameters**　4 s. The key winds at 0.28–0.66 s; wheels start at 0.72 s and stop with a small detent bounce at 1.86, 1.96, 2.06 and 2.17 s; the shackle pops at 2.40 s and swings at 2.62–3.04 s; the chain drops from 2.66 s; the camera eases back at 2.3–3.05 s.
- **Troubleshooting**　Divider lines between letter cells were removed so no neighbouring edge shows at rest; the shackle spring and the camera pull-back were softened.
- **Playback check**　Consecutive frames through the unlocking move continuously; motion analysis reports no jumps.

**Adaptable production prompt**

~~~text
Create a 96-frame shot at 24 fps (1280 × 720) using Rolling Type. Reference scene: In morning sun before a yellow roller shutter, a brass combination lock holds a chain to a cobalt-blue bicycle. A winding key on the side is twisted and released; four wheels roll from LOCK to OPEN, the shackle springs open and the chain slides away.
Implementation: One fragment shader raymarches the lock body, bezels, shackle, chain, frame and wheel as distance fields; the letter wheels are cylinders that sample a letter atlas by rotation angle. Several sub-frames are averaged for motion blur.
Timing: 4 s. The key winds at 0.28–0.66 s; wheels start at 0.72 s and stop with a small detent bounce at 1.86, 1.96, 2.06 and 2.17 s; the shackle pops at 2.40 s and swings at 2.62–3.04 s; the chain drops from 2.66 s; the camera eases back at 2.3–3.05 s.
Review: Consecutive frames through the unlocking move continuously; motion analysis reports no jumps. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-015"></a>

## 015 Footage Inside Letterforms

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Spatial depth / Showy
- **Use cases**　Opening / Transition
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/015.mp4) · [HTML](atlas.en.html#entry-015)

- **In this clip**　A stationary mountain image fills a growing letter mask until the upright of the L covers the frame.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 015 --output out`
- **Reference scene**　A mountain lake first appears inside the heavy strokes of ALPS. The camera passes through the upright of the L into a wide view of the same snowy peaks and water.
- **Uses or shot design**　Footage appears only inside the letter strokes, then the camera pushes through into the scene.
- **Visual intent**　Let viewers read ALPS before pushing through one broad stem into the same mountain-and-lake scene. The letterform becomes a window onto the landscape.
- **Implementation**　Render the text to an alpha mask and sample the underlying footage wherever the mask covers it.
- **Timing and parameters**　Allow about 0.6 seconds to read the title, then zoom continuously toward the ridge inside the chosen letter stem. Remove the mask once the stem covers all four corners. Let the footage continue moving for about 0.3 seconds.
- **Troubleshooting**　If a black corner appears or a peak drifts during the move through the letter, choose a wider stroke and lock the zoom to the same point on the ridge. Step through the transition. The last visible letter edge should pass out of frame.
- **Playback check**　The title is legible at the start and the enlarging mask edge remains sharp.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Footage Inside Letterforms. Reference scene: A mountain lake first appears inside the heavy strokes of ALPS. The camera passes through the upright of the L into a wide view of the same snowy peaks and water.
Implementation: Render the text to an alpha mask and sample the underlying footage wherever the mask covers it.
Timing: Allow about 0.6 seconds to read the title, then zoom continuously toward the ridge inside the chosen letter stem. Remove the mask once the stem covers all four corners. Let the footage continue moving for about 0.3 seconds.
Review: The title is legible at the start and the enlarging mask edge remains sharp. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-016"></a>

## 016 Glyph Morph

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Smooth / High contrast
- **Use cases**　Opening / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 101 frames · silent · [MP4](media/016.mp4) · [HTML](atlas.en.html#entry-016)

- **In this clip**　The first stroke only widens the word, the second swells the strokes, the third adds more weight and leans it right. The feet stay on one line on the floor, the counters of P and U stay open, and the latex brightens from dark red as it stretches.
- **Source**　[films/016/film.js](studio/films/016/film.js) · `node guide/kit/kit.mjs render studio/films/016 --force`
- **Reference scene**　In a bubble-gum-pink studio, skinny red balloons twisted into PUFF stand on the floor with a hand pump hooked to them. Three strokes of the pump make the letters wider, then heavier, then slanted, and the four knots spurt confetti.
- **Uses or shot design**　Vary a typeface's width, weight, or slant continuously to emphasize a change of tone.
- **Visual intent**　Turn variable-font axes into a physical action: each pump stroke drives one change.
- **Implementation**　One fragment shader raymarches the letters as chains of capsules along stroke centrelines: endpoints follow width and slant, and radius is the weight. Soft shadows, latex highlights and the studio reflection are computed live; confetti is projected onto a 2D canvas.
- **Timing and parameters**　4.2 s. The handle winds up at 0.3–0.75 s; it pushes down at 0.78, 1.20 and 1.62 s, each change arriving 0.07 s later and taking about 0.24 s with overshoot; confetti bursts from 2.42 s, 0.11 s apart; the final form then quivers.
- **Troubleshooting**　Curved strokes were subdivided further and joined without blending to remove bumps, and finer shadow steps with looser bounds removed blocky patterns on the wall.
- **Playback check**　Sampled frames of both ends and the middle show a steady baseline and open counters; motion analysis reports no jumps.

**Adaptable production prompt**

~~~text
Create a 101-frame shot at 24 fps (1280 × 720) using Glyph Morph. Reference scene: In a bubble-gum-pink studio, skinny red balloons twisted into PUFF stand on the floor with a hand pump hooked to them. Three strokes of the pump make the letters wider, then heavier, then slanted, and the four knots spurt confetti.
Implementation: One fragment shader raymarches the letters as chains of capsules along stroke centrelines: endpoints follow width and slant, and radius is the weight. Soft shadows, latex highlights and the studio reflection are computed live; confetti is projected onto a 2D canvas.
Timing: 4.2 s. The handle winds up at 0.3–0.75 s; it pushes down at 0.78, 1.20 and 1.62 s, each change arriving 0.07 s later and taking about 0.24 s with overshoot; confetti bursts from 2.42 s, 0.11 s apart; the final form then quivers.
Review: Sampled frames of both ends and the middle show a steady baseline and open counters; motion analysis reports no jumps. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-017"></a>

## 017 Word-by-Word Highlighting

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Focused / Rhythmic
- **Use cases**　Captions / Talking heads and interviews
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/017.mp4) · [HTML](atlas.en.html#entry-017)

- **In this clip**　The whole line stays readable. The boots land exactly as each word starts, the word turns yellow with a warm rim within a frame or two and returns to white in the pauses; droplets and ripples mark each landing.
- **Source**　[films/017/film.js](studio/films/017/film.js) · `node guide/kit/kit.mjs render studio/films/017 --force`
- **Reference scene**　Four wet stepping stones stand in shallow water just after rain, painted with the Chinese line “The rain has stopped, let's set off now”. A pair of red rain boots hops from stone to stone with the voice; the stepped-on word turns yellow, and at the end they splash into the water.
- **Uses or shot design**　The word being spoken changes color while the surrounding words remain visible for context.
- **Visual intent**　Give the spoken word a visible pointer: wherever the foot lands is where the sentence is.
- **Implementation**　Word onsets and ends are measured from the energy envelope of the voice track. One fragment shader draws stones, boots, reflective water and ripples, with the words printed from a texture; droplets are projected onto a 2D canvas. Voice and splashes are combined into one audio track.
- **Timing and parameters**　5 s. Onsets at 0.64, 1.76, 2.44 and 3.12 s; ends at 1.34, 2.20, 2.90 and 3.68 s; each jump starts about 0.3 s before landing; colour in 0.055 s, out 0.12 s; the final splash is at 4.22 s.
- **Troubleshooting**　The boot tops were opened and the boots enlarged, the ray start raised so they are not clipped mid-air, and the last landing moved to the foreground so it does not cover the final word.
- **Playback check**　Sampled frames of take-offs and landings show no interpenetration; motion analysis reports no jumps; the film carries a mono AAC track.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Word-by-Word Highlighting. Reference scene: Four wet stepping stones stand in shallow water just after rain, painted with the Chinese line “The rain has stopped, let's set off now”. A pair of red rain boots hops from stone to stone with the voice; the stepped-on word turns yellow, and at the end they splash into the water.
Implementation: Word onsets and ends are measured from the energy envelope of the voice track. One fragment shader draws stones, boots, reflective water and ripples, with the words printed from a texture; droplets are projected onto a 2D canvas. Voice and splashes are combined into one audio track.
Timing: 5 s. Onsets at 0.64, 1.76, 2.44 and 3.12 s; ends at 1.34, 2.20, 2.90 and 3.68 s; each jump starts about 0.3 s before landing; colour in 0.055 s, out 0.12 s; the final splash is at 4.22 s.
Review: Sampled frames of take-offs and landings show no interpenetration; motion analysis reports no jumps; the film carries a mono AAC track. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-018"></a>

## 018 Karaoke Color Sweep

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Rhythmic / Smooth / Focused
- **Use cases**　Captions / Music synchronization
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/018.mp4) · [HTML](atlas.en.html#entry-018)
- **English captions**　[WebVTT](media/captions/018.en.vtt)

- **In this clip**　The sweep advances across each character in its own vocal interval while grooves turn under the stylus.
- **Source**　[caption.js](studio/caption.js) · `python3 studio/make.py 018 --output out`
- **Reference scene**　A stylus lands on a spinning record. As the singer delivers “The wind blows over the ridge,” a gold highlight travels through the lyric from left to right.
- **Uses or shot design**　Color sweeps continuously along one line in time with the singing.
- **Visual intent**　The gold travels from the opening word, “wind,” to the final word, “hill.” The last character fills gradually over the sustained note, making the lengthening melody visible.
- **Implementation**　Assign a duration to each syllable and clip a horizontal color band to the glyph shapes.
- **Timing and parameters**　Use the recording to map the sweep between each character's left and right edges to its sung syllable. On the final syllable, gǎng, let the color sweep last for the entire sustained note. Only cross into the next character once the preceding one has been sung.
- **Troubleshooting**　If a constant sweep rushes through a long final note, reallocate each character's interval to match its sung duration. Watch the last stroke on the final beat. The gold should reach its end just as the voice trails off.
- **Playback check**　The sweep continues through sustained notes, and the first word on a new line waits for its beat.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Karaoke Color Sweep. Reference scene: A stylus lands on a spinning record. As the singer delivers “The wind blows over the ridge,” a gold highlight travels through the lyric from left to right.
Implementation: Assign a duration to each syllable and clip a horizontal color band to the glyph shapes.
Timing: Use the recording to map the sweep between each character's left and right edges to its sung syllable. On the final syllable, gǎng, let the color sweep last for the entire sustained note. Only cross into the next character once the preceding one has been sung.
Review: The sweep continues through sustained notes, and the first word on a new line waits for its beat. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-019"></a>

## 019 Caption Roll-Up by Phrase

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Information and interface
- **Perceptual effect**　Smooth / Layered reveal
- **Use cases**　Ending / Captions / Talking heads and interviews
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 168 frames · audio · [MP4](media/019.mp4) · [HTML](atlas.en.html#entry-019)
- **English captions**　[WebVTT](media/captions/019.en.vtt)

- **In this clip**　Each new sentence rests on the same baseline. Its predecessor rolls up and loses opacity.
- **Source**　[caption.js](studio/caption.js) · `python3 studio/make.py 019 --output out`
- **Reference scene**　The camera slowly pushes toward a mountain lake at dawn. Three sentences roll upward from a shared position at lower left.
- **Uses or shot design**　As a new sentence arrives, the previous one moves up a line or fades out.
- **Visual intent**　Each new sentence settles on the same line. The older one moves up, leaving the peaks and lake visible above the captions.
- **Implementation**　Provide phrase breaks and timecodes. Reserve fixed slots for the current and previous phrases.
- **Timing and parameters**　Try line spacing of about 1.3 times the type size. When the phrase changes, shift the text by one line over 0.18–0.25 seconds. Trigger the move at a natural phrase break and fade the old phrase slightly as it rises.
- **Troubleshooting**　If two lines overlap and become difficult to read, increase the leading and start fading the previous line earlier. Play it one line at a time. Viewers should be able to wait at a fixed position for the first character of the next line.
- **Playback check**　Keep meaning groups intact and ensure that controls along the bottom of a phone do not cover the captions.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Caption Roll-Up by Phrase. Reference scene: The camera slowly pushes toward a mountain lake at dawn. Three sentences roll upward from a shared position at lower left.
Implementation: Provide phrase breaks and timecodes. Reserve fixed slots for the current and previous phrases.
Timing: Try line spacing of about 1.3 times the type size. When the phrase changes, shift the text by one line over 0.18–0.25 seconds. Trigger the move at a natural phrase break and fade the old phrase slightly as it rises.
Review: Keep meaning groups intact and ensure that controls along the bottom of a phone do not cover the captions. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-020"></a>

## 020 Name Lower Third

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Layered reveal
- **Use cases**　Captions / Talking heads and interviews / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 118 frames · silent · [MP4](media/020.mp4) · [HTML](atlas.en.html#entry-020)

- **In this clip**　Two reveals bring in the name ahead of the occupation. The potter’s face stays clear of the mark.
- **Source**　[caption.js](studio/caption.js) · `python3 studio/make.py 020 --output out`
- **Reference scene**　Potter Lin Qi sits behind a worktable, steadying a ceramic vase. An indigo lower third opens along the table edge, followed by the name and occupation.
- **Uses or shot design**　On a person's first appearance, their name and role unfold from a backing panel.
- **Visual intent**　The indigo panel occupies the empty space along the table. Viewers read Lin Qi's name before the occupation, with the potter's mouth and both hands fully visible.
- **Implementation**　Size the backing panel from the measured text layout. Open the panel before revealing the type.
- **Timing and parameters**　Expand the panel in 0.25 seconds to the measured width of the name plus half a character of padding on either side. Bring in the name about 0.12 seconds before the job title. Once both lines are fully visible, hold for about 1.5 seconds.
- **Troubleshooting**　If the name looks clipped even though the panel is wide enough, finish expanding the panel earlier and reveal the letters later. Check the interview frame where the potter reaches farthest. The hand should clear the lower third.
- **Playback check**　Long names remain complete, and the lower third leaves the mouth and important gestures visible.

**Adaptable production prompt**

~~~text
Create a 118-frame shot at 24 fps (1280 × 720) using Name Lower Third. Reference scene: Potter Lin Qi sits behind a worktable, steadying a ceramic vase. An indigo lower third opens along the table edge, followed by the name and occupation.
Implementation: Size the backing panel from the measured text layout. Open the panel before revealing the type.
Timing: Expand the panel in 0.25 seconds to the measured width of the name plus half a character of padding on either side. Bring in the name about 0.12 seconds before the job title. Once both lines are fully visible, hold for about 1.5 seconds.
Review: Long names remain complete, and the lower third leaves the mouth and important gestures visible. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-021"></a>

## 021 Tracked Callout and Leader Line

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Smooth
- **Use cases**　Captions / Product showcase / Tutorial / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 156 frames · silent · [MP4](media/021.mp4) · [HTML](atlas.en.html#entry-021)

- **In this clip**　White leader lines and rings stay pinned to the kingfisher's eye and the fish's head while the labels spring after them about 0.18 seconds late, and a dotted track trails the tip during the dive. When water and bubbles hide a target, its line retracts, its label moves aside to wait and the green dot turns amber. Both lines snap back as the bird bursts out with the fish.
- **Source**　[films/021/film.js](studio/films/021/film.js) · `node guide/kit/kit.mjs render studio/films/021 --force`
- **Reference scene**　A pond at dawn, seen half above and half below the waterline. A kingfisher dives from a dead branch, seizes a small fish and flies to a second perch, with a leader line following each of them.
- **Uses or shot design**　A text bubble or arrow follows a moving person or component.
- **Visual intent**　Viewers first learn the two targets, then see that the tip holds firm while the label runs half a beat behind. When the lines drop and return to the same bird and the same fish, it is clear the identity was never swapped.
- **Implementation**　Give each target an anchor for every frame (from tracked points or hand-set keyframes on live footage) and draw the ring and line end directly on it. Run anchor plus offset through a second-order spring to place the label, precomputed at a fixed time step. While a target is lost, freeze the label or move it to a parking spot, and push two labels apart vertically if they come too close.
- **Timing and parameters**　Lock the bird at 0.26 s and the fish at 1.3 s. Use a 1.35 Hz label spring with damping 0.78. On loss, retract the line in 0.14 s, open four corner brackets and blink the dot 2.2 times a second. On reacquisition, extend the line in 0.13 s and shrink the ring from 2.4 times its size.
- **Troubleshooting**　If labels shake or ghost, draw them and their lines at whole-frame times and leave them out of motion blur. If two labels collide, give them separate offsets and enforce a minimum gap. If a returning line sweeps across the subject, park the waiting label beside the spot where the target will reappear.
- **Playback check**　Step through frame by frame and confirm the tip stays on the eye. Between 2.0 and 3.4 seconds, each line should drop and return on the same target. In the dive the label should clearly trail behind, and no label should enter the top right corner.

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Tracked Callout and Leader Line. Reference scene: A pond at dawn, seen half above and half below the waterline. A kingfisher dives from a dead branch, seizes a small fish and flies to a second perch, with a leader line following each of them.
Implementation: Give each target an anchor for every frame (from tracked points or hand-set keyframes on live footage) and draw the ring and line end directly on it. Run anchor plus offset through a second-order spring to place the label, precomputed at a fixed time step. While a target is lost, freeze the label or move it to a parking spot, and push two labels apart vertically if they come too close.
Timing: Lock the bird at 0.26 s and the fish at 1.3 s. Use a 1.35 Hz label spring with damping 0.78. On loss, retract the line in 0.14 s, open four corner brackets and blink the dot 2.2 times a second. On reacquisition, extend the line in 0.13 s and shrink the ring from 2.4 times its size.
Review: Step through frame by frame and confirm the tip stays on the eye. Between 2.0 and 3.4 seconds, each line should drop and return on the same target. In the dive the label should clearly trail behind, and no label should enter the top right corner. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-022"></a>

## 022 Circles and Highlighter Strokes

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Handmade
- **Use cases**　Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 110 frames · silent · [MP4](media/022.mp4) · [HTML](atlas.en.html#entry-022)

- **In this clip**　A lime chisel tip lands at an angle and brushes across the whole time in 0.34 s, leaving a pool of ink where it starts and ragged top and bottom edges. A red pen follows an open hand-drawn ellipse for 0.42 s and flicks past its own starting point. Both marks multiply onto the ticket, so the lettering stays black.
- **Source**　[films/022/film.js](studio/films/022/film.js) · `node guide/kit/kit.mjs render studio/films/022 --force`
- **Reference scene**　A train ticket lies on a blue painted table by a window in the morning. A highlighter sweeps across the 07:40 departure time, a red pen circles platform 3, and the ticket is picked up for a closer look.
- **Uses or shot design**　A drawn circle, underline, or transparent marker sweeps over a key field.
- **Visual intent**　The eye goes to the time first and the platform second, as if someone were marking the two things that matter right in front of you. After both marks the ticket still reads word for word.
- **Implementation**　Build each mark from the bounds of its target. The highlight is a quadrilateral with noisy edges whose right end advances with progress, and the circle is a list of ellipse points revealed up to the current progress, both blended with multiply. Read the pen tip from the same progress value and let its height above the paper drive the offset and blur of its shadow.
- **Timing and parameters**　Highlight from 0.82 to 1.16 s, change pens, then circle from 2.02 to 2.44 s. At 3.45 s dip the ticket slightly and lift it over 0.6 s. The camera pushes in on the time, pans to the platform, pulls back to the whole ticket and eases in as it rises.
- **Troubleshooting**　If the highlight greys out the type, use multiply instead of laying a translucent color over it. If the red loop crowds a nearby label, move its center down and shorten the vertical radius. If pen and mark drift apart, drive both from one progress function.
- **Playback check**　Step through and confirm the tip stays at the leading end of each mark, the highlighted digits remain crisp and the loop never cuts into the platform label or the number.

**Adaptable production prompt**

~~~text
Create a 110-frame shot at 24 fps (1280 × 720) using Circles and Highlighter Strokes. Reference scene: A train ticket lies on a blue painted table by a window in the morning. A highlighter sweeps across the 07:40 departure time, a red pen circles platform 3, and the ticket is picked up for a closer look.
Implementation: Build each mark from the bounds of its target. The highlight is a quadrilateral with noisy edges whose right end advances with progress, and the circle is a list of ellipse points revealed up to the current progress, both blended with multiply. Read the pen tip from the same progress value and let its height above the paper drive the offset and blur of its shadow.
Timing: Highlight from 0.82 to 1.16 s, change pens, then circle from 2.02 to 2.44 s. At 3.45 s dip the ticket slightly and lift it over 0.6 s. The camera pushes in on the time, pans to the platform, pulls back to the whole ticket and eases in as it rises.
Review: Step through and confirm the tip stays at the leading end of each mark, the highlighted digits remain crisp and the loop never cuts into the platform label or the number. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-023"></a>

## 023 Draw-On Linework

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Opening / Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 185 frames · silent · [MP4](media/023.mp4) · [HTML](atlas.en.html#entry-023)

- **In this clip**　Five paths advance by arc length, each in its own time window, with the skier always at the leading end and facing along the tangent. Between strokes the skier leaves the ground and turns in the air, which is the pen lift. The grooves are written into a height map that a shader lights from the sun's direction, giving a bright rim and a blue shadow side, with pits and clumps of snow where the skis take off and land.
- **Source**　[films/023/film.js](studio/films/023/film.js) · `node guide/kit/kit.mjs render studio/films/023 --force`
- **Reference scene**　A snowfield at noon, seen from above. A skier in a red jacket carves grooves into fresh snow, drawing a spouting whale in five strokes, then hops aside and stops.
- **Uses or shot design**　A line extends gradually as though it were being drawn.
- **Visual intent**　At first there is only a handsome curve. As the camera draws back, the tail, mouth, fin, eye and spout arrive one by one until the whale is unmistakable.
- **Implementation**　Write each stroke as a path string, resample it, accumulate arc length and reveal it up to the current time. Paint the travelled part into a grayscale height map with a raised lip and a sunken center, and derive normals and self-shadowing from height differences in the fragment shader. Write nothing into the map while the pen is lifted.
- **Timing and parameters**　Body 0 to 3.7 s, mouth 4.15 to 4.62, fin 4.98 to 5.46, eye 5.8 to 6.08, spout 6.34 to 6.95, then a final hop that lands at about 7.4 s. The camera eases from 2.05x out to 0.99x.
- **Troubleshooting**　If a stray line joins two strokes, build each stroke as its own path and only move the character during a jump. If a groove looks painted on the surface, check that the height map has a raised lip and that the normals share one light direction.
- **Playback check**　At 3 s a large curve and the tail should already read. No line should cross the snow during a jump. In the last frame all five strokes are complete and the skier stands clear of them.

**Adaptable production prompt**

~~~text
Create a 185-frame shot at 24 fps (1280 × 720) using Draw-On Linework. Reference scene: A snowfield at noon, seen from above. A skier in a red jacket carves grooves into fresh snow, drawing a spouting whale in five strokes, then hops aside and stops.
Implementation: Write each stroke as a path string, resample it, accumulate arc length and reveal it up to the current time. Paint the travelled part into a grayscale height map with a raised lip and a sunken center, and derive normals and self-shadowing from height differences in the fragment shader. Write nothing into the map while the pen is lifted.
Timing: Body 0 to 3.7 s, mouth 4.15 to 4.62, fin 4.98 to 5.46, eye 5.8 to 6.08, spout 6.34 to 6.95, then a final hop that lands at about 7.4 s. The camera eases from 2.05x out to 0.99x.
Review: At 3 s a large curve and the tail should already read. No line should cross the snow during a jump. In the last frame all five strokes are complete and the skier stands clear of them. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-024"></a>

## 024 Motion Path and Auto-Orientation

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Motion
- **Perceptual effect**　Smooth / Lifelike
- **Use cases**　Tutorial / Map tour
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 149 frames · silent · [MP4](media/024.mp4) · [HTML](atlas.en.html#entry-024)

- **In this clip**　Each car takes the track positions of its two axles, and the line between them sets its heading and pitch, so the three cars sit at different angles in a bend and the engine tips up first on the bridge. Speed follows the terrain, slow uphill, quick downhill and checked into the hairpin, after a small backward crouch before starting.
- **Source**　[films/024/film.js](studio/films/024/film.js) · `node guide/kit/kit.mjs render studio/films/024 --force`
- **Reference scene**　On a wooden floor in slanting afternoon light, a three-car toy train runs a winding track, passing under an arch, climbing a block bridge, rounding a hairpin and finally knocking over a tower of blocks.
- **Uses or shot design**　An arrow or small vehicle follows a curved route.
- **Visual intent**　Viewers follow the engine, watch the cars swing through the curve one after another, and get the crash as a small payoff at the end.
- **Implementation**　Make the route a spline with accumulated arc length and sample it by distance. Do not orient a vehicle from the tangent at its center. Take the front and rear axle points, put the body at their midpoint and aim it along the line between them, and offset each following car by its length along the arc. Integrate speed from slope and curvature in advance and look it up by time.
- **Timing and parameters**　Start at 0.22 s and reach cruising speed within 0.6 s. Climb the bridge at about 1.6 s, take the hairpin from 3 to 4.5 s and hit the blocks at 4.95 s. The blocks land over 0.34 to 0.72 s with a small bounce.
- **Troubleshooting**　If a car cuts across a bend, position it from its two axle points. If the heading suddenly flips 180 degrees, derive it directly from the direction vector instead of interpolating between angles. If cars overlap, space them by more than a car length.
- **Playback check**　Freeze on the hairpin and confirm every wheel sits in a groove while the three cars point different ways. The bodies should pitch with the bridge, and the tower must not move before the impact.

**Adaptable production prompt**

~~~text
Create a 149-frame shot at 24 fps (1280 × 720) using Motion Path and Auto-Orientation. Reference scene: On a wooden floor in slanting afternoon light, a three-car toy train runs a winding track, passing under an arch, climbing a block bridge, rounding a hairpin and finally knocking over a tower of blocks.
Implementation: Make the route a spline with accumulated arc length and sample it by distance. Do not orient a vehicle from the tangent at its center. Take the front and rear axle points, put the body at their midpoint and aim it along the line between them, and offset each following car by its length along the arc. Integrate speed from slope and curvature in advance and look it up by time.
Timing: Start at 0.22 s and reach cruising speed within 0.6 s. Climb the bridge at about 1.6 s, take the hairpin from 3 to 4.5 s and hit the blocks at 4.95 s. The blocks land over 0.34 to 0.72 s with a small bounce.
Review: Freeze on the hairpin and confirm every wheel sits in a groove while the three cars point different ways. The bodies should pitch with the bridge, and the tower must not move before the impact. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-025"></a>

## 025 Contour Morphing

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Smooth / Handmade
- **Use cases**　Opening / Transition
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/025.mp4) · [HTML](atlas.en.html#entry-025)

- **In this clip**　The rabbit and teapot outlines are cut at matching landmarks, resampled to 160 points and blended point by point, with the ears shrinking into the lid knob first, the spout reaching out last and the handle hole opening from a single point. The GPU computes a distance field for the changing outline, tears the edge with noise and lights it as a height field.
- **Source**　[films/025/film.js](studio/films/025/film.js) · `node guide/kit/kit.mjs render studio/films/025 --force`
- **Reference scene**　Under a blue sky after rain, a rabbit-shaped cloud twitches its ears, turns into a teapot, tips over and pours rain from the spout until a drooping poppy lifts its head and blooms.
- **Uses or shot design**　One closed silhouette changes continuously into another.
- **Visual intent**　Viewers recognize the rabbit, watch it become a teapot piece by piece and then see why it changed, which is to water the flower.
- **Implementation**　Split both outlines at the same landmarks, give each segment the same point count and keep winding and start point identical. Interpolate point by point, staggering segments and smoothing the delays between neighbors. Treat the hole as its own contour that grows from its centroid. Render only from the signed distance field of the current outline, so the material and the morph stay independent.
- **Timing and parameters**　Ears twitch from 0.1 to 0.75 s, a squash anticipates at 0.8 s, the morph runs from 1.1 to 2.3 s while the cloud rises, the pot tips at 2.55 s, rain falls from 2.95 to 4.9 s, the stem springs up at 3.45 s and the flower opens from 3.7 to 4.55 s.
- **Troubleshooting**　If in-between frames knot, match the outlines landmark to landmark instead of by total arc length. If the transition looks like something melting, stagger the key features. Too much edge noise eats the silhouette, so keep it near 5% of the shape's width.
- **Playback check**　Freeze before and after the morph and confirm the rabbit and teapot read without captions. No in-between contour should cross itself, and sky must show through the handle.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Contour Morphing. Reference scene: Under a blue sky after rain, a rabbit-shaped cloud twitches its ears, turns into a teapot, tips over and pours rain from the spout until a drooping poppy lifts its head and blooms.
Implementation: Split both outlines at the same landmarks, give each segment the same point count and keep winding and start point identical. Interpolate point by point, staggering segments and smoothing the delays between neighbors. Treat the hole as its own contour that grows from its centroid. Render only from the signed distance field of the current outline, so the material and the morph stay independent.
Timing: Ears twitch from 0.1 to 0.75 s, a squash anticipates at 0.8 s, the morph runs from 1.1 to 2.3 s while the cloud rises, the pot tips at 2.55 s, rain falls from 2.95 to 4.9 s, the stem springs up at 3.45 s and the flower opens from 3.7 to 4.55 s.
Review: Freeze before and after the morph and confirm the rabbit and teapot read without captions. No in-between contour should cross itself, and sky must show through the handle. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-026"></a>

## 026 Shape Splitting and Merging

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Smooth / Dreamlike
- **Use cases**　Transition / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/026.mp4) · [HTML](atlas.en.html#entry-026)

- **In this clip**　Three flattened ellipsoids are joined by a smooth union into one distance field, with a neck that thins as they separate and a small tail that retracts after each break. On merging, a jet rises from the center, falls back and wobbles out. The mirror surface reflects softboxes, black flags, the mat and the magnet.
- **Source**　[films/026/film.js](studio/films/026/film.js) · `node guide/kit/kit.mjs render studio/films/026 --force`
- **Reference scene**　A pool of silver ferrofluid sits on a vermilion lab mat. A red and blue horseshoe magnet draws a second drop off to the right, swings around to draw a third to the left, then leaves, and the three rush back into one.
- **Uses or shot design**　One shape splits into several units, or several units merge in reverse.
- **Visual intent**　Viewers see one drop, watch it become two and then three that can be counted, and finally watch them crash back into one.
- **Implementation**　Ray march the smooth minimum of a few ellipsoids. Grow each child from inside the parent and shrink the parent so volume is conserved, represent the neck as a capsule whose radius narrows with separation and remove it past a threshold. Color comes from reflecting a procedural studio environment.
- **Timing and parameters**　Draw out the second drop from 0.9 to 1.55 s and the third from 2.15 to 2.72 s, hold about 0.7 s for counting, start the return at 3.82 s, collide at 4.12 s and let the wobble die out over about a second.
- **Troubleshooting**　If drops stay joined, reduce the smooth-union radius or spread them farther. If the total amount seems to swell or shrink, assign radii by the cube root of volume. If a neck snaps like a jump cut, thin it almost to nothing before removing it and add retracting tails at both ends.
- **Playback check**　At 3.3 s there should be exactly three separate drops. Step across each break and confirm no large piece vanishes, and that the merge throws up a single column.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Shape Splitting and Merging. Reference scene: A pool of silver ferrofluid sits on a vermilion lab mat. A red and blue horseshoe magnet draws a second drop off to the right, swings around to draw a third to the left, then leaves, and the three rush back into one.
Implementation: Ray march the smooth minimum of a few ellipsoids. Grow each child from inside the parent and shrink the parent so volume is conserved, represent the neck as a capsule whose radius narrows with separation and remove it past a threshold. Color comes from reflecting a procedural studio environment.
Timing: Draw out the second drop from 0.9 to 1.55 s and the third from 2.15 to 2.72 s, hold about 0.7 s for counting, start the return at 3.82 s, collide at 4.12 s and let the wobble die out over about a second.
Review: At 3.3 s there should be exactly three separate drops. Step across each break and confirm no large piece vanishes, and that the merge throws up a single column. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-027"></a>

## 027 Rope and Cord Sway

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Physics
- **Perceptual effect**　Shaky / Lifelike
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/027.mp4) · [HTML](atlas.en.html#entry-027)

- **In this clip**　Both ends of the line are fixed, and its shape is a sagging curve minus a traveling wave that flips at the far hook and shrinks as it goes. Each garment's top edge is pinned to the line, its hem follows on its own spring and the wall shadows are the same shapes drawn with an offset.
- **Source**　[films/027/film.js](studio/films/027/film.js) · `node guide/kit/kit.mjs render studio/films/027 --force`
- **Reference scene**　A clothesline hangs across a white courtyard wall in the afternoon. A broom taps it from below, a hump races along the line, each garment jumps in turn and one sock is flung into a basket.
- **Uses or shot design**　A thin line transmits a wave like a length of rope.
- **Visual intent**　The eye follows the hump as it lifts the yellow shirt, then the red dress and the teal towel, and sees it come back as a dip.
- **Implementation**　Solve a wave on a string with fixed ends by adding mirror images: the outgoing pulse minus its reflection from the other end, each damped exponentially by distance traveled, so both ends stay at zero. Take hanging points from the line and integrate a second-order spring for each hem in advance.
- **Timing and parameters**　The broom dips at 0.62 s and strikes at 0.82 s. The hump takes about 0.9 s to reach the right end and is back on the left around 2.5 s. The sock leaves the line near 1.7 s and lands a second later.
- **Troubleshooting**　If the whole line bobs and nothing seems to travel, shorten the pulse or slow the wave until the hump is well under a third of the span. If an end moves, check that the reflection is inverted and damped by path length. If clothes drift off the line, read their top edge straight from it.
- **Playback check**　Step through and confirm there is a single hump with a clear position, the hooks never move, the reflection points downward and every top edge stays on the line.

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Rope and Cord Sway. Reference scene: A clothesline hangs across a white courtyard wall in the afternoon. A broom taps it from below, a hump races along the line, each garment jumps in turn and one sock is flung into a basket.
Implementation: Solve a wave on a string with fixed ends by adding mirror images: the outgoing pulse minus its reflection from the other end, each damped exponentially by distance traveled, so both ends stay at zero. Take hanging points from the line and integrate a second-order spring for each hem in advance.
Timing: The broom dips at 0.62 s and strikes at 0.82 s. The hump takes about 0.9 s to reach the right end and is back on the left around 2.5 s. The sock leaves the line near 1.7 s and lands a second later.
Review: Step through and confirm there is a single hump with a clear position, the hooks never move, the reflection points downward and every top edge stays on the line. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-028"></a>

## 028 Evenly Spaced Repeats and Arrays

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Rhythmic / Layered reveal / Handmade
- **Use cases**　Opening / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/028.mp4) · [HTML](atlas.en.html#entry-028)

- **In this clip**　Three rings of stamps use an offset second impression. Brief pressure marks leave small variations in the ink.
- **Source**　[traces.js](studio/traces.js) · `python3 studio/make.py 028 --output out`
- **Reference scene**　An amber diamond-shaped stamp fills the inner ring, then completes the outer ring clockwise to form a sun motif on cotton paper.
- **Uses or shot design**　Icons appear at regular intervals along a curve, in concentric rings, or across a grid.
- **Visual intent**　Diamond-shaped stamps form the inner ring first and then lead the eye outward. Concentric negative spaces make the sun motif recognizable as soon as the ring closes.
- **Implementation**　Generate placement indices and calculate a rotation, scale and first visible frame for each copy.
- **Timing and parameters**　Divide each ring into N positions at intervals of 360°/N. Offset the second ring by half that angular spacing. Stamp each impression about 2 frames after the previous one, then hold the complete pattern for about 0.5 seconds.
- **Troubleshooting**　If a dark double impression appears at the seam, remove the copy at 360° that coincides with the one at 0°. Compare the final two impressions with the first two. All four should have consistent angular spacing and ink density.
- **Playback check**　Spacing stays even through curves, and a closed array does not duplicate its first element.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Evenly Spaced Repeats and Arrays. Reference scene: An amber diamond-shaped stamp fills the inner ring, then completes the outer ring clockwise to form a sun motif on cotton paper.
Implementation: Generate placement indices and calculate a rotation, scale and first visible frame for each copy.
Timing: Divide each ring into N positions at intervals of 360°/N. Offset the second ring by half that angular spacing. Stamp each impression about 2 frames after the previous one, then hold the complete pattern for about 0.5 seconds.
Review: Spacing stays even through curves, and a closed array does not duplicate its first element. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-029"></a>

## 029 Geometric Mask Reveal

- **Family**　Masks and Local Reveals
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Focused / Layered reveal
- **Use cases**　Opening / Transition / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/029.mp4) · [HTML](atlas.en.html#entry-029)

- **In this clip**　Two engraved metal shutters move away from the optical center. A highlight travels across the exposed lens.
- **Source**　[masks.js](studio/masks.js) · `python3 studio/make.py 029 --output out`
- **Reference scene**　A vertical slit first reveals a reflection at the center of an old camera lens. The shutters draw back symmetrically to uncover the leather-covered body and shutter release.
- **Uses or shot design**　An object gradually appears at the boundary of a window while remaining hidden outside it.
- **Visual intent**　A narrow opening first picks out the ring around the old camera lens. As the opening widens to both sides, it reveals the body and shutter, giving the lens the viewer's first glance.
- **Implementation**　Clip to a rectangle, circle or custom shape in local coordinates before drawing the object.
- **Timing and parameters**　Start the opening at about one tenth of the lens diameter and expand it to both sides over about 0.6 seconds. Slow slightly as the full lens comes into view, then reveal the camera shoulders and buttons.
- **Troubleshooting**　If the camera body stretches as the opening widens, fix the photograph's dimensions and move only the two crop edges. Watch the lens ring through the reveal. Its curvature and center should stay fixed.
- **Playback check**　As the mask moves, check that the window and its contents each use the correct coordinate system.

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Geometric Mask Reveal. Reference scene: A vertical slit first reveals a reflection at the center of an old camera lens. The shutters draw back symmetrically to uncover the leather-covered body and shutter release.
Implementation: Clip to a rectangle, circle or custom shape in local coordinates before drawing the object.
Timing: Start the opening at about one tenth of the lens diameter and expand it to both sides over about 0.6 seconds. Slow slightly as the full lens comes into view, then reveal the camera shoulders and buttons.
Review: As the mask moves, check that the window and its contents each use the correct coordinate system. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-030"></a>

## 030 Luma Matte

- **Family**　Masks and Local Reveals
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Opening / Transition
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 122 frames · silent · [MP4](media/030.mp4) · [HTML](atlas.en.html#entry-030)

- **In this clip**　Paper brightness controls when the sails, sunset and engraved waves appear. One threshold passes through the whole print.
- **Source**　[masks.js](studio/masks.js) · `python3 studio/make.py 030 --output out`
- **Reference scene**　On cotton paper, a woodcut of a fishing boat appears first on the lightest fibers. The mast, twin sails, shoreline and parallel cuts in the water gradually join into a complete print.
- **Uses or shot design**　Bright areas of a texture reveal the underlying image first, followed by darker areas.
- **Visual intent**　The sailboat first appears in scattered patches on the light paper fibers. The patches join into sails and sea, while individual details of the paper grain stay in the same places throughout.
- **Implementation**　Use a grayscale image as the threshold field. Apply a smooth threshold to determine coverage at each pixel.
- **Timing and parameters**　Sweep the threshold across the same paper-grain map throughout. Start with a transition band spanning 5%–10% of the grayscale range. Allow about 0.3 seconds at the beginning to see the fibers, then take the threshold past the most extreme value in the texture to complete the reveal.
- **Troubleshooting**　If the developing print looks like boiling noise, lock the texture in place and widen the threshold transition band. Follow one light fiber in the middle of the sail. It should go from faint to solid before the neighboring dark fiber follows.
- **Playback check**　The first and last states are clean, and intermediate tones progress without sudden jumps.

**Adaptable production prompt**

~~~text
Create a 122-frame shot at 24 fps (1280 × 720) using Luma Matte. Reference scene: On cotton paper, a woodcut of a fishing boat appears first on the lightest fibers. The mast, twin sails, shoreline and parallel cuts in the water gradually join into a complete print.
Implementation: Use a grayscale image as the threshold field. Apply a smooth threshold to determine coverage at each pixel.
Timing: Sweep the threshold across the same paper-grain map throughout. Start with a transition band spanning 5%–10% of the grayscale range. Allow about 0.3 seconds at the beginning to see the fibers, then take the threshold past the most extreme value in the texture to complete the reveal.
Review: The first and last states are clean, and intermediate tones progress without sudden jumps. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-031"></a>

## 031 Radial Scan and Sector Reveal

- **Family**　Masks and Local Reveals
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Smooth / Layered reveal
- **Use cases**　Opening / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 162 frames · silent · [MP4](media/031.mp4) · [HTML](atlas.en.html#entry-031)

- **In this clip**　A shader renders the world outside, with the deer built as smoothly blended rounded solids and several layers of pines. A separate glass layer tests each pixel's polar angle about the wiper pivot: wiped pixels show the sharp view, the rest show a blurred view under snow flakes. A ridge of snow piles ahead of the blade, arc-shaped water streaks and droplets remain behind it, and the car interior is drawn on top.
- **Source**　[films/031/film.js](studio/films/031/film.js) · `node guide/kit/kit.mjs render studio/films/031 --force`
- **Reference scene**　Seen from inside a car on a snowy night, the windshield is caked with snow. The wiper opens a clean fan of glass and there is a stag standing in the road. The car brakes, the stag turns to look, snow settles again, and the return stroke uncovers a fawn beside it. The stag lowers its head to the fawn.
- **Uses or shot design**　A circular area opens by angle, which can also indicate progress.
- **Visual intent**　At first nothing can be made out. As the fan opens, antlers and a muzzle suddenly appear behind the blade, so the viewer seems to wipe the stag into view.
- **Implementation**　Compare each pixel's polar angle about a pivot with the blade's current angle to choose between the clear layer and the covering layer. Invert the angle curve to find when a pixel was swept, and let the covering build up again from that moment. The same approach suits wipers, radar screens, progress rings and wiping fog off glass.
- **Timing and parameters**　From 0.63 to 0.85 s the blade dips back 3° in anticipation. From 0.85 to 2.10 s it sweeps from −80° to 68°, measured clockwise from straight up, easing over the first and last 22% and running at constant speed between. The car brakes at 1.75 s, and the return stroke runs from 4.05 to 5.15 s back to −77°. Wiped glass stays clear for at least 0.45 s.
- **Troubleshooting**　If the edge of the sector is hard to read, pile a bright ridge of snow ahead of the blade and leave some behind where the stroke ends. Snow that returns too quickly smears the fan away, so it must build up much more slowly than the blade moves. Average several blade angles within the shutter time to blur the fast stroke.
- **Playback check**　Between 1.5 and 1.9 s the edge of the clear area should stay a straight ray from the pivot, right against the blade. At 2.4 s the whole fan is open and snow still covers everything outside it.

**Adaptable production prompt**

~~~text
Create a 162-frame shot at 24 fps (1280 × 720) using Radial Scan and Sector Reveal. Reference scene: Seen from inside a car on a snowy night, the windshield is caked with snow. The wiper opens a clean fan of glass and there is a stag standing in the road. The car brakes, the stag turns to look, snow settles again, and the return stroke uncovers a fawn beside it. The stag lowers its head to the fawn.
Implementation: Compare each pixel's polar angle about a pivot with the blade's current angle to choose between the clear layer and the covering layer. Invert the angle curve to find when a pixel was swept, and let the covering build up again from that moment. The same approach suits wipers, radar screens, progress rings and wiping fog off glass.
Timing: From 0.63 to 0.85 s the blade dips back 3° in anticipation. From 0.85 to 2.10 s it sweeps from −80° to 68°, measured clockwise from straight up, easing over the first and last 22% and running at constant speed between. The car brakes at 1.75 s, and the return stroke runs from 4.05 to 5.15 s back to −77°. Wiped glass stays clear for at least 0.45 s.
Review: Between 1.5 and 1.9 s the edge of the clear area should stay a straight ray from the pivot, right against the blade. At 2.4 s the whole fan is open and snow still covers everything outside it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-032"></a>

## 032 Spotlight Window and Magnifier

- **Family**　Masks and Local Reveals
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Focused / High contrast
- **Use cases**　Product showcase / Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 153 frames · silent · [MP4](media/032.mp4) · [HTML](atlas.en.html#entry-032)

- **In this clip**　The whole top-down picture is one function of position: rice grains are randomly turned ellipsoids with normals and shadows from neighbours, and the ring is a torus lying under them. Outside the lens the original position is sampled and dimmed; inside, the position lens centre + (pixel − centre) / magnification is sampled instead, then the rim, handle and shadows are drawn.
- **Source**　[films/032/film.js](studio/films/032/film.js) · `node guide/kit/kit.mjs render studio/films/032 --force`
- **Reference scene**　A brass magnifier searches a bamboo sieve full of rice for a gold ring, overshoots, comes back, and a pair of chopsticks lifts the ring out while the glass follows.
- **Uses or shot design**　Darken the surroundings while illuminating or magnifying the important region.
- **Visual intent**　The surroundings darken so the eye has to follow the round glass. When the ring glints between grains, the viewer finds it at the same moment as the searcher.
- **Implementation**　Do not stretch a finished image to magnify it. Map each lens pixel back to source coordinates and evaluate the picture again, and multiply everything outside by a dimming factor. This suits map details, circuit boards and pointing out details in screenshots.
- **Timing and parameters**　The surroundings dim to roughly 70% between 0.4 and 0.9 s. Once centred at 3.25 s the magnification grows from 2× to 2.45× and the outside darkens a little more. From 4.35 s the chopsticks lift the ring over 0.85 s and the glass follows.
- **Troubleshooting**　A soft magnified view means a finished bitmap was scaled up; recompute it from coordinates instead. If the target drifts inside the glass, drive the sampling centre and the rim from the same point.
- **Playback check**　As the lens passes over the ring, the ring should only grow without its centre jumping.

**Adaptable production prompt**

~~~text
Create a 153-frame shot at 24 fps (1280 × 720) using Spotlight Window and Magnifier. Reference scene: A brass magnifier searches a bamboo sieve full of rice for a gold ring, overshoots, comes back, and a pair of chopsticks lifts the ring out while the glass follows.
Implementation: Do not stretch a finished image to magnify it. Map each lens pixel back to source coordinates and evaluate the picture again, and multiply everything outside by a dimming factor. This suits map details, circuit boards and pointing out details in screenshots.
Timing: The surroundings dim to roughly 70% between 0.4 and 0.9 s. Once centred at 3.25 s the magnification grows from 2× to 2.45× and the outside darkens a little more. From 4.35 s the chopsticks lift the ring over 0.85 s and the glass follows.
Review: As the lens passes over the ring, the ring should only grow without its centre jumping. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-033"></a>

## 033 Before-and-After Slider

- **Family**　Masks and Local Reveals
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Product showcase / Tutorial / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/033.mp4) · [HTML](atlas.en.html#entry-033)

- **In this clip**　The robot is a 3D distance field built from rounded boxes, capsules and rings. With one camera and one pose, each pixel picks one of two material sets depending on whether it is left of the slider: glossy red paint and chrome, or rust, chipped paint and dull metal. The backdrop switches to a faded tone, and the handle and labels sit on top.
- **Source**　[films/033/film.js](studio/films/033/film.js) · `node guide/kit/kit.mjs render studio/films/033 --force`
- **Reference scene**　A tin robot stands before a mint paper backdrop. A comparison slider sweeps across to show it rusty and chipped. Its key winds up, it walks left through the divider, turning from new back to old, and the slider finally chases it and makes it new again.
- **Uses or shot design**　A divider shows two states of the same composition side by side.
- **Visual intent**　A white line first splits one object into two eras; then the robot walks through it and the boundary travels across its own body.
- **Implementation**　Share one geometry and camera between the two looks and choose per pixel by slider position, so alignment is automatic. This suits restorations, filter comparisons and redesigns.
- **Timing and parameters**　The slider sweeps to 84% of the width from 0.35 to 1.35 s, pauses 0.3 s and returns to the middle by 2.55 s. The key turns at 2.75 s, the walk runs from 3.35 to 6.5 s, and the slider chases to the left from 5.9 to 6.65 s.
- **Troubleshooting**　Two separately rendered layers can be off by a pixel; switch materials within one render instead. If the change is hard to see, the old side needs less colour and less gloss.
- **Playback check**　While the robot straddles the line, its outline, stripe height and shadow should continue across it, with only the material changing.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Before-and-After Slider. Reference scene: A tin robot stands before a mint paper backdrop. A comparison slider sweeps across to show it rusty and chipped. Its key winds up, it walks left through the divider, turning from new back to old, and the slider finally chases it and makes it new again.
Implementation: Share one geometry and camera between the two looks and choose per pixel by slider position, so alignment is automatic. This suits restorations, filter comparisons and redesigns.
Timing: The slider sweeps to 84% of the width from 0.35 to 1.35 s, pauses 0.3 s and returns to the middle by 2.55 s. The key turns at 2.75 s, the walk runs from 3.35 to 6.5 s, and the slider chases to the left from 5.9 to 6.65 s.
Review: While the robot straddles the line, its outline, stripe height and shadow should continue across it, with only the material changing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-034"></a>

## 034 Textured Dissolve

- **Family**　Masks and Local Reveals
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Showy / Dreamlike
- **Use cases**　Transition / Ending
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 150 frames · silent · [MP4](media/034.mp4) · [HTML](atlas.en.html#entry-034)

- **In this clip**　The floss is a shader height field made of overlapping spheres with wound sugar threads around the edge. Each pixel keeps a remaining value: the smaller of the noisy distance to each drop minus that hole's radius, and a fixed noise minus global progress. Below zero it is gone; a narrow band just above zero is drawn as wet syrup. Twenty drop positions and times are written into the code.
- **Source**　[films/034/film.js](studio/films/034/film.js) · `node guide/kit/kit.mjs render studio/films/034 --force`
- **Reference scene**　A big pink candy floss stands in a wooden holder at a fairground when a sun shower starts. Each drop melts a hole with a glossy rim; the holes grow and join until only the syrup-streaked paper stick is left and a rainbow appears.
- **Uses or shot design**　A granular pattern progressively eats away the shape and can leave a narrow rim of afterglow.
- **Visual intent**　Watch rain eat the sugar: single holes first, then a lattice, then nothing but the stick.
- **Implementation**　Let a fixed noise field decide the shape, let time move only the threshold and hole radius, and draw the rim from a narrow band at the threshold. This suits melting, corrosion, burning paper, reveals and disappearing transitions.
- **Timing and parameters**　Rain starts at 0.6 s, the first drop hits at 1.05 s, holes begin to join after 2.3 s, the floss is gone by about 4.9 s and the rainbow fades in from 4.8 to 5.9 s; 6.25 s in total.
- **Troubleshooting**　Fading the whole shape does not read as dissolving; compare each pixel with a threshold. Noise resampled every frame flickers, so lock it to the object. A wide rim looks like an outline; keep it to a dozen pixels or so.
- **Playback check**　In any frame the hole edges should be irregular with a bright rim, and from one frame to the next holes should only grow, never jump.

**Adaptable production prompt**

~~~text
Create a 150-frame shot at 24 fps (1280 × 720) using Textured Dissolve. Reference scene: A big pink candy floss stands in a wooden holder at a fairground when a sun shower starts. Each drop melts a hole with a glossy rim; the holes grow and join until only the syrup-streaked paper stick is left and a rainbow appears.
Implementation: Let a fixed noise field decide the shape, let time move only the threshold and hole radius, and draw the rim from a narrow band at the threshold. This suits melting, corrosion, burning paper, reveals and disappearing transitions.
Timing: Rain starts at 0.6 s, the first drop hits at 1.05 s, holes begin to join after 2.3 s, the floss is gone by about 4.9 s and the rainbow fades in from 4.8 to 5.9 s; 6.25 s in total.
Review: In any frame the hole edges should be irregular with a bright rim, and from one frame to the next holes should only grow, never jump. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-035"></a>

## 035 Card-to-Detail Expansion

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Product showcase / Tutorial / Map tour
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 114 frames · silent · [MP4](media/035.mp4) · [HTML](atlas.en.html#entry-035)

- **In this clip**　Each tart is rendered once from a shader height field into a large image. During the expansion only the card frame, picture frame and title position are interpolated, and the image is drawn cover-cropped into the current frame, so it never distorts. The other cards fade and drop. Sugar is small shadowed dots that stay where they land.
- **Source**　[films/035/film.js](studio/films/035/film.js) · `node guide/kit/kit.mjs render studio/films/035 --force`
- **Reference scene**　Three tart cards sit on a white-tiled dessert counter screen. A tap on the strawberry tart makes its card grow into a full detail page: the picture becomes the left half, the title grows with it, copy, price and button follow, then sugar sifts down and ingredients are labelled.
- **Uses or shot design**　A list card opens into the detail area while shared elements move continuously between the two layouts.
- **Visual intent**　Make it obvious that the detail page grew out of the card just tapped, so the eye never has to search again.
- **Implementation**　Store a start and end rectangle for each part, interpolate them with one progress value and crop-fit the image instead of stretching it. This suits galleries, product cards and in-app page expansion.
- **Timing and parameters**　Tap at 1.1 s, expansion from 1.24 to 1.88 s, body copy in three steps from 1.7 to 2.16 s, sugar from 2.3 s and three labels from 3.55 to 4.25 s; 4.75 s in total.
- **Troubleshooting**　Fading one page out and another in breaks continuity; keep one element changing. Scaling the whole card squashes text and picture, so interpolate frame, picture and type separately.
- **Playback check**　In a mid-expansion frame the tart is still round, there is only one title and no duplicate picture.

**Adaptable production prompt**

~~~text
Create a 114-frame shot at 24 fps (1280 × 720) using Card-to-Detail Expansion. Reference scene: Three tart cards sit on a white-tiled dessert counter screen. A tap on the strawberry tart makes its card grow into a full detail page: the picture becomes the left half, the title grows with it, copy, price and button follow, then sugar sifts down and ingredients are labelled.
Implementation: Store a start and end rectangle for each part, interpolate them with one progress value and crop-fit the image instead of stretching it. This suits galleries, product cards and in-app page expansion.
Timing: Tap at 1.1 s, expansion from 1.24 to 1.88 s, body copy in three steps from 1.7 to 2.16 s, sugar from 2.3 s and three labels from 3.55 to 4.25 s; 4.75 s in total.
Review: In a mid-expansion frame the tart is still round, there is only one title and no duplicate picture. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-036"></a>

## 036 Animated List Reordering

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/036.mp4) · [HTML](atlas.en.html#entry-036)

- **In this clip**　Each row keeps its entry number as a stable ID, and its position depends only on which slot it should occupy at that moment; the rank medal follows the slot. The moving row scales up 6%, casts a longer shadow and draws on top while others dim, then lands with a damped shake. Pumpkins are small shader-rendered 3D sprites sized by weight.
- **Source**　[films/036/film.js](studio/films/036/film.js) · `node guide/kit/kit.mjs render studio/films/036 --force`
- **Reference scene**　A pumpkin weigh-off leaderboard hangs on a whitewashed wall. Watered, pumpkin 08 in third place swells from 17.2 to 52.6 kg, lifts its whole row past two others to first and earns a champion rosette. Then number 25 slots into second, the last row drops off and its little pumpkin rolls away.
- **Uses or shot design**　Existing items change places as new ones enter and old ones leave.
- **Visual intent**　Show who moves up and why, how the other rows make room, where the newcomer lands and who is pushed out.
- **Implementation**　Remember each item's old and new position by stable ID and tween between them instead of redrawing by list index. This suits rankings, sortable to-do lists and filtered results.
- **Timing and parameters**　The pumpkin grows from 0.5 to 1.5 s, climbs two rows from 1.75 to 2.4 s, and the new row enters from the right as the last one leaves from 3.15 to 3.85 s; 5.25 s in total.
- **Troubleshooting**　Swapping text in place reads as a flicker; move whole rows with their contents. When several rows move at once, lift the protagonist, dim the rest and stagger the others slightly.
- **Playback check**　In a mid-move frame every row should still hold its own number, name, weight and pumpkin, with nothing swapped between rows.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Animated List Reordering. Reference scene: A pumpkin weigh-off leaderboard hangs on a whitewashed wall. Watered, pumpkin 08 in third place swells from 17.2 to 52.6 kg, lifts its whole row past two others to first and earns a champion rosette. Then number 25 slots into second, the last row drops off and its little pumpkin rolls away.
Implementation: Remember each item's old and new position by stable ID and tween between them instead of redrawing by list index. This suits rankings, sortable to-do lists and filtered results.
Timing: The pumpkin grows from 0.5 to 1.5 s, climbs two rows from 1.75 to 2.4 s, and the new row enters from the right as the last one leaves from 3.15 to 3.85 s; 5.25 s in total.
Review: In a mid-move frame every row should still hold its own number, name, weight and pumpkin, with nothing swapped between rows. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-037"></a>

## 037 Cursor Click Feedback

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Playful
- **Use cases**　Product showcase / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 114 frames · silent · [MP4](media/037.mp4) · [HTML](atlas.en.html#entry-037)

- **In this clip**　The pointer follows a keyframed path, and hover and press times drive the button's height, fill, ring and label. The ripple is two expanding rings centred on the fingertip plus a tint clipped inside the button. Gumballs sit in a fixed pile; when the bottom one leaves, its column drops, and the released ball falls, bounces twice and rolls toward the viewer.
- **Source**　[films/037/film.js](studio/films/037/film.js) · `node guide/kit/kit.mjs render studio/films/037 --force`
- **Reference scene**　A vermilion gumball machine stands before a sunflower wall. The pointer slides onto the twist button, which lifts and gains a ring as the arrow turns into a hand. On press the button sinks, a ripple spreads from the fingertip, the label changes to dispensing, the crank turns, a blue gumball rolls out and the button settles on ready.
- **Uses or shot design**　The pointer reaches a control. Pressing it creates a ripple or a change of state.
- **Visual intent**　Make it clear that this one click caused what follows, and always show what state the button is in.
- **Implementation**　Give hover, pressed and done their own looks, grow the ripple from the real click point and change the state label on the same frame as the press. This suits product demos, tutorials and interaction notes.
- **Timing and parameters**　The pointer arrives from 0.2 to 1.15 s, presses at 1.55 s, the ripple lasts until 2.2 s, the crank turns from 1.7 to 2.75 s, the gumball appears at 2.8 s and the button says ready at 3.0 s; 4.75 s in total.
- **Troubleshooting**　A ripple centred on the control looks unrelated to the pointer; use the fingertip. Shrinking the cursor alone is not enough, the button must sink and tighten its shadow. A state change that lags the press by several frames feels unresponsive.
- **Playback check**　On the press frame the fingertip is inside the button, the ripple is centred on it, and the button's colour and label have already changed.

**Adaptable production prompt**

~~~text
Create a 114-frame shot at 24 fps (1280 × 720) using Cursor Click Feedback. Reference scene: A vermilion gumball machine stands before a sunflower wall. The pointer slides onto the twist button, which lifts and gains a ring as the arrow turns into a hand. On press the button sinks, a ripple spreads from the fingertip, the label changes to dispensing, the crank turns, a blue gumball rolls out and the button settles on ready.
Implementation: Give hover, pressed and done their own looks, grow the ripple from the real click point and change the state label on the same frame as the press. This suits product demos, tutorials and interaction notes.
Timing: The pointer arrives from 0.2 to 1.15 s, presses at 1.55 s, the ripple lasts until 2.2 s, the crank turns from 1.7 to 2.75 s, the gumball appears at 2.8 s and the button says ready at 3.0 s; 4.75 s in total.
Review: On the press frame the fingertip is inside the button, the ripple is centred on it, and the button's colour and label have already changed. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-038"></a>

## 038 Scroll and Snap

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 135 frames · silent · [MP4](media/038.mp4) · [HTML](atlas.en.html#entry-038)

- **In this clip**　Each floor is pre-drawn and stacked by one scroll value that accelerates, slows, overshoots slightly and settles on a whole floor. The bar and lift panel stay put while the lit floor button slides with the same value. Sub-frame sampling blurs the fast section, and the party floor redraws people, candles and confetti every frame.
- **Source**　[films/038/film.js](studio/films/038/film.js) · `node guide/kit/kit.mjs render studio/films/038 --force`
- **Reference scene**　A cutaway apartment block scrolls under a fixed name bar beside a fixed lift panel. One flick sends the lobby, laundry and study flying past until the page snaps to the seventh floor: its sign rests right under the bar, party poppers burst, the birthday child blows out the candles and everyone cheers.
- **Uses or shot design**　A long page scrolls to a target field or page boundary.
- **Visual intent**　Show that a lot of content went by, exactly which section it stopped at, and let the fixed index say where you are.
- **Implementation**　Drive content position and index highlight from a single scroll number, overshoot and settle at the end, and align the stop to the bottom of the fixed bar. This suits long-page tours, chapter jumps and paged data.
- **Timing and parameters**　The flick starts at 0.55 s, the page passes its target at 2.5 s and snaps to floor seven by 2.78 s, the poppers fire at 3.15 s and the candles go out at 4.45 s; 5.6 s in total.
- **Troubleshooting**　Constant speed with a hard stop looks stuck; go fast, then slow, and overshoot a little. A target hidden under the fixed bar is a common bug, so subtract the bar height. Fast scrolling without motion blur strobes.
- **Playback check**　Once settled, the target heading sits fully visible just below the fixed bar and the highlighted index matches it.

**Adaptable production prompt**

~~~text
Create a 135-frame shot at 24 fps (1280 × 720) using Scroll and Snap. Reference scene: A cutaway apartment block scrolls under a fixed name bar beside a fixed lift panel. One flick sends the lobby, laundry and study flying past until the page snaps to the seventh floor: its sign rests right under the bar, party poppers burst, the birthday child blows out the candles and everyone cheers.
Implementation: Drive content position and index highlight from a single scroll number, overshoot and settle at the end, and align the stop to the bottom of the fixed bar. This suits long-page tours, chapter jumps and paged data.
Timing: The flick starts at 0.55 s, the page passes its target at 2.5 s and snaps to floor seven by 2.78 s, the poppers fire at 3.15 s and the candles go out at 4.45 s; 5.6 s in total.
Review: Once settled, the target heading sits fully visible just below the fixed bar and the highlighted index matches it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-039"></a>

## 039 Tab and Toggle Transitions

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Playful / Smooth
- **Use cases**　Product showcase / Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/039.mp4) · [HTML](atlas.en.html#entry-039)

- **In this clip**　Two moving ends stretch the switch as seven time samples turn into a weekly forecast.
- **Source**　[interfaces.js](studio/interfaces.js) · `python3 studio/make.py 039 --output out`
- **Reference scene**　A weather display's selector moves from “Today” to “Next seven days.” The temperature timeline switches to seven dates and their corresponding curve.
- **Uses or shot design**　A selection bar, toggle thumb, or highlighted backing moves to the new option.
- **Visual intent**　The selection indicator moves from “Today” to “Next Seven Days” and resizes to fit the longer label. The seven-day temperature curve confirms the change of view.
- **Implementation**　Read the selected value from a state table and interpolate the left and right edges of the indicator.
- **Timing and parameters**　Move the backing plate's two edges to either side of the longer label over about 0.25 seconds, allowing half a character of padding on each side. As the plate crosses the midpoint, start the chart transition, lasting about 0.18 seconds.
- **Troubleshooting**　If both tabs look selected, switch the text colors as the indicator reaches the new label and shorten the overlap between the charts. On the final frame, only the seven-day tab should stand out and the chart should cover those seven days.
- **Playback check**　After switching between short and long labels, the backing fits the selected label.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Tab and Toggle Transitions. Reference scene: A weather display's selector moves from “Today” to “Next seven days.” The temperature timeline switches to seven dates and their corresponding curve.
Implementation: Read the selected value from a state table and interpolate the left and right edges of the indicator.
Timing: Move the backing plate's two edges to either side of the longer label over about 0.25 seconds, allowing half a character of padding on each side. As the plate crosses the midpoint, start the chart transition, lasting about 0.18 seconds.
Review: After switching between short and long labels, the backing fits the selected label. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-040"></a>

## 040 Loading and Progress Indicators

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Focused
- **Use cases**　Product showcase / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 127 frames · silent · [MP4](media/040.mp4) · [HTML](atlas.en.html#entry-040)

- **In this clip**　File sizes drive the individual bars, the total and the completion marks on the recording deck.
- **Source**　[interfaces.js](studio/interfaces.js) · `python3 studio/make.py 040 --output out`
- **Reference scene**　Four field recordings copy in sequence, sized 12, 28, 16 and 24 MB. The overall bar reaches the end just as the copied-data readout reaches 80 MB.
- **Uses or shot design**　A progress indicator fills gradually, or a looping placeholder shows that work is still pending.
- **Visual intent**　Each recording advances the bar in proportion to its size. The bar and byte count describe the same transfer, and the completion notice appears only after the final file finishes.
- **Implementation**　Map known progress to the actual fraction completed. When the total is unknown, show a looping indeterminate indicator.
- **Timing and parameters**　Drive both bar length and percentage from bytes copied divided by total bytes. For a smoother display, interpolate both over the same interval of about 0.1 seconds. Light the completion mark once the final segment has been written.
- **Troubleshooting**　If a small file advances the bar as far as a large one, calculate progress from bytes copied. Pause at any file boundary and compare the bar length with the displayed percentage. The display should reach 100% only at the end.
- **Playback check**　The displayed value, fill level, and completion state agree.

**Adaptable production prompt**

~~~text
Create a 127-frame shot at 24 fps (1280 × 720) using Loading and Progress Indicators. Reference scene: Four field recordings copy in sequence, sized 12, 28, 16 and 24 MB. The overall bar reaches the end just as the copied-data readout reaches 80 MB.
Implementation: Map known progress to the actual fraction completed. When the total is unknown, show a looping indeterminate indicator.
Timing: Drive both bar length and percentage from bytes copied divided by total bytes. For a smoother display, interpolate both over the same interval of about 0.1 seconds. Light the completion mark once the final segment has been written.
Review: The displayed value, fill level, and completion state agree. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-041"></a>

## 041 Progressive Interface Assembly

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Rhythmic
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 156 frames · silent · [MP4](media/041.mp4) · [HTML](atlas.en.html#entry-041)

- **In this clip**　A frosted base plate, structural frames, content and the primary button are rounded slabs at different depths, seen from an angle, with upper layers casting soft shadows onto lower ones. The gaps then close as the camera swings toward the front. The fireworks are particles computed directly from time, and their color spills onto the water and the glass edges.
- **Source**　[films/041/film.js](studio/films/041/film.js) · `node guide/kit/kit.mjs render studio/films/041 --force`
- **Reference scene**　On a riverbank at blue hour, a fireworks control panel assembles in mid-air layer by layer. A press on the ignite button sends a peony, a willow and a star ring up from three barges.
- **Uses or shot design**　Background, structure, and content appear in sequence, establishing the visual hierarchy.
- **Visual intent**　Viewers watch the interface gain depth, reading the base first, then the frame, then the content, and last the orange-red button that asks to be pressed. Each item on the list then comes true in the sky.
- **Implementation**　Give every part a parent layer, a depth and an arrival time, and drive all layer spacing from one gap value. Bring parents in first and stagger children under an angled camera, then take the gap to zero and turn back to the front.
- **Timing and parameters**　The base swings up from 0.08 s, the structure lands between 0.6 and 1.15 s and the content between 1.2 and 2.0 s, staggered by about 0.1 to 0.13 s. The button appears at 2.08 s, draws back and lands at 2.62 s. The layers close from 2.78 to 3.34 s, the press is at 3.66 s, and the three shells burst at 4.36, 4.78 and 5.18 s.
- **Troubleshooting**　If the layers are pulled too far apart, content no longer matches its own frame and looks misaligned. Reduce the gap and the camera angle together, outline each layer with a thin frame, and keep text shadows soft and faint so they do not read as double images.
- **Playback check**　Freeze at 2.4 s and the base, structure, content and button should read as separate depths. At 3.5 s everything sits flush and the ignite button is read first.

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Progressive Interface Assembly. Reference scene: On a riverbank at blue hour, a fireworks control panel assembles in mid-air layer by layer. A press on the ignite button sends a peony, a willow and a star ring up from three barges.
Implementation: Give every part a parent layer, a depth and an arrival time, and drive all layer spacing from one gap value. Bring parents in first and stagger children under an angled camera, then take the gap to zero and turn back to the front.
Timing: The base swings up from 0.08 s, the structure lands between 0.6 and 1.15 s and the content between 1.2 and 2.0 s, staggered by about 0.1 to 0.13 s. The button appears at 2.08 s, draws back and lands at 2.62 s. The layers close from 2.78 to 3.34 s, the press is at 3.66 s, and the three shells burst at 4.36, 4.78 and 5.18 s.
Review: Freeze at 2.4 s and the base, structure, content and button should read as separate depths. At 3.5 s everything sits flush and the ignite button is read first. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-042"></a>

## 042 Side-by-Side Split Screen

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　High contrast / Rhythmic
- **Use cases**　Tutorial / Action highlight / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 118 frames · silent · [MP4](media/042.mp4) · [HTML](atlas.en.html#entry-042)

- **In this clip**　Both panels are rendered with the same camera, height ruler and lighting. The two shell halves, yolk, white and fragments follow paths computed from time, the wrap is translucent so the egg shows through, and one slow-motion stopwatch covers both sides.
- **Source**　[films/042/film.js](studio/films/042/film.js) · `node guide/kit/kit.mjs render studio/films/042 --force`
- **Reference scene**　A two-panel studio test: a bare egg clamped over a yellow sweep on the left, an egg in bubble wrap over a blue sweep on the right. Both clamps open together; one egg splatters, the other bounces three times and stands.
- **Uses or shot design**　Show two sources simultaneously, side by side or stacked, for comparison.
- **Visual intent**　Viewers see two eggs at the same height and wait for the landing. The opposite outcomes are obvious, and the cross and tick only confirm what the eye already saw.
- **Implementation**　For a comparison, keep camera, scale, starting point and clock identical and change only the variable under test. Drive both windows from one time function and draw the divider and timer on top.
- **Timing and parameters**　Release at 0.85 s, impact at 1.95 s (0.45 s of real time stretched to 1.1 s). The wrapped egg squashes by 27% on impact, then 13% and 5% on the two later bounces. The marks appear from 3.55 to 4.05 s.
- **Troubleshooting**　If the two actions drift apart, check that each side is not using its own start time. If one subject looks bigger, make camera position and focal length identical before touching the crop.
- **Playback check**　At 1.2 s the two eggs should be at about the same height. At 2.45 s the left one has broken open while the right one is on its way back up.

**Adaptable production prompt**

~~~text
Create a 118-frame shot at 24 fps (1280 × 720) using Side-by-Side Split Screen. Reference scene: A two-panel studio test: a bare egg clamped over a yellow sweep on the left, an egg in bubble wrap over a blue sweep on the right. Both clamps open together; one egg splatters, the other bounces three times and stands.
Implementation: For a comparison, keep camera, scale, starting point and clock identical and change only the variable under test. Drive both windows from one time function and draw the divider and timer on top.
Timing: Release at 0.85 s, impact at 1.95 s (0.45 s of real time stretched to 1.1 s). The wrapped egg squashes by 27% on impact, then 13% and 5% on the two later bounces. The marks appear from 3.55 to 4.05 s.
Review: At 1.2 s the two eggs should be at about the same height. At 2.45 s the left one has broken open while the right one is on its way back up. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-043"></a>

## 043 Picture-in-Picture

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Spatial depth / Focused
- **Use cases**　Tutorial / Talking heads and interviews / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/043.mp4) · [HTML](atlas.en.html#entry-043)

- **In this clip**　The main view is a front-on 3D scene and the inset is the same scene rendered again from directly above, with a white border and shadow. A red reticle in the inset turns green when aligned, and the tag under it changes to match.
- **Source**　[films/043/film.js](studio/films/043/film.js) · `node guide/kit/kit.mjs render studio/films/043 --force`
- **Reference scene**　A claw machine in a bright arcade. From the front the claw seems lined up over the yellow duck, but a top-view inset shows it is still short front to back. It moves over, drops and wins the duck.
- **Uses or shot design**　Keep the main view on screen while a small window carries the speaker or a detail.
- **Visual intent**　Viewers first expect a catch, then start worrying when the inset reveals the offset. Aligning, grabbing, releasing and the duck rolling out form one chain of cause and effect.
- **Implementation**　Give the inset a question the main view cannot answer. Feed both views the same state and clock and change only the camera, and place inset markers by projecting through that camera.
- **Timing and parameters**　The claw moves sideways from 0.25 to 1.3 s and front to back from 1.55 to 2.35 s, the button is pressed at 2.62 s, the claw closes at 3.45 s, lets go at 5.55 s and the duck appears at about 6 s. The inset is 552×368, about 29% of the width, with a 3% right margin.
- **Troubleshooting**　If the two views disagree, make sure the motion is not computed twice: both should read one state object. If objects in the inset are too small, tighten its field of view instead of enlarging the window.
- **Playback check**　At 1.8 s the main view looks aligned while the red reticle in the inset is clearly off. At 6.5 s the duck sits in the prize door.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Picture-in-Picture. Reference scene: A claw machine in a bright arcade. From the front the claw seems lined up over the yellow duck, but a top-view inset shows it is still short front to back. It moves over, drops and wins the duck.
Implementation: Give the inset a question the main view cannot answer. Feed both views the same state and clock and change only the camera, and place inset markers by projecting through that camera.
Timing: The claw moves sideways from 0.25 to 1.3 s and front to back from 1.55 to 2.35 s, the button is pressed at 2.62 s, the claw closes at 3.45 s, lets go at 5.55 s and the duck appears at about 6 s. The inset is 552×368, about 29% of the width, with a 3% right margin.
Review: At 1.8 s the main view looks aligned while the red reticle in the inset is clearly off. At 6.5 s the duck sits in the prize door. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-044"></a>

## 044 Grid Montage

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/044.mp4) · [HTML](atlas.en.html#entry-044)

- **In this clip**　Each panel is its own small 3D scene with its own backdrop and camera, opened by a springy rounded-rectangle mask with cream gutters between. Toast, pancake, liquid levels and pouring streams are computed from time.
- **Source**　[films/044/film.js](studio/films/044/film.js) · `node guide/kit/kit.mjs render studio/films/044 --force`
- **Reference scene**　A clay breakfast in four panels: a toaster pops bread, a pan flips a pancake, a jug pours orange juice and a moka pot pours coffee. The panels open one by one on the beat and then play together.
- **Uses or shot design**　Several sources enter a grid in sequence to create parallel rhythms.
- **Visual intent**　A new subject arrives every two thirds of a second, so each one is read before the next. Once all four are on screen, their rhythms stack into a busy morning.
- **Implementation**　In a grid montage give each cell one subject and its own background color, with an action that starts and finishes. Keep each cell's entry time separate from the timing inside it.
- **Timing and parameters**　The cells open at 0, 0.65, 1.3 and 1.95 s with a 2.6 Hz spring at 0.68 damping. The pancake flips at 1.22 and 3.02 s, the juice fills from 1.85 to 3.55 s and the sugar drops at 4.6 s. Total length 5.6 s.
- **Troubleshooting**　If the four cells blur together at small size, separate their background colors more and let each subject fill over half the cell height. If something leaves the top of a cell, lower the jump rather than shrinking the scene.
- **Playback check**　At 3.35 s each of the four cells shows a recognizable action in progress. At 5.5 s all four breakfast items are ready.

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Grid Montage. Reference scene: A clay breakfast in four panels: a toaster pops bread, a pan flips a pancake, a jug pours orange juice and a moka pot pours coffee. The panels open one by one on the beat and then play together.
Implementation: In a grid montage give each cell one subject and its own background color, with an action that starts and finishes. Keep each cell's entry time separate from the timing inside it.
Timing: The cells open at 0, 0.65, 1.3 and 1.95 s with a 2.6 Hz spring at 0.68 damping. The pancake flips at 1.22 and 3.02 s, the juice fills from 1.85 to 3.55 s and the sugar drops at 4.6 s. Total length 5.6 s.
Review: At 3.35 s each of the four cells shows a recognizable action in progress. At 5.5 s all four breakfast items are ready. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-045"></a>

## 045 Primary and Secondary View Handoff

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Transition / Talking heads and interviews / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/045.mp4) · [HTML](atlas.en.html#entry-045)

- **In this clip**　The conductor and cellist exchange screen space on the original bow stroke. Side light and fine dust accent the beat.
- **Source**　[montage.js](studio/montage.js) · `python3 studio/make.py 045 --output out`
- **Reference scene**　The conductor and cellist perform together. As the bow comes down, the cellist's upper-right inset expands to full frame. The conductor shrinks into the lower left and keeps marking time.
- **Uses or shot design**　The inset grows to fill the main view, while the previous main view moves into a corner.
- **Visual intent**　On the downbeat of the bow stroke, the cellist takes over the main view from the inset. The conductor continues the same beat alongside.
- **Implementation**　Keep each source playing continuously while interpolating the position and size of both windows and coordinating their stacking order.
- **Timing and parameters**　Give the viewer about 0.15 seconds to read the bow direction before the beat. After the downbeat, exchange the window sizes over 0.35–0.45 seconds. Change the stacking order when neither window edge crosses a face or the bow.
- **Troubleshooting**　If the performance seems to start again at the handoff, run both clips on one continuous playback clock and change only their windows. Follow the bow through the exchange. Its direction and the player's finger positions should carry through naturally.
- **Playback check**　Both videos keep playing through the handoff, with no black flash.

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Primary and Secondary View Handoff. Reference scene: The conductor and cellist perform together. As the bow comes down, the cellist's upper-right inset expands to full frame. The conductor shrinks into the lower left and keeps marking time.
Implementation: Keep each source playing continuously while interpolating the position and size of both windows and coordinating their stacking order.
Timing: Give the viewer about 0.15 seconds to read the bow direction before the beat. After the downbeat, exchange the window sizes over 0.35–0.45 seconds. Change the stacking order when neither window edge crosses a face or the bow.
Review: Both videos keep playing through the handoff, with no black flash. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-046"></a>

## 046 Filmstrip and Comic Panels

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Retro / Rhythmic
- **Use cases**　Opening / Ending / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/046.mp4) · [HTML](atlas.en.html#entry-046)

- **In this clip**　The panels sit side by side on one long sheet and the camera jumps from cell to cell, with each panel animating only once it has arrived. Halftone dots, burst lines, sound words and outlines are all drawn in code, and the plant is painted outside the clip in the last two panels.
- **Source**　[films/046/film.js](studio/films/046/film.js) · `node guide/kit/kit.mjs render studio/films/046 --force`
- **Reference scene**　A four-panel comic: on Monday a sprout wilts, a robot gives it a little super fertilizer, the plant shoots out of its panel, and on Tuesday a giant sunflower breaks the frame with the robot waving on top.
- **Uses or shot design**　Arrange shots in one long strip to be read continuously along its length.
- **Visual intent**　Viewers read it like a comic, anticipating the next panel at each jump, and the final bloom bursting past its border delivers the surprise.
- **Implementation**　Move a viewport along a long layout by one cell pitch, with short moves and long holds, and start each panel's clock when it settles. Draw anything that breaks the frame after the clipped contents.
- **Timing and parameters**　Jumps start at 1.08, 2.36 and 3.62 s, last about 0.22 to 0.24 s and settle with a slight bounce. The last panel holds about 1.7 s while the view eases back to 91.5%. Total length 5.6 s.
- **Troubleshooting**　If it reads like a ticker, pack the travel into the short jump and lock the hold. If a panel's action runs ahead, count its time from the moment it arrives.
- **Playback check**　Mid-hold each panel is centered and still with its caption readable. At 4.8 s the sunflower crosses the top and right edges of its frame.

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Filmstrip and Comic Panels. Reference scene: A four-panel comic: on Monday a sprout wilts, a robot gives it a little super fertilizer, the plant shoots out of its panel, and on Tuesday a giant sunflower breaks the frame with the robot waving on top.
Implementation: Move a viewport along a long layout by one cell pitch, with short moves and long holds, and start each panel's clock when it settles. Draw anything that breaks the frame after the clipped contents.
Timing: Jumps start at 1.08, 2.36 and 3.62 s, last about 0.22 to 0.24 s and settle with a slight bounce. The last panel holds about 1.7 s while the view eases back to 91.5%. Total length 5.6 s.
Review: Mid-hold each panel is centered and still with its caption readable. At 4.8 s the sunflower crosses the top and right edges of its frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-047"></a>

## 047 Cross-Panel Handoff

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Motion
- **Perceptual effect**　Smooth / Layered reveal
- **Use cases**　Transition / Tutorial / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/047.mp4) · [HTML](atlas.en.html#entry-047)

- **In this clip**　Each window is rendered with the same camera and world coordinates and only the ground differs, so the plane and its shadow line up across the gaps. After the plane leaves, the third window alone pushes in on the delivery.
- **Source**　[films/047/film.js](studio/films/047/film.js) · `node guide/kit/kit.mjs render studio/films/047 --force`
- **Reference scene**　Three top-down windows side by side: sea, farmland and snowy mountains. A red biplane crosses all three, drops a parcel on a parachute over the snow, and someone comes out of the cabin to collect it.
- **Uses or shot design**　One object exits one side of a panel and continues into the adjoining panel.
- **Visual intent**　Viewers keep their eyes on one plane while the gutters only change the place. The shadow falling on different ground makes both the height and the continuity believable.
- **Implementation**　Compute a single path for the travelling object and clip it per window in full-frame coordinates. Do not give each window its own entrance animation.
- **Timing and parameters**　The plane flies at a constant 570 px per second, close to one window width. The parcel drops at 2.97 s and lands at 4.55 s, and the third window pushes in 1.6× from 4.1 to 5.3 s. Gutters are 8 px white lines.
- **Troubleshooting**　If the plane seems doubled or jumps at a seam, check whether the windows use different projections. Render with one camera and cut by rectangle and the mismatch disappears.
- **Playback check**　Freeze on a frame where the plane straddles a gap, around 1.55 s: fuselage and wings should meet at the same size on both sides.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Cross-Panel Handoff. Reference scene: Three top-down windows side by side: sea, farmland and snowy mountains. A red biplane crosses all three, drops a parcel on a parachute over the snow, and someone comes out of the cabin to collect it.
Implementation: Compute a single path for the travelling object and clip it per window in full-frame coordinates. Do not give each window its own entrance animation.
Timing: The plane flies at a constant 570 px per second, close to one window width. The parcel drops at 2.97 s and lands at 4.55 s, and the third window pushes in 1.6× from 4.1 to 5.3 s. Gutters are 8 px white lines.
Review: Freeze on a frame where the plane straddles a gap, around 1.55 s: fuselage and wings should meet at the same size on both sides. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-048"></a>

## 048 Growing Bars and Bar Chart Race

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Data explanation
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 146 frames · silent · [MP4](media/048.mp4) · [HTML](atlas.en.html#entry-048)

- **In this clip**　Tubes, brass fittings and juice are rendered in 3D, with the liquid end set by the interpolated cup count. Names, counts and scale marks are text placed by projecting through the same camera, and a rising tube swings forward to pass the one above.
- **Source**　[films/048/film.js](studio/films/048/film.js) · `node guide/kit/kit.mjs render studio/films/048 --force`
- **Reference scene**　Four glass juice tubes on a white tiled wall: watermelon, orange, grape and lime. The clock runs from 10:00 to 14:00, the temperature climbs and watermelon overtakes the other three to finish first.
- **Uses or shot design**　Values determine bar lengths, and labels exchange rank when the values cross.
- **Visual intent**　Viewers compare lengths, notice the heat rising and understand why watermelon is catching up. At every swap the two tubes are visibly almost equal.
- **Implementation**　Map all values to length on one scale, rank them at the same instant with ties keeping the previous order, and interpolate the swap separately from the growth.
- **Timing and parameters**　The clock goes from 10:00 to 14:00 between 0.55 and 5.1 s, with hourly data interpolated linearly. A swap takes 0.36 s, the rising tube moving 1.35 units forward and the other 0.28 back. A rosette drops in at 5.18 s. Total length 6.1 s.
- **Troubleshooting**　If tubes pass through each other, separate them in depth by more than one diameter at mid-swap. If ranks flicker, compare rounded values and keep the previous order.
- **Playback check**　Just after a swap the two liquid ends should be nearly level. The final readings are 53, 45, 40 and 31 cups and match the scale.

**Adaptable production prompt**

~~~text
Create a 146-frame shot at 24 fps (1280 × 720) using Growing Bars and Bar Chart Race. Reference scene: Four glass juice tubes on a white tiled wall: watermelon, orange, grape and lime. The clock runs from 10:00 to 14:00, the temperature climbs and watermelon overtakes the other three to finish first.
Implementation: Map all values to length on one scale, rank them at the same instant with ties keeping the previous order, and interpolate the swap separately from the growth.
Timing: The clock goes from 10:00 to 14:00 between 0.55 and 5.1 s, with hourly data interpolated linearly. A swap takes 0.36 s, the rising tube moving 1.35 units forward and the other 0.28 back. A rosette drops in at 5.18 s. Total length 6.1 s.
Review: Just after a swap the two liquid ends should be nearly level. The final readings are 53, 45, 40 and 31 cups and match the scale. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-049"></a>

## 049 Progressive Line Chart

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Focused
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 151 frames · silent · [MP4](media/049.mp4) · [HTML](atlas.en.html#entry-049)

- **In this clip**　Linen, frame, thread, needle and tailor's chalk are drawn on a 2D canvas, with 80 px per hour on the x axis. The needle tip marks the current value, stitches appear one by one along the path, and the view starts close and pulls back.
- **Source**　[films/049/film.js](studio/films/049/film.js) · `node guide/kit/kit.mjs render studio/films/049 --force`
- **Reference scene**　A linen on a wooden frame on a blue table, where a steel needle stitches the day's temperature. There are no readings from 10:30 to 14:00, so the needle travels under the cloth and comes back up at 14:00.
- **Uses or shot design**　A curve advances on the actual time scale, showing the current value at its endpoint.
- **Visual intent**　Viewers read along with the needle and see knots spaced unevenly. A ridge travelling under the cloth across the gap says nothing was measured there, not that the temperature fell.
- **Implementation**　Set x from timestamps and draw only between neighboring valid readings, marking the gap in a different visual language. Let the pen tip carry the current value and call out the last and highest values at the end.
- **Timing and parameters**　Morning stitches run from 0.35 to 2.05 s, the needle is under the cloth from 2.16 to 2.92 s, the afternoon runs from 3.0 to 4.9 s, the end tag appears at 4.95 s and the peak knot at 5.3 s. Stitches are 24 px apart; total length 6.3 s.
- **Troubleshooting**　If the gap reads as a sharp drop, remove any segment crossing it and keep knots at both edges. If the spacing looks even, check that x comes from hours rather than sample index.
- **Playback check**　On the last frame the hour ticks from 6 to 22 are evenly spaced, the knots are not, and no thread lies between 10:30 and 14:00.

**Adaptable production prompt**

~~~text
Create a 151-frame shot at 24 fps (1280 × 720) using Progressive Line Chart. Reference scene: A linen on a wooden frame on a blue table, where a steel needle stitches the day's temperature. There are no readings from 10:30 to 14:00, so the needle travels under the cloth and comes back up at 14:00.
Implementation: Set x from timestamps and draw only between neighboring valid readings, marking the gap in a different visual language. Let the pen tip carry the current value and call out the last and highest values at the end.
Timing: Morning stitches run from 0.35 to 2.05 s, the needle is under the cloth from 2.16 to 2.92 s, the afternoon runs from 3.0 to 4.9 s, the end tag appears at 4.95 s and the peak knot at 5.3 s. Stitches are 24 px apart; total length 6.3 s.
Review: On the last frame the hour ticks from 6 to 22 are evenly spaced, the knots are not, and no thread lies between 10:30 and 14:00. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-050"></a>

## 050 Counters and Gauges

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Smooth
- **Use cases**　Product showcase / Data explanation / Action highlight
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/050.mp4) · [HTML](atlas.en.html#entry-050)

- **In this clip**　Tower, bell, dial, drums and tents are rendered in 3D. The puck height is the only reading: the red needle follows it with smoothing, while a dark marker and three odometer-style drums keep the maximum.
- **Source**　[films/050/film.js](studio/films/050/film.js) · `node guide/kit/kit.mjs render studio/films/050 --force`
- **Reference scene**　A strongman tower at a noon fair. The first swing sends the puck to 420 and back; a full swing drives it to the top, rings the bell, throws confetti and leaves the drums at 999.
- **Uses or shot design**　Digits roll or a needle sweeps to a target value.
- **Visual intent**　A weak first hit teaches viewers how to read the rig before the big swing. The needle sweeping into the red, the bell and the stopped digits then report one result at once.
- **Implementation**　Drive needle and digits from the same raw value and, if easing is needed, smooth that value once for both. Store the peak separately rather than relying on a needle spring.
- **Timing and parameters**　First hit at 0.78 s reaching 420 at 1.33 s; second hit at 2.72 s reaching 999 and the bell at 3.14 s. The reading is averaged over the previous 0.1 s and the puck is back down by about 4.1 s. Total length 5.6 s.
- **Troubleshooting**　If needle and digits disagree, check that neither has its own easing. If a drum stops between digits, turn the higher drums only while the lower one rolls from 9 to 0.
- **Playback check**　At 2.2 s and 5.4 s the dark marker and drums should read 420 and 999, while the red needle and puck are back at zero.

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Counters and Gauges. Reference scene: A strongman tower at a noon fair. The first swing sends the puck to 420 and back; a full swing drives it to the top, rings the bell, throws confetti and leaves the drums at 999.
Implementation: Drive needle and digits from the same raw value and, if easing is needed, smooth that value once for both. Store the peak separately rather than relying on a needle spring.
Timing: First hit at 0.78 s reaching 420 at 1.33 s; second hit at 2.72 s reaching 999 and the bell at 3.14 s. The reading is averaged over the previous 0.1 s and the puck is back down by about 4.1 s. Total length 5.6 s.
Review: At 2.2 s and 5.4 s the dark marker and drums should read 420 and 999, while the red needle and puck are back at zero. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-051"></a>

## 051 Scatterplot Rearrangement

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Smooth / Focused
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/051.mp4) · [HTML](atlas.en.html#entry-051)

- **In this clip**　Each of 88 stars holds two positions, one scattered across the sky and one in the chart, and travels a quadratic Bézier between them with a tapered 0.4-second trail. The sky and Milky Way are a shader drawn once; hills, trees, village lights and silhouettes are canvas paths.
- **Source**　[films/051/film.js](studio/films/051/film.js) · `node guide/kit/kit.mjs render studio/films/051 --force`
- **Reference scene**　On a hillside at night, a stargazer puts a laser pointer on one orange-red star. Every star then leaves its place in the sky and regroups by surface temperature and true brightness into an H–R diagram, and the chosen one ends up alone at top right, swelling into a red giant.
- **Uses or shot design**　Remap the same sample population from one dimension to another.
- **Visual intent**　The eye goes first to the pointer and the ringed star, then the whole sky moves and the loose lights settle into a diagonal band, revealing that an ordinary-looking bright star is a giant.
- **Implementation**　Pair start and end positions by a fixed index and push every control point to the same side by 20% of the travel distance, so the flight reads as one swirl. Keep size and colour unchanged, build trails from the position at t − k × 0.018 s, and have the selection ring read the same position function.
- **Timing and parameters**　The laser sweeps up from 0.12 to 0.82 s and the ring lands at 0.8 s. From 1.55 s stars leave hottest first over a 0.52 s stagger and fly 1.22–1.5 s each; the chosen star leaves at 1.97 s and arrives last after 1.72 s. Axes draw from 2.35 to 3.35 s, then the giant springs up to a 50 px radius and the frame holds for about 1.7 s.
- **Troubleshooting**　The chosen star is easy to lose in the crossing, so dim the others by a third, draw it last and give it a thicker, brighter trail. Trails stroked segment by segment pile up into beads; fill one tapered polygon with a gradient instead.
- **Playback check**　Step through 2.3 to 3.0 s and confirm the ring stays on the same orange-red star, no star appears or vanishes, and none but the chosen one changes colour or size. Once the axes are in, blue should sit on the left and red on the right.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Scatterplot Rearrangement. Reference scene: On a hillside at night, a stargazer puts a laser pointer on one orange-red star. Every star then leaves its place in the sky and regroups by surface temperature and true brightness into an H–R diagram, and the chosen one ends up alone at top right, swelling into a red giant.
Implementation: Pair start and end positions by a fixed index and push every control point to the same side by 20% of the travel distance, so the flight reads as one swirl. Keep size and colour unchanged, build trails from the position at t − k × 0.018 s, and have the selection ring read the same position function.
Timing: The laser sweeps up from 0.12 to 0.82 s and the ring lands at 0.8 s. From 1.55 s stars leave hottest first over a 0.52 s stagger and fly 1.22–1.5 s each; the chosen star leaves at 1.97 s and arrives last after 1.72 s. Axes draw from 2.35 to 3.35 s, then the giant springs up to a 50 px radius and the frame holds for about 1.7 s.
Review: Step through 2.3 to 3.0 s and confirm the ring stays on the same orange-red star, no star appears or vanishes, and none but the chosen one changes colour or size. Once the axes are in, blue should sit on the left and red on the right. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-052"></a>

## 052 Network Propagation

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Rhythmic
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 108 frames · silent · [MP4](media/052.mp4) · [HTML](atlas.en.html#entry-052)

- **In this clip**　Nodes and edges are laid out in advance, each edge being dominoes spaced 0.46 units along a Bézier curve. Every fall time is the parent arrival plus path length divided by speed, and the houses, flags and floor are real-time 3D blocks.
- **Source**　[films/052/film.js](studio/films/052/film.js) · `node guide/kit/kit.mjs render studio/films/052 --force`
- **Reference scene**　A domino network on a wooden floor: a red marble sets off the first row beside the yellow house, two lines topple towards the red and blue branch houses, and each branch splits again towards two more once its flag is up.
- **Uses or shot design**　Nodes and edges light in sequence to reveal a route or the order in which a signal spreads.
- **Visual intent**　Following the toppling shows who receives first and who forwards to whom: dominoes not yet reached still stand, and houses not yet reached have no flag.
- **Implementation**　Make each outgoing edge start only from its parent's arrival time, and let the flag, window lights and bounce read that same value so cause never runs ahead.
- **Timing and parameters**　The marble hits at 0.55 s, both branches raise flags at about 1.5 s and wait about 0.25 s before forwarding, and the four end houses follow from 2.8 to 3.0 s. The camera pulls back from 0.5 to 2.6 s; the clip runs 4.5 s.
- **Troubleshooting**　If the whole net falls at once, tie child edges to the parent's arrival. A pale floor swallows white dominoes, so darken the wood and band each route with its own colour.
- **Playback check**　Freeze halfway: the root and branches have flags, the end houses do not, and dominoes have fallen only up to the moving front.

**Adaptable production prompt**

~~~text
Create a 108-frame shot at 24 fps (1280 × 720) using Network Propagation. Reference scene: A domino network on a wooden floor: a red marble sets off the first row beside the yellow house, two lines topple towards the red and blue branch houses, and each branch splits again towards two more once its flag is up.
Implementation: Make each outgoing edge start only from its parent's arrival time, and let the flag, window lights and bounce read that same value so cause never runs ahead.
Timing: The marble hits at 0.55 s, both branches raise flags at about 1.5 s and wait about 0.25 s before forwarding, and the four end houses follow from 2.8 to 3.0 s. The camera pulls back from 0.5 to 2.6 s; the clip runs 4.5 s.
Review: Freeze halfway: the root and branches have flags, the end houses do not, and dominoes have fallen only up to the moving front. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-053"></a>

## 053 Process and Mechanism Animation

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Focused
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 154 frames · silent · [MP4](media/053.mp4) · [HTML](atlas.en.html#entry-053)

- **In this clip**　Drawn frame by frame on canvas. Water level is a function of time, the float position is solved from that level and the arm length, and chain, flapper, inlet jet and drain flow read the same event times.
- **Source**　[films/053/film.js](studio/films/053/film.js) · `node guide/kit/kit.mjs render studio/films/053 --force`
- **Reference scene**　A toilet tank cut open on a white tiled wall: a cat paw presses the button, the flapper lifts and drains the water, the float drops and opens the fill valve, the rising water lifts the float to shut it, and the cat peeks over the lid.
- **Uses or shot design**　Completion of one step triggers the next, making the causal relationship visible.
- **Visual intent**　Each step triggers the next: watching the water level explains why the float falls, why the valve opens and why it finally stops.
- **Implementation**　Animate only the water level over time and derive float, valve pin and jet from it. Highlight one step label at a time and keep finished ones in white.
- **Timing and parameters**　Press at 0.6 s, flapper open at 0.82 s, float starts down at 1.25 s, fill valve opens at 1.5 s, flapper closes at 2.45 s and the float shuts the valve at 4.85 s; 6.4 s in all.
- **Troubleshooting**　A float animated separately drifts off the water, so take its height from the level and limit the arm angle. Five lit labels hide the order, so keep only one orange.
- **Playback check**　Step through it: the float always rides the surface or hangs at the lowest arm position, and the inlet jet exists only while the valve is open.

**Adaptable production prompt**

~~~text
Create a 154-frame shot at 24 fps (1280 × 720) using Process and Mechanism Animation. Reference scene: A toilet tank cut open on a white tiled wall: a cat paw presses the button, the flapper lifts and drains the water, the float drops and opens the fill valve, the rising water lifts the float to shut it, and the cat peeks over the lid.
Implementation: Animate only the water level over time and derive float, valve pin and jet from it. Highlight one step label at a time and keep finished ones in white.
Timing: Press at 0.6 s, flapper open at 0.82 s, float starts down at 1.25 s, fill valve opens at 1.5 s, flapper closes at 2.45 s and the float shuts the valve at 4.85 s; 6.4 s in all.
Review: Step through it: the float always rides the surface or hangs at the lowest arm position, and the inlet jet exists only while the valve is open. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-054"></a>

## 054 Equation and Geometry Derivations

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / High contrast
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 154 frames · silent · [MP4](media/054.mp4) · [HTML](atlas.en.html#entry-054)

- **In this clip**　The pizza is painted once and each slice is a sector clip of that image. A fixed index moves every slice from its angle on the circle to its place and heading in the strip, with dimension lines and equation drawn per frame.
- **Source**　[films/054/film.js](studio/films/054/film.js) · `node guide/kit/kit.mjs render studio/films/054 --force`
- **Reference scene**　A pizza on a wooden board over cobalt cloth: the radius and circumference are marked, a cutter makes sixteen slices, they interlock into a near rectangle, and πr and r fly up to form area equals πr².
- **Uses or shot design**　Matching terms move to their corresponding places in the equation, and new terms appear at the appropriate steps.
- **Visual intent**　Rearranging the same slices keeps the area: the length is half the crust and the height is the radius, so the formula needs no memorising.
- **Implementation**　Give each slice a stable identity with start and end poses, sending each half circle to one long edge. Fly the equation terms from the labels on the object so the correspondence holds.
- **Timing and parameters**　Radius and circumference draw from 0.12 to 0.7 s, cutting runs from 0.75 to 1.55 s, slices move from 1.82 s and settle by about 3.2 s, dimensions follow from 3.3 s, and the equation builds from 4.0 to 5.4 s with πr² popping at 5.3 s.
- **Troubleshooting**　If flying terms don't match their labels, start them at the label coordinates. The highlight behind the result can cover the equals sign, so leave a gap.
- **Playback check**　Freeze on the assembled strip: each long edge is eight crust arcs, the height equals the radius and there are still sixteen slices.

**Adaptable production prompt**

~~~text
Create a 154-frame shot at 24 fps (1280 × 720) using Equation and Geometry Derivations. Reference scene: A pizza on a wooden board over cobalt cloth: the radius and circumference are marked, a cutter makes sixteen slices, they interlock into a near rectangle, and πr and r fly up to form area equals πr².
Implementation: Give each slice a stable identity with start and end poses, sending each half circle to one long edge. Fly the equation terms from the labels on the object so the correspondence holds.
Timing: Radius and circumference draw from 0.12 to 0.7 s, cutting runs from 0.75 to 1.55 s, slices move from 1.82 s and settle by about 3.2 s, dimensions follow from 3.3 s, and the equation builds from 4.0 to 5.4 s with πr² popping at 5.3 s.
Review: Freeze on the assembled strip: each long edge is eight crust arcs, the height equals the radius and there are still sixteen slices. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-055"></a>

## 055 Distribution and Heatmap Changes

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Focused
- **Use cases**　Data explanation / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 149 frames · silent · [MP4](media/055.mp4) · [HTML](atlas.en.html#entry-055)

- **In this clip**　The paths of 200 ants are fixed by index. At load, ants per cell are counted at eight sample times, and playback colours the grid only from those discrete counts.
- **Source**　[films/055/film.js](studio/films/055/film.js) · `node guide/kit/kit.mjs render studio/films/055 --force`
- **Reference scene**　On pale blue gingham, ants crowd a cookie until a rolling orange knocks over a jam jar; they migrate to the jam while a grid heatmap underneath updates at set times.
- **Uses or shot design**　Changing color or density traces the migration of a hotspot over time.
- **Visual intent**　The hotspot is first seen on the left, then its cause, and finally it moves right on the same colour scale.
- **Implementation**　Count the heatmap from the ants actually on screen, keep the grid and the class breaks at 1, 3, 6 and 10, crossfade between samples and never normalise per frame.
- **Timing and parameters**　Samples fall at 0.35, 1.15 and 2.0 s, then every 0.6 s until 5.0 s, with a 0.18 s crossfade and a clock running from 14:00 to 14:14. The jar is hit at 1.2 s; the clip lasts 6.2 s.
- **Troubleshooting**　If the swarm hides whole cells, use fewer ants and spread them wider. Flickering colours usually mean counting every frame, so switch to timed samples.
- **Playback check**　At any sample, count the ants in a few cells: the class should match the legend, and the legend never changes.

**Adaptable production prompt**

~~~text
Create a 149-frame shot at 24 fps (1280 × 720) using Distribution and Heatmap Changes. Reference scene: On pale blue gingham, ants crowd a cookie until a rolling orange knocks over a jam jar; they migrate to the jam while a grid heatmap underneath updates at set times.
Implementation: Count the heatmap from the ants actually on screen, keep the grid and the class breaks at 1, 3, 6 and 10, crossfade between samples and never normalise per frame.
Timing: Samples fall at 0.35, 1.15 and 2.0 s, then every 0.6 s until 5.0 s, with a 0.18 s crossfade and a clock running from 14:00 to 14:14. The jar is hit at 1.2 s; the clip lasts 6.2 s.
Review: At any sample, count the ants in a few cells: the class should match the legend, and the legend never changes. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-056"></a>

## 056 Route Draw-On

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Smooth
- **Use cases**　Map tour / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 154 frames · silent · [MP4](media/056.mp4) · [HTML](atlas.en.html#entry-056)

- **In this clip**　The route is a spline sampled by cumulative length, with stitches cut to a fixed length and drawn each frame. Sea, land and hoop are painted once, and each landmark and name patch appears on arrival.
- **Source**　[films/056/film.js](studio/films/056/film.js) · `node guide/kit/kit.mjs render studio/films/056 --force`
- **Reference scene**　A coastal map embroidered on indigo denim in a hoop: a needle trailing yellow thread leaves the old fishing harbour, passes White Stone Steps and Wind Fir Slope, and reaches Fog Cape Lighthouse, which throws golden rays.
- **Uses or shot design**　The endpoint advances along a road or route, revealing places in order.
- **Visual intent**　The eye follows the needle: stitched means travelled, chalk dots mean not yet, and each place is learned as it is reached.
- **Implementation**　Advance by arc length for constant speed, convert each waypoint to a distance, and let its arrival time drive the pause, dot, embroidery and name.
- **Timing and parameters**　Travel takes 3.7 s with a 0.25 s pause at the start and 0.3 s at each middle stop; the needle reaches the lighthouse at about 5.1 s and the rays stitch out from 5.45 to 5.95 s of 6.4 s.
- **Troubleshooting**　If a name shows before the needle arrives, trigger it by distance. A trailing thread can cross the labels, so let it swing off frame.
- **Playback check**　On the first frame of each patch, the needle tip should be touching the matching red dot.

**Adaptable production prompt**

~~~text
Create a 154-frame shot at 24 fps (1280 × 720) using Route Draw-On. Reference scene: A coastal map embroidered on indigo denim in a hoop: a needle trailing yellow thread leaves the old fishing harbour, passes White Stone Steps and Wind Fir Slope, and reaches Fog Cape Lighthouse, which throws golden rays.
Implementation: Advance by arc length for constant speed, convert each waypoint to a distance, and let its arrival time drive the pause, dot, embroidery and name.
Timing: Travel takes 3.7 s with a 0.25 s pause at the start and 0.3 s at each middle stop; the needle reaches the lighthouse at about 5.1 s and the rays stitch out from 5.45 to 5.95 s of 6.4 s.
Review: On the first frame of each patch, the needle tip should be touching the matching red dot. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-057"></a>

## 057 Choropleth Map

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Layered reveal
- **Use cases**　Data explanation / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 139 frames · silent · [MP4](media/057.mp4) · [HTML](atlas.en.html#entry-057)

- **In this clip**　Regions come from noise-warped seed points and never move. Each brick takes its colour from region and year and flips according to its horizontal position; bricks, cloud and rain are rendered in 3D with year card and legend on top.
- **Source**　[films/057/film.js](studio/films/057/film.js) · `node guide/kit/kit.mjs render studio/films/057 --force`
- **Reference scene**　A fictional watershed with illustrative rainfall data, built from toy bricks on a coral table; a cloud with rain sweeps across twice, flipping bricks to the next year’s rainfall class while the unmeasured southwest stays striped.
- **Uses or shot design**　Regional colors update with the selected indicator or year.
- **Visual intent**　Borders and legend stay put while only colours turn over, so three years are read on one scale.
- **Implementation**　Join a data table to fixed bricks by region id, with five classes and a separate no-data pattern, and time the flips from the same sweep line that moves the cloud.
- **Timing and parameters**　The change to 2020 runs from 1.05 to 2.15 s and to 2022 from 3.0 to 4.1 s, each brick flipping in 0.34 s. The year card turns at mid-sweep and the last state holds about 1.7 s.
- **Troubleshooting**　If missing data looks like low rainfall, use a high-contrast stripe. An instant recolour hides the change, so let bricks flip along the cloud front.
- **Playback check**　Compare the three settled frames: white borders coincide, the striped area is unchanged and every colour matches one of the five legend classes.

**Adaptable production prompt**

~~~text
Create a 139-frame shot at 24 fps (1280 × 720) using Choropleth Map. Reference scene: A fictional watershed with illustrative rainfall data, built from toy bricks on a coral table; a cloud with rain sweeps across twice, flipping bricks to the next year’s rainfall class while the unmeasured southwest stays striped.
Implementation: Join a data table to fixed bricks by region id, with five classes and a separate no-data pattern, and time the flips from the same sweep line that moves the cloud.
Timing: The change to 2020 runs from 1.05 to 2.15 s and to 2022 from 3.0 to 4.1 s, each brick flipping in 0.34 s. The year card turns at mid-sweep and the last state holds about 1.7 s.
Review: Compare the three settled frames: white borders coincide, the striped area is unchanged and every colour matches one of the five legend classes. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-058"></a>

## 058 Marker Clustering and Expansion

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Focused
- **Use cases**　Data explanation / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/058.mp4) · [HTML](atlas.en.html#entry-058)

- **In this clip**　Sea and sand are a real-time shader, with umbrellas, ball and towels drawn on canvas. Each small umbrella stores its parent centre and target station and interpolates from the moment of the hit.
- **Source**　[films/058/film.js](studio/films/058/film.js) · `node guide/kit/kit.mjs render studio/films/058 --force`
- **Reference scene**　On a midday beach, three big umbrellas read 4, 5 and 3; a beach ball bounces onto each in turn and they burst into twelve numbered umbrellas at their stations.
- **Uses or shot design**　Individual points merge into counts at a wider zoom and spread apart again when the map moves closer.
- **Visual intent**　Three totals are read first, then each splits from its own spot; once still, twelve can be counted and colour shows where each came from.
- **Implementation**　Give a cluster one start point and start time, show numbers only after 70% of the move, close the parent within 0.2 s and end each arc of the ball on a parent centre.
- **Timing and parameters**　Hits land at 0.95, 2.0 and 3.05 s and the small umbrellas slide out in 0.45 s. The camera eases from 0.86× to 1× over 4.2 s; 5.4 s in all.
- **Troubleshooting**　If umbrellas seem to appear from nowhere, start them together from the parent centre. Overlaps hide numbers, so keep stations more than two radii apart.
- **Playback check**　Count cluster by cluster: each matches its original figure, numbers 1 to 12 appear once each and the total on screen stays 12.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Marker Clustering and Expansion. Reference scene: On a midday beach, three big umbrellas read 4, 5 and 3; a beach ball bounces onto each in turn and they burst into twelve numbered umbrellas at their stations.
Implementation: Give a cluster one start point and start time, show numbers only after 70% of the move, close the parent within 0.2 s and end each arc of the ball on a parent centre.
Timing: Hits land at 0.95, 2.0 and 3.05 s and the small umbrellas slide out in 0.45 s. The camera eases from 0.86× to 1× over 4.2 s; 5.4 s in all.
Review: Count cluster by cluster: each matches its original figure, numbers 1 to 12 appear once each and the total on screen stays 12. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-059"></a>

## 059 Map Flyover and Follow

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Map tour / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 154 frames · silent · [MP4](media/059.mp4) · [HTML](atlas.en.html#entry-059)

- **In this clip**　The route is a spline sampled by arc length. Houses, trees, river and plane are real-time 3D blocks, and the camera sits behind and above the plane, looking along a smoothed heading.
- **Source**　[films/059/film.js](studio/films/059/film.js) · `node guide/kit/kit.mjs render studio/films/059 --force`
- **Reference scene**　A paper plane leaves the clock tower, follows an orange dashed line through a red-roofed town and over a stone bridge, then slows into the yard of River Bend Primary where children raise their arms.
- **Uses or shot design**　Move, tilt, or raise the camera along a route to establish location.
- **Visual intent**　Name cards mark departure and destination, and in between the plane’s heading and the dashes ahead show the way.
- **Implementation**　Average tangent vectors over about 0.3 s either side so turns never take the long way round, bank by the rate of turn and paint the route dashes onto the street.
- **Timing and parameters**　The plane accelerates until 0.7 s and slows from 3.9 to 5.5 s. The tower card leaves at 1.3 s and the school card pops at 4.3 s of 6.4 s.
- **Troubleshooting**　If turns jitter, average the heading as vectors. A trail in the air blocks the view from behind, so lay the dashes on the ground.
- **Playback check**　Through each bend the dashes ahead stay visible, the nose points along travel and the final name is readable at rest.

**Adaptable production prompt**

~~~text
Create a 154-frame shot at 24 fps (1280 × 720) using Map Flyover and Follow. Reference scene: A paper plane leaves the clock tower, follows an orange dashed line through a red-roofed town and over a stone bridge, then slows into the yard of River Bend Primary where children raise their arms.
Implementation: Average tangent vectors over about 0.3 s either side so turns never take the long way round, bank by the rate of turn and paint the route dashes onto the street.
Timing: The plane accelerates until 0.7 s and slows from 3.9 to 5.5 s. The tower card leaves at 1.3 s and the school card pops at 4.3 s of 6.4 s.
Review: Through each bend the dashes ahead stay visible, the nose points along travel and the final name is readable at rest. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-060"></a>

## 060 Territorial and Boundary Changes

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Layered reveal
- **Use cases**　Data explanation / Map tour / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/060.mp4) · [HTML](atlas.en.html#entry-060)

- **In this clip**　Terrain, ice and old outlines are raymarched in a shader each frame. Terminus, width and thickness for the three years are invented for illustration, with only a 0.22 s transition at each switch.
- **Source**　[films/060/film.js](studio/films/060/film.js) · `node guide/kit/kit.mjs render studio/films/060 --force`
- **Reference scene**　An illustrative valley glacier under a midday alpine sun switches between 1994, 2008 and 2022; the tongue retreats, yellow and orange dashed lines keep the old extents and a meltwater lake appears.
- **Uses or shot design**　Boundaries expand, change, or contract as historical time advances.
- **Visual intent**　Year tags are pinned to their own termini, so the viewer can say where the ice reached each year and which stretch was lost.
- **Implementation**　Feed fixed dated extents, tint the difference and let it fade, keep old lines dashed and never interpolate new shapes between years.
- **Timing and parameters**　It switches to 2008 at 1.55 s and to 2022 at 3.15 s, 0.22 s each. Newly bared ground starts dark and lightens while the camera eases forward; 5.6 s in all.
- **Troubleshooting**　If the ice seems to melt continuously, switch at the record dates. Fade old lines with distance when they climb the far slopes.
- **Playback check**　Pause on each year: the ice sits inside that year's outline and each tag is pinned to its terminus.

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Territorial and Boundary Changes. Reference scene: An illustrative valley glacier under a midday alpine sun switches between 1994, 2008 and 2022; the tongue retreats, yellow and orange dashed lines keep the old extents and a meltwater lake appears.
Implementation: Feed fixed dated extents, tint the difference and let it fade, keep old lines dashed and never interpolate new shapes between years.
Timing: It switches to 2008 at 1.55 s and to 2022 at 3.15 s, 0.22 s each. Newly bared ground starts dark and lightens while the camera eases forward; 5.6 s in all.
Review: Pause on each year: the ice sits inside that year's outline and each tag is pinned to its terminus. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-061"></a>

## 061 Terrain Layers and Contours

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Data explanation / Tutorial / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 192 frames · silent · [MP4](media/061.mp4) · [HTML](atlas.en.html#entry-061)

- **In this clip**　The mountain is a 2048-square height field drawn by ray marching, with rock, grass, shadows and lake water. The water climbs in seven 100 m steps, each leaving a colored line at the shoreline that stays visible below the surface. After the water drains, the camera rises overhead and the rock texture gives way to height-banded colors and ink lines.
- **Source**　[films/061/film.js](studio/films/061/film.js) · `node guide/kit/kit.mjs render studio/films/061 --force`
- **Reference scene**　A rocky mountain stands in a lake at dusk beside a color-banded water gauge, with a small sailboat floating at its foot. Rising water slices the peak level by level, leaves the boat stranded on the summit as it drains, and the view ends as a layered contour map.
- **Uses or shot design**　Reveal slices through the elevation surface and show contour lines by height.
- **Visual intent**　Viewers first watch the water take the mountain one step at a time, adding a line at every pause, then see the whole peak wrapped in rings, and finally understand that from directly above these rings are the contours on a map.
- **Implementation**　Drive both terrain and contours from one height field: divide the gap between a pixel's height and a target height by the slope to get distance along the ground, and paint a line where it is under about three pixels. The water is a plane that moves in time, with absorption and reflection based on depth. For the overhead view change only color and lighting, never the geometry or lines.
- **Timing and parameters**　The rise starts at 0.72 s with one step every 0.40 s, seven in all, each settling on a spring (2.5 Hz, damping 0.72). A line begins 0.1 s after its step and closes its ring in 0.28 s. At 3.62 s only the summit remains, draining starts at 4.38 s and takes 0.72 s, and from 5.55 s the camera cranes overhead in 1.35 s as the legend builds from the bottom up.
- **Troubleshooting**　If line width swells and pinches, you are testing raw height difference; divide by slope to get ground distance. If the mountain looks like stacked plates, add radial gullies and a second small peak so every ring differs. If lines vanish underwater, attenuate them less than the terrain.
- **Playback check**　At 5.3 s the seven lines match the seven gauge colors one for one, ordered low to high, crowded on steep ground and spread on gentle ground. In the overhead view the legend matches the color bands. Vertical scale is about twice the horizontal.

**Adaptable production prompt**

~~~text
Create a 192-frame shot at 24 fps (1280 × 720) using Terrain Layers and Contours. Reference scene: A rocky mountain stands in a lake at dusk beside a color-banded water gauge, with a small sailboat floating at its foot. Rising water slices the peak level by level, leaves the boat stranded on the summit as it drains, and the view ends as a layered contour map.
Implementation: Drive both terrain and contours from one height field: divide the gap between a pixel's height and a target height by the slope to get distance along the ground, and paint a line where it is under about three pixels. The water is a plane that moves in time, with absorption and reflection based on depth. For the overhead view change only color and lighting, never the geometry or lines.
Timing: The rise starts at 0.72 s with one step every 0.40 s, seven in all, each settling on a spring (2.5 Hz, damping 0.72). A line begins 0.1 s after its step and closes its ring in 0.28 s. At 3.62 s only the summit remains, draining starts at 4.38 s and takes 0.72 s, and from 5.55 s the camera cranes overhead in 1.35 s as the legend builds from the bottom up.
Review: At 5.3 s the seven lines match the seven gauge colors one for one, ordered low to high, crowded on steep ground and spread on gentle ground. In the overhead view the legend matches the color bands. Vertical scale is about twice the horizontal. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-062"></a>

## 062 Cut-Paper Collage

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Spatial depth
- **Use cases**　Opening / Character performance / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 162 frames · silent · [MP4](media/062.mp4) · [HTML](atlas.en.html#entry-062)

- **In this clip**　Sky, snowy peaks, yellow and orange hills, arched bridge, water strips and flowers are cut as separate paper layers with white torn cores. Each casts a shadow set by its height above the backing, slides up into place, then pans at its own speed. The falling span's shadow offset and blur shrink with its height.
- **Source**　[films/062/film.js](studio/films/062/film.js) · `node guide/kit/kit.mjs render studio/films/062 --force`
- **Reference scene**　In a torn-paper valley at noon, a little red train heads for a broken paper bridge; the missing span drops from above just in time and the train rolls across.
- **Uses or shot design**　Move paper cutouts in separate layers. Torn edges and cast shadows reveal how the layers overlap.
- **Visual intent**　Viewers first read depth from stacked paper, then watch the shadow close in on the falling span and snap tight as it lands, after which the train passes.
- **Implementation**　Draw each cutout's outline, grain and shadow together, and keep one number for its height that drives both shadow offset and blur. Cache static layers as images so grain and torn edges stay put while the whole layer pans.
- **Timing and parameters**　From 0.06 to 1 s the layers spring up one after another (1.2 Hz, damping 0.7). The span appears at 2.15 s and accelerates down from 2.45 to 3.55 s as its height goes from 95 to 10, then bounces and throws paper scraps. One orange hops out and drops back as the train crosses. 6.75 s in total.
- **Troubleshooting**　If the cutouts look like plastic decals, harden the shadows, keep an uneven white core on torn edges and let the grain travel with the paper. If height does not read, scale the shadow offset with height, not just the blur.
- **Playback check**　At 3.0 s the span's shadow is clearly offset and soft; at 3.7 s it almost hugs the edge. Grain and torn edges do not shimmer during the pan.

**Adaptable production prompt**

~~~text
Create a 162-frame shot at 24 fps (1280 × 720) using Cut-Paper Collage. Reference scene: In a torn-paper valley at noon, a little red train heads for a broken paper bridge; the missing span drops from above just in time and the train rolls across.
Implementation: Draw each cutout's outline, grain and shadow together, and keep one number for its height that drives both shadow offset and blur. Cache static layers as images so grain and torn edges stay put while the whole layer pans.
Timing: From 0.06 to 1 s the layers spring up one after another (1.2 Hz, damping 0.7). The span appears at 2.15 s and accelerates down from 2.45 to 3.55 s as its height goes from 95 to 10, then bounces and throws paper scraps. One orange hops out and drops back as the train crosses. 6.75 s in total.
Review: At 3.0 s the span's shadow is clearly offset and soft; at 3.7 s it almost hugs the edge. Grain and torn edges do not shimmer during the pan. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-063"></a>

## 063 Watercolor Wash

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Calm
- **Use cases**　Opening / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/063.mp4) · [HTML](atlas.en.html#entry-063)

- **In this clip**　A pale sky and distant buildings soak in first, then six umbrella panels are washed in one by one with white seams, followed by the raincoat, boots, blue puddle and reflections. Edges dry darker, pigment settles into the paper grain, raindrops push color outward into frilled rings, and the stomp throws a splash.
- **Source**　[films/063/film.js](studio/films/063/film.js) · `node guide/kit/kit.mjs render studio/films/063 --force`
- **Reference scene**　On cool white watercolor paper, a big red umbrella and a child in a yellow raincoat appear on a rainy street; raindrops push blooms into the umbrella's paint, then the child stomps a puddle.
- **Uses or shot design**　Build from pale to dark as pigment spreads locally, leaving some paper white.
- **Visual intent**　Viewers watch color build from pale to deep, then see drops push the settled paint aside, and finally get the snap of a foot landing in water.
- **Implementation**　Precompute a distance field for each shape; jitter its edge with noise, advance it along the brush direction, mix by adding absorbance and pile pigment at the rim as it dries. A bloom only multiplies existing absorbance, lower in the middle and higher on the rim, so bare paper stays untouched.
- **Timing and parameters**　Sky, buildings and ground from 0 to 1.4 s; from 1.05 s one umbrella panel every 0.34 s; child and puddle from 3.3 to 4.4 s; blooms open from 4.25 s; the foot lifts at 4.9 s and stomps at 5.35 s. 7 s in total.
- **Troubleshooting**　If blooms look like stickers, have them only change the depth of existing color instead of painting white spots. If overlapping colors turn muddy, cut the later shape out of the earlier one. If washes look flat, raise the density noise and edge buildup.
- **Playback check**　At 2.3 s the panels have dark edges, uneven interiors and white seams; at 6.4 s the blooms on the umbrella have frilled rims and stay inside it.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Watercolor Wash. Reference scene: On cool white watercolor paper, a big red umbrella and a child in a yellow raincoat appear on a rainy street; raindrops push blooms into the umbrella's paint, then the child stomps a puddle.
Implementation: Precompute a distance field for each shape; jitter its edge with noise, advance it along the brush direction, mix by adding absorbance and pile pigment at the rim as it dries. A bloom only multiplies existing absorbance, lower in the middle and higher on the rim, so bare paper stays untouched.
Timing: Sky, buildings and ground from 0 to 1.4 s; from 1.05 s one umbrella panel every 0.34 s; child and puddle from 3.3 to 4.4 s; blooms open from 4.25 s; the foot lifts at 4.9 s and stomps at 5.35 s. 7 s in total.
Review: At 2.3 s the panels have dark edges, uneven interiors and white seams; at 6.4 s the blooms on the umbrella have frilled rims and stay inside it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-064"></a>

## 064 Ink Wash and Dry Brush

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Opening / Ending / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 180 frames · silent · [MP4](media/064.mp4) · [HTML](atlas.en.html#entry-064)

- **In this clip**　Pale washes go down first, then broad side-brush strokes for haunch and shoulder, firmer lines for back, belly, head and legs, and dry sweeps for mane and tail with wall showing between the hairs. The camera pushes in to the head for the eye, then pulls back and follows the run as tiled eaves, paving and leaf shadows slide past.
- **Source**　[films/064/film.js](studio/films/064/film.js) · `node guide/kit/kit.mjs render studio/films/064 --force`
- **Reference scene**　On a whitewashed wall in morning light, an ink horse is painted stroke by stroke; the last dot gives it an eye, it blinks, lifts its head and gallops along the wall, flicking ink from its hooves.
- **Uses or shot design**　Ink marks grow in the direction of the brushwork, varying in density with broken strokes and dry-brush streaks.
- **Visual intent**　Viewers watch each stroke grow along the anatomy, get close for the dot that completes the eye, then see the painting come alive with its strokes moving through a gallop.
- **Implementation**　Each stroke is a guide curve whose width follows brush pressure, split into many bristles that break where noise fixed to arc length says so. Guide points are computed from the horse's joints, so the gait changes only joint angles and the streaks travel with the strokes without shimmering.
- **Timing and parameters**　Strokes land from 0.1 to 3.4 s, 0.06 to 0.3 s each; the push-in starts at 2.95 s, the eye is dotted at 3.74 s and blinks at 4.1 s; the run starts at 4.2 s, reaches full speed in 0.55 s and takes 0.56 s per stride. 7.5 s in total.
- **Troubleshooting**　If it looks like an outlined silhouette, widen the taper and mix fewer broad strokes with more fine ones. If dry-brush gaps look like noise, stretch them along the stroke. Shimmering bristles during the run mean the noise is in screen space; key it to arc length.
- **Playback check**　At 3.3 s the mane and tail show streaks following the stroke; at 4.0 s the eye has a highlight; between neighbouring gallop frames the bristle gaps move with the stroke without jumping.

**Adaptable production prompt**

~~~text
Create a 180-frame shot at 24 fps (1280 × 720) using Ink Wash and Dry Brush. Reference scene: On a whitewashed wall in morning light, an ink horse is painted stroke by stroke; the last dot gives it an eye, it blinks, lifts its head and gallops along the wall, flicking ink from its hooves.
Implementation: Each stroke is a guide curve whose width follows brush pressure, split into many bristles that break where noise fixed to arc length says so. Guide points are computed from the horse's joints, so the gait changes only joint angles and the streaks travel with the strokes without shimmering.
Timing: Strokes land from 0.1 to 3.4 s, 0.06 to 0.3 s each; the push-in starts at 2.95 s, the eye is dotted at 3.74 s and blinks at 4.1 s; the run starts at 4.2 s, reaches full speed in 0.55 s and takes 0.56 s per stride. 7.5 s in total.
Review: At 3.3 s the mane and tail show streaks following the stroke; at 4.0 s the eye has a highlight; between neighbouring gallop frames the bristle gaps move with the stroke without jumping. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-065"></a>

## 065 Engraved Hatching

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Opening / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 192 frames · silent · [MP4](media/065.mp4) · [HTML](atlas.en.html#entry-065)

- **In this clip**　The block starts solid black: outlines first, then curved lines around the tower, angled facets on the rock, flow lines and foam on the wave, sea and wind lines, and finally rays bursting from the lantern. Cuts expose pale wood with a shadowed lip on the lamp side. Shavings land on the bench, the paper drops, a baren circles over it and it flips to a mirrored black-and-white print.
- **Source**　[films/065/film.js](studio/films/065/film.js) · `node guide/kit/kit.mjs render studio/films/065 --force`
- **Reference scene**　On an inked block under a desk lamp, a gouge engraves a lighthouse in a breaking wave region by region; paper goes on, gets rubbed, then lifts and flips to show the finished print.
- **Uses or shot design**　Carve light lines into broad areas of black in sequence, using the direction of the hatching to describe volume.
- **Visual intent**　Viewers watch batches of lines build form and light out of black, see the lamp come on, then confirm the whole design in the print.
- **Implementation**　Each cut is a polyline with a width that tapers at both ends; families are generated per region, clipped by polygons, and brightness sets the width until the line breaks off. Progress trims each line and the gouge follows one of them. The print reuses the same lines as holes, mirrored.
- **Timing and parameters**　Outlines from 0.3 to 1.5 s, tower and rock from 1.5 to 2.4 s, wave and sea from 2.6 to 4.5 s, the rays at 4.6 s; paper at 5.65 s, then a 0.82 s flip from 6.72 s. 8 s in total.
- **Troubleshooting**　If lines clot into grey, use fewer of them, widen the main contour and let the dark side thin to nothing. If it looks like pattern stickers, make the lines follow each surface instead of sharing one direction.
- **Playback check**　At phone size the wave, lighthouse and two beams still separate and a solid black area remains; the print frame is a mirror image of the block.

**Adaptable production prompt**

~~~text
Create a 192-frame shot at 24 fps (1280 × 720) using Engraved Hatching. Reference scene: On an inked block under a desk lamp, a gouge engraves a lighthouse in a breaking wave region by region; paper goes on, gets rubbed, then lifts and flips to show the finished print.
Implementation: Each cut is a polyline with a width that tapers at both ends; families are generated per region, clipped by polygons, and brightness sets the width until the line breaks off. Progress trims each line and the gouge follows one of them. The print reuses the same lines as holes, mirrored.
Timing: Outlines from 0.3 to 1.5 s, tower and rock from 1.5 to 2.4 s, wave and sea from 2.6 to 4.5 s, the rays at 4.6 s; paper at 5.65 s, then a 0.82 s flip from 6.72 s. 8 s in total.
Review: At phone size the wave, lighthouse and two beams still separate and a solid black area remains; the print frame is a mirror image of the block. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-066"></a>

## 066 Pixel Art Sprites

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Playful / Rhythmic
- **Use cases**　Character performance / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 192 frames · silent · [MP4](media/066.mp4) · [HTML](atlas.en.html#entry-066)

- **In this clip**　Sky, mountains, pines, snow slope and the child are drawn pixel by pixel into a 320×180 buffer, and its centre is enlarged 8 times with nearest-neighbor sampling. Four walk poses hold 3 frames each and advance the body 4 pixels; running poses hold 2. The ball leaves a track and the feet leave prints.
- **Source**　[films/066/film.js](studio/films/066/film.js) · `node guide/kit/kit.mjs render studio/films/066 --force`
- **Reference scene**　On a bright day after snow, a child in a red hat and scarf pushes a growing snowball uphill; it slips over the crest, hits a pine, and a load of snow buries the child, who then pops out.
- **Uses or shot design**　Switch between discrete character poses while retaining a pixel-grid silhouette.
- **Visual intent**　Viewers see each foot plant while the ball grows, chase it down the slope, and get the joke when the snow drops and a head pops out.
- **Implementation**　Build the character from circles, segments and rectangles, then add a one-pixel dark outline, keeping every coordinate an integer. The planted foot moves back relative to the body by exactly the distance the body advances, so it stays put.
- **Timing and parameters**　Pushing uphill until 3.55 s; the ball wobbles on the crest until 4 s; it rolls and accelerates until 5.3 s; snow slides off the branches at 5.55 s and buries the child at 5.95 s; the head appears at 6.75 s. 8 s in total.
- **Troubleshooting**　If the feet skate, make the body's advance per pose equal the planted foot's step back. If edges blur, turn image smoothing off and scale by a whole number.
- **Playback check**　Stepping through, a planted foot does not move for three frames; zoomed in, edges are square pixels with no soft blending.

**Adaptable production prompt**

~~~text
Create a 192-frame shot at 24 fps (1280 × 720) using Pixel Art Sprites. Reference scene: On a bright day after snow, a child in a red hat and scarf pushes a growing snowball uphill; it slips over the crest, hits a pine, and a load of snow buries the child, who then pops out.
Implementation: Build the character from circles, segments and rectangles, then add a one-pixel dark outline, keeping every coordinate an integer. The planted foot moves back relative to the body by exactly the distance the body advances, so it stays put.
Timing: Pushing uphill until 3.55 s; the ball wobbles on the crest until 4 s; it rolls and accelerates until 5.3 s; snow slides off the branches at 5.55 s and buries the child at 5.95 s; the head appears at 6.75 s. 8 s in total.
Review: Stepping through, a planted foot does not move for three frames; zoomed in, edges are square pixels with no soft blending. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-067"></a>

## 067 Frame-by-Frame Cel Animation and Smear Frames

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Characters
- **Perceptual effect**　Fast / Sudden / Handmade
- **Use cases**　Character performance / Action highlight
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/067.mp4) · [HTML](atlas.en.html#entry-067)

- **In this clip**　A two-frame smear stretches the rabbit over the ditch. Gravel kicks up only after its feet land.
- **Source**　[atelier.js](studio/atelier.js) · `python3 studio/make.py 067 --output out`
- **Reference scene**　In a moonlit mountain hollow, a hare crouches, elongates for two frames as it clears a rocky ditch, then lands. Loose gravel bounces a beat later.
- **Uses or shot design**　Add a few exaggerated in-betweens to the key poses for a short, forceful action.
- **Visual intent**　The rabbit first compresses into a compact silhouette. Two elongated smear frames express the burst off the ground, followed by clearly drawn airborne and landing poses.
- **Implementation**　Make an exposure sheet for poses, holds and smear frames. Look up the drawing by frame index.
- **Timing and parameters**　Hold the anticipation pose for about 5–7 frames. Insert the specified 2 smear frames along the direction of travel at launch, then cut straight back to recognizable ears and limbs. Give the landing pose an extra beat.
- **Troubleshooting**　If the smear makes the hare look physically longer, clarify the key poses immediately before and after it and reduce the streak at the trailing end. At normal speed the push-off should register first. The elongated shape should become obvious on pause.
- **Playback check**　At normal speed the action is readable, and stretched poses appear only at the instant of acceleration.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Frame-by-Frame Cel Animation and Smear Frames. Reference scene: In a moonlit mountain hollow, a hare crouches, elongates for two frames as it clears a rocky ditch, then lands. Loose gravel bounces a beat later.
Implementation: Make an exposure sheet for poses, holds and smear frames. Look up the drawing by frame index.
Timing: Hold the anticipation pose for about 5–7 frames. Insert the specified 2 smear frames along the direction of travel at launch, then cut straight back to recognizable ears and limbs. Give the landing pose an extra beat.
Review: At normal speed the action is readable, and stretched poses appear only at the instant of acceleration. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-068"></a>

## 068 Cross Dissolve

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Calm / Smooth
- **Use cases**　Transition / Ending / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/068.mp4) · [HTML](atlas.en.html#entry-068)

- **In this clip**　Two aligned views of the headland share a horizon. The lighthouse beam sweeps the rocks as night takes over.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 068 --output out`
- **Reference scene**　A headland at dusk dissolves into a starry night from the same camera position. The reflections on the sea turn cooler, and the lighthouse sweeps a warm beam across the water.
- **Uses or shot design**　The first shot fades while the next appears, often to suggest the passage of time.
- **Visual intent**　The lighthouse holds its position while dusk dissolves into a starry night. When its beam comes on, viewers register the passage of time.
- **Implementation**　Blend the two frames according to dissolve progress. Subtract the duration of the overlap from the combined running time.
- **Timing and parameters**　Overlap the shots for about 0.7 seconds. Light the nighttime beam after the midpoint of the overlap. Register the shots on the top of the tower and the horizon, then allow about 0.5 seconds for the night image alone.
- **Troubleshooting**　If the tower top splits into two during the dissolve, align both its top and base across the shots, then shorten the time both outlines are visible. At the midpoint there should be one tower body and no sudden dip in brightness.
- **Playback check**　Avoid distracting doubled faces at the midpoint and keep the brightness transition natural.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Cross Dissolve. Reference scene: A headland at dusk dissolves into a starry night from the same camera position. The reflections on the sea turn cooler, and the lighthouse sweeps a warm beam across the water.
Implementation: Blend the two frames according to dissolve progress. Subtract the duration of the overlap from the combined running time.
Timing: Overlap the shots for about 0.7 seconds. Light the nighttime beam after the midpoint of the overlap. Register the shots on the top of the tower and the horizon, then allow about 0.5 seconds for the night image alone.
Review: Avoid distracting doubled faces at the midpoint and keep the brightness transition natural. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-069"></a>

## 069 Directional Wipe

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Smooth / High contrast
- **Use cases**　Transition
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/069.mp4) · [HTML](atlas.en.html#entry-069)

- **In this clip**　A narrow feathered edge crosses roofs, wires, greenhouse arches and leaves arranged in depth.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 069 --output out`
- **Reference scene**　A diagonal wipe moves right across the old town's rooftops, replacing the warm street scene with a glass greenhouse. Roof eaves meet leaf veins along the moving edge.
- **Uses or shot design**　A moving boundary separates two shots, making it useful for successive steps.
- **Visual intent**　The wipe travels from left to right, leading the viewer from the old town into the greenhouse. Leaves progressively take over the frame, and the eye can follow the edge to the new subject.
- **Implementation**　Project screen coordinates onto the direction of travel to calculate the blend weight. Add feathering if needed.
- **Timing and parameters**　Sweep the full width in about 0.45 seconds, starting with a feather width of 1%–3% of the frame width. Extend the start and end positions half a feather width beyond the frame so each endpoint shows a single, complete shot.
- **Troubleshooting**　If the boundary looks like a broad bank of gray fog, narrow the feather and place the main leaves where the edge will reach them in the middle or later part of the wipe. Both locations should be recognizable at the midpoint, with the entire edge advancing in one direction.
- **Playback check**　The boundary travels in a direction consistent with the content movement and completely covers the frame at the endpoints.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Directional Wipe. Reference scene: A diagonal wipe moves right across the old town's rooftops, replacing the warm street scene with a glass greenhouse. Roof eaves meet leaf veins along the moving edge.
Implementation: Project screen coordinates onto the direction of travel to calculate the blend weight. Add feathering if needed.
Timing: Sweep the full width in about 0.45 seconds, starting with a feather width of 1%–3% of the frame width. Extend the start and end positions half a feather width beyond the frame so each endpoint shows a single, complete shot.
Review: The boundary travels in a direction consistent with the content movement and completely covers the frame at the endpoints. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-070"></a>

## 070 Iris In and Out

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Focused / Spatial depth
- **Use cases**　Opening / Transition / Ending
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/070.mp4) · [HTML](atlas.en.html#entry-070)

- **In this clip**　Ten overlapping iris blades close over the sun. The observatory takes over at the same center while the iris is shut.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 070 --output out`
- **Reference scene**　The orchard sunset contracts into a lens aperture. The iris blades close together, then open onto a starry night above the observatory dome.
- **Uses or shot design**　Reveal the next scene outward from a central point, or close the current scene down to a point.
- **Visual intent**　The observatory dome appears first through a small circular opening. As it expands to the four corners, the orchard disappears last at the edges.
- **Implementation**　Compare each pixel's distance from the center with the radius. Correct the horizontal and vertical coordinates for aspect ratio.
- **Timing and parameters**　Center the iris on the dome. Expand its radius from zero to the distance to the farthest frame corner in about 0.65 seconds. Slow the first 0.2 seconds or so to let the dome register.
- **Troubleshooting**　If the iris looks elliptical in widescreen, calculate the radius from pixel distances or correct the coordinate aspect ratio first. Halfway through, the opening should be circular. On the final frame all four corners should show the observatory scene.
- **Playback check**　When the design calls for a circle it should stay circular, with its center aligned to the subject.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Iris In and Out. Reference scene: The orchard sunset contracts into a lens aperture. The iris blades close together, then open onto a starry night above the observatory dome.
Implementation: Compare each pixel's distance from the center with the radius. Correct the horizontal and vertical coordinates for aspect ratio.
Timing: Center the iris on the dome. Expand its radius from zero to the distance to the farthest frame corner in about 0.65 seconds. Slow the first 0.2 seconds or so to let the dome register.
Review: When the design calls for a circle it should stay circular, with its center aligned to the subject. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-071"></a>

## 071 Foreground Occlusion Cut

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Smooth / Spatial depth
- **Use cases**　Transition / Narrative shot / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 180 frames · silent · [MP4](media/071.mp4) · [HTML](atlas.en.html#entry-071)

- **In this clip**　Each season is painted in separate layers (sky, clouds, mountains, fields, trees, road, foreground grass) that scroll at speeds set by depth. The rider's knees are solved from the pedal positions on every frame. A fragment shader builds the bark, with large plates and knots, for a trunk 2120 pixels wide, 1.1 times the frame, rimmed with sky light on both sides, and the whole background is swapped on the frame where it covers everything.
- **Source**　[films/071/film.js](studio/films/071/film.js) · `node guide/kit/kit.mjs render studio/films/071 --force`
- **Reference scene**　A girl in a small yellow cap and a red scarf rides steadily to the right along a country road. Three old trees sweep past right in front of the lens. Each one changes the season and makes her older, until on a winter night the child on her back seat holds up the pinwheel she carried as a little girl.
- **Uses or shot design**　Cut when a foreground object fills the frame so the movement appears continuous.
- **Visual intent**　The viewer first locks on to the girl and her red scarf. A trunk whips past, and she is still there, pedaling in the same spot, but the world and her age have changed, as if half a lifetime went by in one ride.
- **Implementation**　Track the subject sideways so it holds its place on screen. Sweep a foreground sprite wider than the frame across at constant speed, pick the scene from the whole-frame time only, and switch on a frame where the sprite covers all four corners. Keep the subject's speed, facing and one signature item the same in every scene.
- **Timing and parameters**　24 fps, 7.5 seconds. The scene changes at 1.83, 3.71 and 5.58 s. Each trunk crosses at a constant speed in 0.75 s, about 6000 px per second against 520 px per second for the road. From 6 s the bike eases off, and the child raises the pinwheel between 6.2 and 6.8 s.
- **Troubleshooting**　Any gap gives the cut away, so make the occluder wider than the frame by more than one frame of travel, counting its ragged edges. Decide the scene on whole frames, never on motion-blur subframes, or two worlds ghost together. Draw the bark large with deep furrows and cut the blur to about a fifth of the usual length, or it turns to mud up close.
- **Playback check**　Step through 1.83, 3.71 and 5.58 s and the frame before each: all four corners should be bark. The trunk keeps its direction and speed across the change, and the rider does not jump.

**Adaptable production prompt**

~~~text
Create a 180-frame shot at 24 fps (1280 × 720) using Foreground Occlusion Cut. Reference scene: A girl in a small yellow cap and a red scarf rides steadily to the right along a country road. Three old trees sweep past right in front of the lens. Each one changes the season and makes her older, until on a winter night the child on her back seat holds up the pinwheel she carried as a little girl.
Implementation: Track the subject sideways so it holds its place on screen. Sweep a foreground sprite wider than the frame across at constant speed, pick the scene from the whole-frame time only, and switch on a frame where the sprite covers all four corners. Keep the subject's speed, facing and one signature item the same in every scene.
Timing: 24 fps, 7.5 seconds. The scene changes at 1.83, 3.71 and 5.58 s. Each trunk crosses at a constant speed in 0.75 s, about 6000 px per second against 520 px per second for the road. From 6 s the bike eases off, and the child raises the pinwheel between 6.2 and 6.8 s.
Review: Step through 1.83, 3.71 and 5.58 s and the frame before each: all four corners should be bark. The trunk keeps its direction and speed across the change, and the rider does not jump. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-072"></a>

## 072 Page Turn and Folding Curtain

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Handmade / Spatial depth
- **Use cases**　Transition / Tutorial / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/072.mp4) · [HTML](atlas.en.html#entry-072)

- **In this clip**　The front of the paper, its back and the drawn wall are three full-frame textures. A shader rolls the front into a cylinder along a slanted fold line: beyond the line the wall shows, on the cylinder there are two layers, and the flipped part lies over the paper still stuck and casts a shadow. The frame then pushes in slightly on the drawing.
- **Source**　[films/072/film.js](studio/films/072/film.js) · `node guide/kit/kit.mjs render studio/films/072 --force`
- **Reference scene**　During a renovation a scraper lifts one corner, and a whole wall of mustard floral paper curls down on the diagonal, paste streaks on its back, uncovering a child's crayon family portrait and height marks on the white plaster.
- **Uses or shot design**　A page or curtain folds up to show its reverse side and reveal the next page.
- **Visual intent**　The viewer sees a sunlit old wallpaper. Once a corner gives, its own weight drags it down faster and faster, each bit revealing one more thing, until the eye settles on the family portrait.
- **Implementation**　Let one fold position drive the bend of the front, the crop of the back, the cast shadow and the revealed area. Point the fold normal at the corner being lifted and grow the radius as more rolls up. Lay the window light over the finished composite so both layers sit in the same room.
- **Timing and parameters**　24 fps, 5.2 seconds. The scraper pries the corner at 0.6 s. The sheet comes down from 1.1 to 3.85 s, slow then fast, while the roll radius grows from 26 to 110 px. A slow push to 1.13x starts at 3.4 s.
- **Troubleshooting**　If the reverse side looks like a separate gray patch, sample it in the same coordinates as the front and cast the shadow from the same fold line. Strong light bleaches crayon, so add the bright pass at very low opacity.
- **Playback check**　Freeze at 2.3 s: the reverse side, the highlight on the roll and the shadow on the wall should follow one slanted line, with no misalignment in the revealed drawing.

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Page Turn and Folding Curtain. Reference scene: During a renovation a scraper lifts one corner, and a whole wall of mustard floral paper curls down on the diagonal, paste streaks on its back, uncovering a child's crayon family portrait and height marks on the white plaster.
Implementation: Let one fold position drive the bend of the front, the crop of the back, the cast shadow and the revealed area. Point the fold normal at the corner being lifted and grow the radius as more rolls up. Lay the window light over the finished composite so both layers sit in the same room.
Timing: 24 fps, 5.2 seconds. The scraper pries the corner at 0.6 s. The sheet comes down from 1.1 to 3.85 s, slow then fast, while the roll radius grows from 26 to 110 px. A slow push to 1.13x starts at 3.4 s.
Review: Freeze at 2.3 s: the reverse side, the highlight on the roll and the shadow on the wall should follow one slanted line, with no misalignment in the revealed drawing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-073"></a>

## 073 Shape Match Cut

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Sudden / High contrast
- **Use cases**　Transition / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 150 frames · silent · [MP4](media/073.mp4) · [HTML](atlas.en.html#entry-073)

- **In this clip**　The match cut lands on frame 63: on both sides the circle sits at frame center with a 420-pixel radius, ten segments, and a rotation angle from the same function of time.
- **Source**　[films/073/film.js](studio/films/073/film.js) · `node guide/kit/kit.mjs render studio/films/073 --force`
- **Reference scene**　An orange is sliced on a white-tiled counter and the cut face turns slowly. On the next frame the same circle is a beach umbrella; the view pulls back to sea and towel, the wind carries the umbrella off, and a sliced orange is waiting on a plate underneath.
- **Uses or shot design**　A similar subject in the second shot picks up a shape or action established in the first.
- **Visual intent**　Two unrelated places are joined by one shape, so the eye knows where to rest without any transition effect.
- **Implementation**　The fruit slice and the umbrella are drawn differently but share center, radius, segment count and spin(t)=0.35+max(0,t−0.8)×0.85; the kitchen is drawn before the cut and the beach after it, with no dissolve.
- **Timing and parameters**　The orange rolls into place by 0.8 s, the knife passes at 0.86 s, the slice settles at center by 2 s and holds about 0.6 s, the cut is at 2.625 s, the umbrella flies off from 4.15 to 5.35 s, then a one-second push-in finds the plate.
- **Troubleshooting**　Let the circle sit alone at center for half a second before cutting; if center, radius, segment angle or spin speed disagree across the cut, it reads as an ordinary hard cut.
- **Playback check**　Overlay the frames on either side of the cut at half opacity: the rim and ten dividers should nearly coincide, and your gaze should not need to move.

**Adaptable production prompt**

~~~text
Create a 150-frame shot at 24 fps (1280 × 720) using Shape Match Cut. Reference scene: An orange is sliced on a white-tiled counter and the cut face turns slowly. On the next frame the same circle is a beach umbrella; the view pulls back to sea and towel, the wind carries the umbrella off, and a sliced orange is waiting on a plate underneath.
Implementation: The fruit slice and the umbrella are drawn differently but share center, radius, segment count and spin(t)=0.35+max(0,t−0.8)×0.85; the kitchen is drawn before the cut and the beach after it, with no dissolve.
Timing: The orange rolls into place by 0.8 s, the knife passes at 0.86 s, the slice settles at center by 2 s and holds about 0.6 s, the cut is at 2.625 s, the umbrella flies off from 4.15 to 5.35 s, then a one-second push-in finds the plate.
Review: Overlay the frames on either side of the cut at half opacity: the rim and ten dividers should nearly coincide, and your gaze should not need to move. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-074"></a>

## 074 Whip-Pan Transition

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Fast / Sudden / Showy
- **Use cases**　Transition / Action highlight / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/074.mp4) · [HTML](atlas.en.html#entry-074)

- **In this clip**　The two cuts fall on frames 30 and 85 with matched background speed on both sides; the snowball is positioned in screen space, so it stays sharp while the scenery smears.
- **Source**　[films/074/film.js](studio/films/074/film.js) · `node guide/kit/kit.mjs render studio/films/074 --force`
- **Reference scene**　In a snowy village a child winds up and throws a snowball; the view whips right with it and stops on a snowman by a frozen pond, knocking off its hat. The snowman packs a huge one, throws back, and the view whips left to splat the child in the face.
- **Uses or shot design**　Blur from a fast horizontal whip-pan carries the cut into a new scene moving in the same direction.
- **Visual intent**　A whip-pan should feel like one turn of the head: same direction, speed carried across the cut, and the thrown object always visible.
- **Implementation**　Camera offset is 1600×u³ on the way out and 2222×(1−s)³ while braking, over 0.1875 s and 0.25 s so the speeds match at the cut; 48 sub-frames are averaged during each whip.
- **Timing and parameters**　Accelerate for 0.19 s, hard cut at peak speed, decelerate for 0.25 s; about 0.8 s from release to impact, then 0.8 s for the hat to tumble and land back.
- **Troubleshooting**　Use one speed on both sides and scale each travel distance by its duration; keep both horizons at the same height and never let the camera bounce back.
- **Playback check**　Step through the four frames around the cut: smear direction agrees, the snowball position is continuous, the horizon holds, and the new subject reads at once after braking.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Whip-Pan Transition. Reference scene: In a snowy village a child winds up and throws a snowball; the view whips right with it and stops on a snowman by a frozen pond, knocking off its hat. The snowman packs a huge one, throws back, and the view whips left to splat the child in the face.
Implementation: Camera offset is 1600×u³ on the way out and 2222×(1−s)³ while braking, over 0.1875 s and 0.25 s so the speeds match at the cut; 48 sub-frames are averaged during each whip.
Timing: Accelerate for 0.19 s, hard cut at peak speed, decelerate for 0.25 s; about 0.8 s from release to impact, then 0.8 s for the hat to tumble and land back.
Review: Step through the four frames around the cut: smear direction agrees, the snowball position is continuous, the horizon holds, and the new subject reads at once after braking. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-075"></a>

## 075 Push-Through Transition

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Spatial depth / High impact / Smooth
- **Use cases**　Opening / Transition / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/075.mp4) · [HTML](atlas.en.html#entry-075)

- **In this clip**　A brass rim and valve wheel pass the camera before fish and bubbles open onto the whale in deep water.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 075 --output out`
- **Reference scene**　The camera pushes through a brass porthole and passes nearby silver fish and bubbles. A shaft of light in the canyon reveals an entire humpback whale, with a calf farther away.
- **Uses or shot design**　Push the camera through a door, screen, or letter counter into the next scene.
- **Visual intent**　The porthole first frames the school of fish. The viewpoint moves forward through the center until the rim clears all four edges and the underwater scene fills the frame.
- **Implementation**　Scale the opening mask and the perspective of the scene behind it together. Complete the switch once the opening fills the frame.
- **Timing and parameters**　Push in continuously for about 0.9 seconds, keeping enough of the rim visible in the first half to identify the opening. Enlarge the porthole and the background about the same vanishing point. Cut to the wide view once the inner opening covers the farthest frame corner.
- **Troubleshooting**　If the push-through looks like a cut to a separate enlargement, align the viewpoints and match the same fish's screen trajectory across the two shots. Watch the fish near the center. Its direction and size should carry through the frame where the porthole rim disappears.
- **Playback check**　The vanishing point and direction of travel remain consistent across the two shots.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Push-Through Transition. Reference scene: The camera pushes through a brass porthole and passes nearby silver fish and bubbles. A shaft of light in the canyon reveals an entire humpback whale, with a calf farther away.
Implementation: Scale the opening mask and the perspective of the scene behind it together. Complete the switch once the opening fills the frame.
Timing: Push in continuously for about 0.9 seconds, keeping enough of the rim visible in the first half to identify the opening. Enlarge the porthole and the background about the same vanishing point. Cut to the wide view once the inner opening covers the farthest frame corner.
Review: The vanishing point and direction of travel remain consistent across the two shots. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-076"></a>

## 076 Mosaic Reassembly

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Showy / Layered reveal
- **Use cases**　Transition / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/076.mp4) · [HTML](atlas.en.html#entry-076)

- **In this clip**　Local time travels diagonally through the panes. They narrow, turn and open again on a mountain night.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 076 --output out`
- **Reference scene**　Small panes in a greenhouse flip along a diagonal wavefront. Their dark backs pass across the image and reassemble into a starry sky behind the mountains.
- **Uses or shot design**　Divide the old picture into tiles and replace it with the new one through staggered local flips.
- **Visual intent**　Flip the greenhouse panes into a night sky along a diagonal wave from lower left to upper right. Its origin and endpoint should be clear.
- **Implementation**　Sample both shots one tile at a time. Assign each tile its own progress using a fixed order or random seed.
- **Timing and parameters**　Set each tile's start frame from its center's projection onto the diagonal. Stagger neighboring diagonals by about 2 frames and let each tile turn over in 4–6 frames. Allow the top-right tile its full turn time.
- **Troubleshooting**　If isolated tiles flash ahead of the wave, keep the random variation in start times shorter than the interval between neighboring wavefronts. Preview at a smaller size. One main front should dominate, and every tile should show the night sky on the final frame.
- **Playback check**　No last tile hangs unfinished, and the viewer can still identify a visual focus amid the local changes.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Mosaic Reassembly. Reference scene: Small panes in a greenhouse flip along a diagonal wavefront. Their dark backs pass across the image and reassemble into a starry sky behind the mountains.
Implementation: Sample both shots one tile at a time. Assign each tile its own progress using a fixed order or random seed.
Timing: Set each tile's start frame from its center's projection onto the diagonal. Stagger neighboring diagonals by about 2 frames and let each tile turn over in 4–6 frames. Allow the top-right tile its full turn time.
Review: No last tile hangs unfinished, and the viewer can still identify a visual focus amid the local changes. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-077"></a>

## 077 Freeze Frame and Release

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Sudden / Focused
- **Use cases**　Action highlight / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/077.mp4) · [HTML](atlas.en.html#entry-077)

- **In this clip**　The skater and the dust freeze together at the top of the jump, leaving the trick name free to move.
- **Source**　[timing.js](studio/timing.js) · `python3 studio/make.py 077 --output out`
- **Reference scene**　A skateboarder clears a concrete step. The image freezes at the apex and the trick name appears. The dust and its shadow resume moving with the skater.
- **Uses or shot design**　Stop the action abruptly, hold long enough to read, then resume.
- **Visual intent**　The skater freezes at the apex, clearly showing the gaps between the board, the shoes and the ground. The trick name appears during the hold.
- **Implementation**　Map a run of output frames to one source frame, then resume the source clock.
- **Timing and parameters**　Freeze on the frame where the board or the hips reach their highest point. Hold for about 0.7 seconds and bring in the name about 0.1 seconds after the freeze. Retract the text, then resume the descent on the next source frame.
- **Troubleshooting**　If unfreezing seems to cause a second jump, check that playback has not resumed on the ascent. Step through the board height. It should descend naturally after release, with no doubled board edge during the hold.
- **Playback check**　Motion resumes from the right pose. Captions and narration each keep their correct timing.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Freeze Frame and Release. Reference scene: A skateboarder clears a concrete step. The image freezes at the apex and the trick name appears. The dust and its shadow resume moving with the skater.
Implementation: Map a run of output frames to one source frame, then resume the source clock.
Timing: Freeze on the frame where the board or the hips reach their highest point. Hold for about 0.7 seconds and bring in the name about 0.1 seconds after the freeze. Retract the text, then resume the descent on the next source frame.
Review: Motion resumes from the right pose. Captions and narration each keep their correct timing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-078"></a>

## 078 Speed Ramp

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Fast / Rhythmic / Showy
- **Use cases**　Action highlight / Music synchronization / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/078.mp4) · [HTML](atlas.en.html#entry-078)

- **In this clip**　Integrated speed drives travel, wheels and pedals together. The rider’s knees follow the pedals through inverse kinematics.
- **Source**　[timing.js](studio/timing.js) · `python3 studio/make.py 078 --output out`
- **Reference scene**　A road cyclist races past the grandstand. Before the arch, the action slows enough to make out the spokes and pedals, then speeds up again beyond the bridge.
- **Uses or shot design**　Speed through intermediate action and slow down at its climax.
- **Visual intent**　The cyclist's acceleration past the stands builds anticipation. Only near the arch does the action slow enough to read the rider's pose. After passing through, the rider quickly leaves the frame.
- **Implementation**　Integrate the speed curve to obtain monotonically increasing source time. First lock the output frame that carries the action peak.
- **Timing and parameters**　Lock the output frame where the front of the bike reaches the arch. Over roughly 0.3 seconds before the arch, ramp down to 0.5× speed. After passing through, ramp up to about 1.8×. Join the speed curves smoothly on either side.
- **Troubleshooting**　If the slow section misses the arch, anchor the source frame where the cyclist passes through it. Integrate the speed curve in both directions from that anchor to rebuild the source-frame mapping. At normal playback speed, the rider's position relative to the arch should be clear during the slow section.
- **Playback check**　Speed changes join smoothly, and the target action lands on the designated frame.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Speed Ramp. Reference scene: A road cyclist races past the grandstand. Before the arch, the action slows enough to make out the spokes and pedals, then speeds up again beyond the bridge.
Implementation: Integrate the speed curve to obtain monotonically increasing source time. First lock the output frame that carries the action peak.
Timing: Lock the output frame where the front of the bike reaches the arch. Over roughly 0.3 seconds before the arch, ramp down to 0.5× speed. After passing through, ramp up to about 1.8×. Join the speed curves smoothly on either side.
Review: Speed changes join smoothly, and the target action lands on the designated frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-079"></a>

## 079 Slow-Motion Frame Interpolation

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Smooth / High contrast
- **Use cases**　Tutorial / Action highlight / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/079.mp4) · [HTML](atlas.en.html#entry-079)

- **In this clip**　Both balls follow one curve. The upper lane samples every sixth frame and the lower lane shows the intervening positions.
- **Source**　[timing.js](studio/timing.js) · `python3 studio/make.py 079 --output out`
- **Reference scene**　Two strips of court footage show the same spinning ball bouncing. The upper strip updates four times a second. The lower strip smoothly interpolates both the ball's position and its seam angle.
- **Uses or shot design**　Slow rapid movement by estimating intermediate poses from adjacent frames.
- **Visual intent**　Both views of the spinning ball start and arrive together. In the lower view the center and surface markings move continuously, so the difference is visible between the original samples.
- **Implementation**　Favor high-frame-rate footage. For missing frames, estimate optical flow and occlusion, then resample.
- **Timing and parameters**　Start with a comparison at half speed (2× slow motion). Insert one frame between each pair of source frames so the top and bottom rows share the original sample times. Estimate center displacement and rotation, treating the ball's edge separately from the background.
- **Troubleshooting**　If the ball develops a double edge or the seam seems to reverse, constrain optical flow across the silhouette and check the actual direction of spin. The rows should match at every original sample time. Each intermediate frame should contain a single round ball.
- **Playback check**　Inspect fingers, railings, and edges of crossing objects for interpolation artifacts.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Slow-Motion Frame Interpolation. Reference scene: Two strips of court footage show the same spinning ball bouncing. The upper strip updates four times a second. The lower strip smoothly interpolates both the ball's position and its seam angle.
Implementation: Favor high-frame-rate footage. For missing frames, estimate optical flow and occlusion, then resample.
Timing: Start with a comparison at half speed (2× slow motion). Insert one frame between each pair of source frames so the top and bottom rows share the original sample times. Estimate center displacement and rotation, treating the ball's edge separately from the background.
Review: Inspect fingers, railings, and edges of crossing objects for interpolation artifacts. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-080"></a>

## 080 Reverse and Ping-Pong Playback

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Dreamlike / Smooth
- **Use cases**　Transition / Action highlight / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/080.mp4) · [HTML](atlas.en.html#entry-080)

- **In this clip**　Pebble, droplets, reflections and ripples all read the same time index in reverse on the return pass.
- **Source**　[timing.js](studio/timing.js) · `python3 studio/make.py 080 --output out`
- **Reference scene**　A flat stone arcs down into a stream. In reverse, each bright droplet retraces its path and the ripples draw back to a single point.
- **Uses or shot design**　Play an action in reverse, or play it forward and then retrace its path.
- **Visual intent**　On the reverse pass, the stone's splash gathers back together. Its earlier ripples and the stone's trajectory make the reversal of time legible.
- **Implementation**　Reverse the source-frame indices. Include the turnaround frame only once when joining the two directions.
- **Timing and parameters**　Turn around on the frame where the splash has its fullest shape. Show it once and sample backward at the original time intervals. Set the pause after returning to the first frame according to whether the sequence will loop.
- **Troubleshooting**　If the turnaround seems to stick at the top, remove any duplicated source frame and extra easing at the join. Follow the highest droplet. Its displacements should mirror each other around a single change of direction.
- **Playback check**　The join adds no duplicate hold, and the meaning of cause-and-effect moments remains clear.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Reverse and Ping-Pong Playback. Reference scene: A flat stone arcs down into a stream. In reverse, each bright droplet retraces its path and the ripples draw back to a single point.
Implementation: Reverse the source-frame indices. Include the turnaround frame only once when joining the two directions.
Timing: Turn around on the frame where the splash has its fullest shape. Show it once and sample backward at the original time intervals. Set the pause after returning to the first frame according to whether the sequence will loop.
Review: The join adds no duplicate hold, and the meaning of cause-and-effect moments remains clear. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-081"></a>

## 081 Jump Cuts and Time Compression

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Sudden / Rhythmic
- **Use cases**　Tutorial / Narrative shot / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/081.mp4) · [HTML](atlas.en.html#entry-081)

- **In this clip**　The whole riverbank is raymarched. A single depth value pinches the trunk into an hourglass and grows the pile of wood chips. Seven hard cuts change only the sky, the notch depth and the beaver's pose, while the stump, rocks and distant pines stay exactly where they are.
- **Source**　[films/081/film.js](studio/films/081/film.js) · `node guide/kit/kit.mjs render studio/films/081 --force`
- **Reference scene**　On a riverbank, a beaver can't reach an apple, so it starts gnawing through the tree. From one locked camera, time jumps from dawn to noon, sunset, moonlight and the next daybreak. The tree topples into the river, the apple bounces into the beaver's paws, and soon only the core is left.
- **Uses or shot design**　Use successive cuts at one location to remove waiting or repeated actions.
- **Visual intent**　Viewers first see a beaver straining for an apple. Then each cut brings a new sky and a thinner trunk, so they understand that a whole night of work has been skipped. Only the fall plays out in full.
- **Implementation**　Use one fixed camera and a cut table that gives each segment its sky, progress value and pose, looked up by frame number. Clamp motion-blur sub-frame times to the current segment so that hard cuts never blend into one another.
- **Timing and parameters**　6 seconds at 24 fps. Cut at frames 26, 38, 50, 62, 74, 114 and 130, with notch depths of 0, 0.34, 0.54, 0.73, 0.87, 0.955 and 1. The middle segments last 12 frames each and the falling segment 40. The tree falls from frame 87 to 103, with its angle accelerating as time to the power of 2.5.
- **Troubleshooting**　If a cut doesn't feel like time has passed, push neighbouring skies further apart in warmth and shadow direction. If it feels like a change of place, make sure the camera and every fixed object are completely still and that motion blur never crosses a cut.
- **Playback check**　Step through the two frames on either side of each cut. The tree roots, rocks and pines should line up exactly, with changes only in the sky, notch, chips and beaver.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Jump Cuts and Time Compression. Reference scene: On a riverbank, a beaver can't reach an apple, so it starts gnawing through the tree. From one locked camera, time jumps from dawn to noon, sunset, moonlight and the next daybreak. The tree topples into the river, the apple bounces into the beaver's paws, and soon only the core is left.
Implementation: Use one fixed camera and a cut table that gives each segment its sky, progress value and pose, looked up by frame number. Clamp motion-blur sub-frame times to the current segment so that hard cuts never blend into one another.
Timing: 6 seconds at 24 fps. Cut at frames 26, 38, 50, 62, 74, 114 and 130, with notch depths of 0, 0.34, 0.54, 0.73, 0.87, 0.955 and 1. The middle segments last 12 frames each and the falling segment 40. The tree falls from frame 87 to 103, with its angle accelerating as time to the power of 2.5.
Review: Step through the two frames on either side of each cut. The tree roots, rocks and pines should line up exactly, with changes only in the sky, notch, chips and beaver. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-082"></a>

## 082 Seamless Loop

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Smooth / Calm
- **Use cases**　Ending / Atmospheric background / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/082.mp4) · [HTML](atlas.en.html#entry-082)

- **In this clip**　The marble's position is a piecewise function with a 6-second period: a circular lift, a uniformly accelerating slope, parabolic hops and an accelerating return. The wheel makes exactly two turns per loop, the marble's swirl turns a whole number of times and the gentle camera follow shares the same period.
- **Source**　[films/082/film.js](studio/films/082/film.js) · `node guide/kit/kit.mjs render studio/films/082 --force`
- **Reference scene**　A wooden marble machine against a warm white wall. A red glass marble is scooped to the top by a paddle wheel, rolls down a long rail, strikes six coloured bars in turn and returns along the lower track to the foot of the wheel.
- **Uses or shot design**　Match the end of the action naturally to its beginning for a repeating background.
- **Visual intent**　Viewers follow the red marble all the way round, watch the wheel pick it up again and can't tell where the loop began.
- **Implementation**　Drive every motion from t modulo the period. Use whole numbers for wheel turns, pattern turns and sway cycles, and compute decaying reactions from the time since their last trigger so that everything returns to its starting state.
- **Timing and parameters**　144 frames at 24 fps, output as a half-open interval. The wheel lifts the marble from 0 to 1.5 seconds, it leaves the long rail at 2.45 seconds, strikes a bar every 0.45 seconds from 2.7 to 4.95 seconds and is back at the pickup point at 6 seconds.
- **Troubleshooting**　If the join hesitates, check that the last frame doesn't repeat the first, that the marble enters and leaves the wheel at matching speeds and that extras such as the pinwheel and ringing bars settle within one period.
- **Playback check**　Loop it three times and watch only the marble at the foot of the wheel. Its step between the last three frames and the first three should be the same.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Seamless Loop. Reference scene: A wooden marble machine against a warm white wall. A red glass marble is scooped to the top by a paddle wheel, rolls down a long rail, strikes six coloured bars in turn and returns along the lower track to the foot of the wheel.
Implementation: Drive every motion from t modulo the period. Use whole numbers for wheel turns, pattern turns and sway cycles, and compute decaying reactions from the time since their last trigger so that everything returns to its starting state.
Timing: 144 frames at 24 fps, output as a half-open interval. The wheel lifts the marble from 0 to 1.5 seconds, it leaves the long rail at 2.45 seconds, strikes a bar every 0.45 seconds from 2.7 to 4.95 seconds and is back at the pickup point at 6 seconds.
Review: Loop it three times and watch only the marble at the foot of the wheel. Its step between the last three frames and the first three should be the same. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-083"></a>

## 083 Split Edits (J-Cut and L-Cut)

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Smooth / Rhythmic
- **Use cases**　Transition / Talking heads and interviews / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 156 frames · audio · [MP4](media/083.mp4) · [HTML](atlas.en.html#entry-083)

- **In this clip**　The picture cuts at 2 and 4 seconds. The train sound runs from 1.15 to 6.25 seconds, entering 0.85 seconds before the train is seen and leaving 2.25 seconds after its shot ends. For half a second after the cut back the train is heard but not seen. A two-track strip at the bottom shows both overlaps.
- **Source**　[films/083/film.js](studio/films/083/film.js) · `node guide/kit/kit.mjs mix studio/films/083 && node guide/kit/kit.mjs render studio/films/083 --force`
- **Reference scene**　A child in a yellow coat is giving a snowman its carrot nose when a train whistle sounds from off screen. The picture cuts to the approaching steam train, then back to the child while the train is still heard, until it passes behind and its wind tosses the snowman's hat onto the child's head.
- **Uses or shot design**　Let sound from the next scene arrive before its picture, or carry the previous scene's sound into the next shot.
- **Visual intent**　Viewers wonder with the child where the sound is coming from and get the answer in the next shot. After the cut back, the sound tells them the train is on its way.
- **Implementation**　Keep picture cut points and audio in and out points separately. The cuts choose which shot to draw, while the sound is synthesised on its own clock and plays without a break. Draw the track strip from the same times so the playhead and waveform match the audio.
- **Timing and parameters**　6.5 seconds at 24 fps. A short whistle at 1.15 seconds, a long one on the cut at 2 seconds, the cut back at 4, the train enters at 4.5, the hat lifts at 5.14 and lands at 5.66.
- **Troubleshooting**　If it sounds like two clips joined together, carry one sound across the cut without restarting it. If the early entrance goes unnoticed, have someone on screen react to it.
- **Playback check**　With eyes closed it should be one train coming closer without a break. With eyes open, the child turns before the first cut, and after the second cut the train is heard before it enters the frame.

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Split Edits (J-Cut and L-Cut). Reference scene: A child in a yellow coat is giving a snowman its carrot nose when a train whistle sounds from off screen. The picture cuts to the approaching steam train, then back to the child while the train is still heard, until it passes behind and its wind tosses the snowman's hat onto the child's head.
Implementation: Keep picture cut points and audio in and out points separately. The cuts choose which shot to draw, while the sound is synthesised on its own clock and plays without a break. Draw the track strip from the same times so the playhead and waveform match the audio.
Timing: 6.5 seconds at 24 fps. A short whistle at 1.15 seconds, a long one on the cut at 2 seconds, the cut back at 4, the train enters at 4.5, the hat lifts at 5.14 and lands at 5.66.
Review: With eyes closed it should be one train coming closer without a break. With eyes open, the child turns before the first cut, and after the second cut the train is heard before it enters the frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-084"></a>

## 084 Dolly In and Out

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Opening / Product showcase / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/084.mp4) · [HTML](atlas.en.html#entry-084)

- **In this clip**　A fixed focal length and a track from three meters to two and back separate columns, floor tiles and the far window.
- **Source**　[camera.js](studio/camera.js) · `python3 studio/make.py 084 --output out`
- **Reference scene**　Dolly down a stone corridor toward a brass armillary sphere, then pull back. The nearest columns leave the frame first, while the distant window and floor tiles move according to their depth.
- **Uses or shot design**　Move the camera toward or away from the subject. The relative positions of the foreground and background change with distance.
- **Visual intent**　Place the armillary sphere between two columns. On the dolly in, the edges of the columns move apart while the distant window stays aligned with the sphere's axis, giving viewers a sense of moving forward.
- **Implementation**　Move the camera along its path, lock its look-at target and adjust the near and far clipping planes.
- **Timing and parameters**　Keep focal length fixed and move along the exhibit's axis, reducing camera distance from 3 m to 2 m in 1.4 seconds. Hold the near view for 8 frames to show the ring markings, then pull back over 1.6 seconds.
- **Troubleshooting**　If the dolly move looks like an enlarged photograph, place a column ahead of the exhibit, roughly halfway between it and the camera. Compare the first and closest frames. The column edge should travel across part of a windowpane while the instrument's entire ring stays in frame.
- **Playback check**　The foreground shows stronger parallax, and the approaching subject clears the near clipping plane.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Dolly In and Out. Reference scene: Dolly down a stone corridor toward a brass armillary sphere, then pull back. The nearest columns leave the frame first, while the distant window and floor tiles move according to their depth.
Implementation: Move the camera along its path, lock its look-at target and adjust the near and far clipping planes.
Timing: Keep focal length fixed and move along the exhibit's axis, reducing camera distance from 3 m to 2 m in 1.4 seconds. Hold the near view for 8 frames to show the ring markings, then pull back over 1.6 seconds.
Review: The foreground shows stronger parallax, and the approaching subject clears the near clipping plane. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-085"></a>

## 085 Optical Zoom

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Focused / Smooth
- **Use cases**　Product showcase / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/085.mp4) · [HTML](atlas.en.html#entry-085)

- **In this clip**　The camera stays in one place while the focal length changes from 35 to 60 mm. The entire gallery scales together.
- **Source**　[camera.js](studio/camera.js) · `python3 studio/make.py 085 --output out`
- **Reference scene**　Lock the camera in the stone corridor. The entire hall and brass armillary sphere enlarge by the same factor while focus stays on the rings.
- **Uses or shot design**　Narrow or widen the angle of view with the camera in a fixed position. Framing changes while perspective relationships stay consistent.
- **Visual intent**　The view tightens from a row of columns to the markings on the armillary sphere. The same column continues to hide the same part of the window frame, making the camera's fixed position apparent.
- **Implementation**　Keep the camera position fixed. Vary the field of view (FOV) or focal length over time and update the projection.
- **Timing and parameters**　Hold the wide view for 0.4 seconds. Over 1.8 seconds, change focal length from 35 mm to 60 mm, easing to a stop. Leave 0.6 seconds to read the scale.
- **Troubleshooting**　If the instrument slides to one side during the zoom, center the optical axis on it and remove lateral camera movement. Overlay wide and tight frames and check that the column and window occlusions correspond.
- **Playback check**　Check that the camera position has stayed fixed and the final framing retains the necessary subject.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Optical Zoom. Reference scene: Lock the camera in the stone corridor. The entire hall and brass armillary sphere enlarge by the same factor while focus stays on the rings.
Implementation: Keep the camera position fixed. Vary the field of view (FOV) or focal length over time and update the projection.
Timing: Hold the wide view for 0.4 seconds. Over 1.8 seconds, change focal length from 35 mm to 60 mm, easing to a stop. Leave 0.6 seconds to read the scale.
Review: Check that the camera position has stayed fixed and the final framing retains the necessary subject. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-086"></a>

## 086 Dolly Zoom

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / High impact / Dreamlike
- **Use cases**　Narrative shot / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/086.mp4) · [HTML](atlas.en.html#entry-086)

- **In this clip**　Focal length falls from 48 to 32 mm as distance drops from three meters to two. The armillary sphere holds its size.
- **Source**　[camera.js](studio/camera.js) · `python3 studio/make.py 086 --output out`
- **Reference scene**　The armillary sphere stays in the same place on screen as the camera moves toward it. The distant window seems to shrink away while the near columns spread outward faster on both sides.
- **Uses or shot design**　Keep the subject approximately the same size while the background perspective compresses or expands conspicuously.
- **Visual intent**　Use the outer ring of the armillary sphere as a fixed-size reference. As the camera moves closer, the distant window shrinks behind the ring, drawing attention to the changing depth of the hall.
- **Implementation**　Adjust camera distance and field of view (FOV) together so the subject maintains a constant image-plane height.
- **Timing and parameters**　Over 2 seconds, reduce the camera's distance to the subject center from 3 m to 2 m and the focal length from 48 mm to 32 mm. Preserve the focal-length-to-distance ratio on every frame.
- **Troubleshooting**　If the move just feels like a forward rush, align the top and bottom of the instrument's outer ring in the first and last frames. Keep its image-height change under 3%, then check that the distant window's edges visibly retreat toward the center.
- **Playback check**　The subject's size remains nearly locked while spatial relationships in the background visibly change.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Dolly Zoom. Reference scene: The armillary sphere stays in the same place on screen as the camera moves toward it. The distant window seems to shrink away while the near columns spread outward faster on both sides.
Implementation: Adjust camera distance and field of view (FOV) together so the subject maintains a constant image-plane height.
Timing: Over 2 seconds, reduce the camera's distance to the subject center from 3 m to 2 m and the focal length from 48 mm to 32 mm. Preserve the focal-length-to-distance ratio on every frame.
Review: The subject's size remains nearly locked while spatial relationships in the background visibly change. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-087"></a>

## 087 Orbit Shot

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Product showcase / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/087.mp4) · [HTML](atlas.en.html#entry-087)

- **In this clip**　The lighthouse, roofs, railing and lamps occupy different depths. Visibility changes as the viewpoint orbits the model.
- **Source**　[camera.js](studio/camera.js) · `python3 studio/make.py 087 --output out`
- **Reference scene**　The camera orbits the headland model. A house passes across the tower, and the overlap between the cast-iron streetlamp and the platform railing reverses as the viewpoint changes.
- **Uses or shot design**　The camera moves around a central subject as foreground silhouettes occlude it in turn.
- **Visual intent**　Let a side building hide part of the tower first. As the camera orbits, reveal the full tower shaft behind the railing. The changes in occlusion establish the layout of the headland lighthouse.
- **Implementation**　Set the camera position and look-at point with spherical coordinates or splines. Smooth the camera's up vector.
- **Timing and parameters**　Maintain the orbit radius and elevation angle. Circle the tower through 200° in about 3 seconds, easing in and out over 6 frames each. Slow slightly as the side building separates visually from the tower.
- **Troubleshooting**　If the lighthouse appears to spin in place, retain a distant shore behind it as a reference. Halfway around, the lantern should still be in frame while the far shore has shifted relative to the railing.
- **Playback check**　The horizon avoids unintended roll, and viewers can reacquire the subject after an occlusion.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Orbit Shot. Reference scene: The camera orbits the headland model. A house passes across the tower, and the overlap between the cast-iron streetlamp and the platform railing reverses as the viewpoint changes.
Implementation: Set the camera position and look-at point with spherical coordinates or splines. Smooth the camera's up vector.
Timing: Maintain the orbit radius and elevation angle. Circle the tower through 200° in about 3 seconds, easing in and out over 6 frames each. Slow slightly as the side building separates visually from the tower.
Review: The horizon avoids unintended roll, and viewers can reacquire the subject after an occlusion. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-088"></a>

## 088 Multiplane Parallax

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Opening / Narrative shot / Atmospheric background
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/088.mp4) · [HTML](atlas.en.html#entry-088)

- **In this clip**　Shoreline, pines and reeds cross the lake at different speeds. Reflections and birds reinforce the depth.
- **Source**　[camera.js](studio/camera.js) · `python3 studio/make.py 088 --output out`
- **Reference scene**　In a lateral move across the lake, the distant peaks drift slowly while layers of conifers slide past at different speeds. Reed tips close to the lens cross the horizon last.
- **Uses or shot design**　Move flat layers at depth-dependent speeds, slower in the distance and faster nearby, to give a still image depth.
- **Visual intent**　Use the shoreline pines as a midground reference. Nearby reeds sweep past, distant mountains drift slowly, and occasional glimpses of water through the reeds establish the layering.
- **Implementation**　Separate the foreground, middle ground and background, then fill the holes left by occlusion. Reproject or translate each layer according to depth.
- **Timing and parameters**　For a 2-second lateral move, try shifting the reeds, pines and distant mountains by 40%, 16% and 4% of the frame width respectively. Start and stop the three layers together, moving in the same direction.
- **Troubleshooting**　If the result looks like three flat sheets sliding past, vary the heights and spacing of the reed clumps and leave openings in the middle ground for the lake. The shoreline should remain recognizable even in the densest frame.
- **Playback check**　When foreground layers move aside they reveal filled areas, and the edges show no double image.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Multiplane Parallax. Reference scene: In a lateral move across the lake, the distant peaks drift slowly while layers of conifers slide past at different speeds. Reed tips close to the lens cross the horizon last.
Implementation: Separate the foreground, middle ground and background, then fill the holes left by occlusion. Reproject or translate each layer according to depth.
Timing: For a 2-second lateral move, try shifting the reeds, pines and distant mountains by 40%, 16% and 4% of the frame width respectively. Start and stop the three layers together, moving in the same direction.
Review: When foreground layers move aside they reveal filled areas, and the edges show no double image. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-089"></a>

## 089 Rack Focus

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Lighting and optics
- **Perceptual effect**　Focused / Spatial depth
- **Use cases**　Product showcase / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/089.mp4) · [HTML](atlas.en.html#entry-089)

- **In this clip**　Near and distant layers exchange sharpness between the brass letter slot and the post office across the street.
- **Source**　[camera.js](studio/camera.js) · `python3 studio/make.py 089 --output out`
- **Reference scene**　The mail slot in a nearby red postbox is sharp first. Focus travels across the street until the English sign on the distant post-office porch becomes clear.
- **Uses or shot design**　The subjects stay in place while the focus plane shifts from foreground to background.
- **Visual intent**　The viewer first sees the slot in the nearby postbox clearly, then reads the sign on the distant post office. The shift in focus directs the eye across the street.
- **Implementation**　Interpolate the focal-plane distance and use depth to calculate the circle of confusion. Control the aperture and the hold at each focus point.
- **Timing and parameters**　Hold the mail slot in sharp focus for 0.7 seconds. Shift focus in depth to the post office sign over about 0.6 seconds, then hold it steady for at least 0.8 seconds.
- **Troubleshooting**　If the address sign seems to have been brightened separately, lock its brightness and size and reduce the background's final blur radius. Inspect the sign lettering and the soft edge of the foreground postbox at full resolution on the last frame.
- **Playback check**　Important information is readable during its in-focus interval, and occlusion edges remain free of halos.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Rack Focus. Reference scene: The mail slot in a nearby red postbox is sharp first. Focus travels across the street until the English sign on the distant post-office porch becomes clear.
Implementation: Interpolate the focal-plane distance and use depth to calculate the circle of confusion. Control the aperture and the hold at each focus point.
Timing: Hold the mail slot in sharp focus for 0.7 seconds. Shift focus in depth to the post office sign over about 0.6 seconds, then hold it steady for at least 0.8 seconds.
Review: Important information is readable during its in-focus interval, and occlusion edges remain free of halos. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-090"></a>

## 090 Handheld Motion and Impact Shake

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Shaky / High impact / Sudden
- **Use cases**　Narrative shot / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/090.mp4) · [HTML](atlas.en.html#entry-090)

- **In this clip**　The press and soundtrack keep their timing. A damped camera kick, swinging line and falling chips respond to the strike.
- **Source**　[camera.js](studio/camera.js) · `python3 studio/make.py 090 --output out`
- **Reference scene**　Slanting light reveals a copper blank beneath the die. The platen lifts slowly and slams down. The camera, the hanging plumb line and the copper shavings on the bench each recoil in their own way.
- **Uses or shot design**　Low-frequency drift suggests breathing, while a short camera shake conveys impact.
- **Visual intent**　Give the viewer time to see the gap between the platen and the base. One hard contact interrupts the handheld drift, followed by successively smaller vibrations.
- **Implementation**　Drive small rotations with deterministic, band-limited noise. Apply a decaying envelope to impacts.
- **Timing and parameters**　For the baseline, try about 1–2 pixels of drift below 1 Hz. On the exact frame the press plate bottoms out, add a 6-pixel impulse, then halve the swing amplitude every 2–3 frames. These trial values assume a frame width of 640 pixels.
- **Troubleshooting**　If the whole shot feels like a ride in a jolting vehicle, mute the sound and step through to the exact frame where the platen bottoms out. Put the largest camera displacement on that frame and remove high-frequency shake after it settles. The edge of the base should be clear when the motion stops.
- **Playback check**　The movement avoids random single-frame jolts and exposes no empty borders.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Handheld Motion and Impact Shake. Reference scene: Slanting light reveals a copper blank beneath the die. The platen lifts slowly and slams down. The camera, the hanging plumb line and the copper shavings on the bench each recoil in their own way.
Implementation: Drive small rotations with deterministic, band-limited noise. Apply a decaying envelope to impacts.
Timing: For the baseline, try about 1–2 pixels of drift below 1 Hz. On the exact frame the press plate bottoms out, add a 6-pixel impulse, then halve the swing amplitude every 2–3 frames. These trial values assume a frame width of 640 pixels.
Review: The movement avoids random single-frame jolts and exposes no empty borders. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-091"></a>

## 091 Pan, Tracking Shot, and Crane Move

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Narrative shot / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/091.mp4) · [HTML](atlas.en.html#entry-091)

- **In this clip**　The dragon is built from ellipsoids, scales and cone-shaped fins strung along one path, with a wave travelling from head to tail. Boxes and tubes form the wall, houses, pagoda and bridge, and a mirrored render of the scene supplies the water reflections. It is a single 7-second take with camera and look-at point computed from time.
- **Source**　[films/091/film.js](studio/films/091/film.js) · `node guide/kit/kit.mjs render studio/films/091 --force`
- **Reference scene**　On Lantern Festival night, a dragon dance troupe chases a glowing pearl along a street under an old city wall. The pearl is flung up, the dragon rears after it, and the camera cranes over the wall to a river full of floating lanterns, a stone arch bridge, a tall pagoda and fireworks.
- **Uses or shot design**　Track alongside the subject, or rise above a foreground obstruction to reveal the scene.
- **Visual intent**　A glowing red dragon sweeps across the frame while lanterns and heads in the foreground rush past. When the pearl flies up, the eye follows it, the top of the wall sinks, and a whole city in celebration appears behind it.
- **Implementation**　Pan: lock the camera position and move only the look-at point with the subject. Track: translate camera and look-at at the subject's speed, keeping the subject a third of the way in from the right with its goal in the space ahead. Crane: ease camera height, look-at and field of view together so that a wall blocking the view drops from the top of the frame to the bottom. Near, middle and far layers must move at visibly different speeds.
- **Timing and parameters**　Pan in place from 0 to 1 second, then blend into side-by-side tracking from 1 to 2.3 seconds while the dragon advances 4.5 meters per second. Throw the pearl at 2.85 seconds, a quarter second before the dragon rears. From 3.1 to 5.55 seconds, crane from 2.3 to 10.6 meters and widen the vertical field of view from 35° to 45°. Fireworks open in turn from 4.35 seconds, and the camera is completely still after 5.55.
- **Troubleshooting**　If the subject looks pinned to the center, move it to the right third and give it a target ahead. If the chaser covers the thrown object, define the object's position on screen and convert that back to world space so it always leads by a head. If the crane reveals nothing, compare camera height with the top of the wall: the camera must finish well above it. If surface noise crawls on moving parts, stop seeding it from their world positions.
- **Playback check**　At 2.4 seconds, compare how fast the foreground lanterns and the wall move. At 3.3 seconds, the pearl should be clear of its pole and above the dragon's jaws. At 4.5 seconds, the wall top drops to show the river and bridge. After 5.6 seconds, the camera must not drift.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Pan, Tracking Shot, and Crane Move. Reference scene: On Lantern Festival night, a dragon dance troupe chases a glowing pearl along a street under an old city wall. The pearl is flung up, the dragon rears after it, and the camera cranes over the wall to a river full of floating lanterns, a stone arch bridge, a tall pagoda and fireworks.
Implementation: Pan: lock the camera position and move only the look-at point with the subject. Track: translate camera and look-at at the subject's speed, keeping the subject a third of the way in from the right with its goal in the space ahead. Crane: ease camera height, look-at and field of view together so that a wall blocking the view drops from the top of the frame to the bottom. Near, middle and far layers must move at visibly different speeds.
Timing: Pan in place from 0 to 1 second, then blend into side-by-side tracking from 1 to 2.3 seconds while the dragon advances 4.5 meters per second. Throw the pearl at 2.85 seconds, a quarter second before the dragon rears. From 3.1 to 5.55 seconds, crane from 2.3 to 10.6 meters and widen the vertical field of view from 35° to 45°. Fireworks open in turn from 4.35 seconds, and the camera is completely still after 5.55.
Review: At 2.4 seconds, compare how fast the foreground lanterns and the wall move. At 3.3 seconds, the pearl should be clear of its pole and above the dragon's jaws. At 4.5 seconds, the wall top drops to show the river and bridge. After 5.6 seconds, the camera must not drift. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-092"></a>

## 092 Turntable Presentation

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/092.mp4) · [HTML](atlas.en.html#entry-092)

- **In this clip**　The front holds 0.35 s, eases round to show two faces, speeds past the side and settles on the open back for 1.5 s; the bedside lamp lights, a peg doll sits up and waves, lies down, and the house turns home.
- **Source**　[films/092/film.js](studio/films/092/film.js) · `node guide/kit/kit.mjs render studio/films/092 --force`
- **Reference scene**　A morning kids' room: a dollhouse on a wooden turntable rotates from its front to its open back.
- **Uses or shot design**　Rotate an object about a fixed axis to reveal its surfaces in sequence.
- **Visual intent**　Use a fixed-axis turntable to present every side of an object in order, and let one small thing happen on the side that holds the most information.
- **Implementation**　The house rotates about the vertical axis only: yaw keyframes start at 0.35 s, reach π at 2.95 s, hold until 4.45 s and return to nearly 2π at 6 s; the turntable ticks use the same angle while camera and lights stay fixed.
- **Timing and parameters**　6 s total: 0–0.35 front hold, 0.35–1.45 slow turn, 1.45–2.95 accelerate to the back, 2.95–4.45 hold, 4.45–6 return.
- **Troubleshooting**　Keep the axis through the centre of the base so it never drifts; hold the back long enough and start the interior action only after it has settled.
- **Playback check**　Step through frames: the turntable centre stays put, the narrow side passes quickly, and the back view stays still for at least 0.5 s.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Turntable Presentation. Reference scene: A morning kids' room: a dollhouse on a wooden turntable rotates from its front to its open back.
Implementation: The house rotates about the vertical axis only: yaw keyframes start at 0.35 s, reach π at 2.95 s, hold until 4.45 s and return to nearly 2π at 6 s; the turntable ticks use the same angle while camera and lights stay fixed.
Timing: 6 s total: 0–0.35 front hold, 0.35–1.45 slow turn, 1.45–2.95 accelerate to the back, 2.95–4.45 hold, 4.45–6 return.
Review: Step through frames: the turntable centre stays put, the narrow side passes quickly, and the back view stays still for at least 0.5 s. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-093"></a>

## 093 Exploded View

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Product showcase / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/093.mp4) · [HTML](atlas.en.html#entry-093)

- **In this clip**　The burger compresses, springs apart into seven layers from the top bun down and holds; the layers then slam back from the bottom up, the lid knocks a few sesame seeds loose, and a checked toothpick flag stabs in.
- **Source**　[films/093/film.js](studio/films/093/film.js) · `node guide/kit/kit.mjs render studio/films/093 --force`
- **Reference scene**　A burger sits on a round wooden board in a cobalt-blue studio.
- **Uses or shot design**　Separate parts along their assembly directions, then return them in the original sequence.
- **Visual intent**　Move parts only along the assembly axis so each layer and its stacking order read clearly when apart, and return them along the same path.
- **Implementation**　Each layer changes only height, squash and a small spin about the axis: separation uses an overshooting ease-out staggered by 0.11 s; the return is a 0.34 s ease-in, lower layers first, followed by a damped squash.
- **Timing and parameters**　5.5 s total: 0.3–0.6 anticipation, 0.62–1.8 separate, hold to 2.85, 2.85–3.75 reassemble, 4.2–4.5 flag drops in.
- **Troubleshooting**　Upper layers must land later than lower ones to avoid intersections; keep visible gaps while apart and pull the camera back to fit the whole axis.
- **Playback check**　In the held frame all seven layers are visible without overlapping; during the return no upper layer passes through a lower one.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Exploded View. Reference scene: A burger sits on a round wooden board in a cobalt-blue studio.
Implementation: Each layer changes only height, squash and a small spin about the axis: separation uses an overshooting ease-out staggered by 0.11 s; the return is a 0.34 s ease-in, lower layers first, followed by a damped squash.
Timing: 5.5 s total: 0.3–0.6 anticipation, 0.62–1.8 separate, hold to 2.85, 2.85–3.75 reassemble, 4.2–4.5 flag drops in.
Review: In the held frame all seven layers are visible without overlapping; during the return no upper layer passes through a lower one. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-094"></a>

## 094 Cutaway and Cross Section

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Product showcase / Tutorial / Map tour
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/094.mp4) · [HTML](atlas.en.html#entry-094)

- **In this clip**　A rectangular cutting plane travels from the front of the shell to its middle, removing that half to reveal chambers, septa and a hermit crab curled inside; it stops at the full section, and the crab raises its eyes, walks out and waves its claws.
- **Source**　[films/094/film.js](studio/films/094/film.js) · `node guide/kit/kit.mjs render studio/films/094 --force`
- **Reference scene**　A nautilus shell stands upright on a noon beach with shallow sea and blue sky behind it.
- **Uses or shot design**　Pass a clipping plane through a solid to reveal its interior outlines or structure.
- **Visual intent**　Explain the inside of a solid with a clipping plane: cap the cut in its own colour and stop at the first complete section.
- **Implementation**　The shell is a distance field of a hollow logarithmic-spiral tube with curved septa; clipping takes the maximum with z − zc, cut points are shaded ivory with dark edge lines, and zc eases from 0.66 to 0.
- **Timing and parameters**　6 s total: 0.75–2.75 cut, decelerating to the midplane; crab wakes at 3.15, walks out 3.85–5.15, then waves.
- **Troubleshooting**　Keep the cut direction constant, make the cap distinct from the outer surface, and never let hidden contents poke through the wall before the cut.
- **Playback check**　The held section is fully capped with continuous septa, and no surfaces flicker or break while the plane moves.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Cutaway and Cross Section. Reference scene: A nautilus shell stands upright on a noon beach with shallow sea and blue sky behind it.
Implementation: The shell is a distance field of a hollow logarithmic-spiral tube with curved septa; clipping takes the maximum with z − zc, cut points are shaded ivory with dark edge lines, and zc eases from 0.66 to 0.
Timing: 6 s total: 0.75–2.75 cut, decelerating to the midplane; crab wakes at 3.15, walks out 3.85–5.15, then waves.
Review: The held section is fully capped with continuous septa, and no surfaces flicker or break while the plane moves. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-095"></a>

## 095 Wireframe-to-Solid Reveal

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Showy / Layered reveal
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/095.mp4) · [HTML](atlas.en.html#entry-095)

- **In this clip**　It starts as a complete dark-blue wireframe, basket and sandbags included; a ring of light scans from the ground to the crown, turning what it passes into striped fabric and wicker; then the burner fires, the sandbags drop and the balloon lifts off with the camera tilting after it.
- **Source**　[films/095/film.js](studio/films/095/film.js) · `node guide/kit/kit.mjs render studio/films/095 --force`
- **Reference scene**　A hot-air balloon rests on a sunny meadow with hills, trees and white clouds behind.
- **Uses or shot design**　Structural lines progressively resolve into a complete, shadeable model.
- **Visual intent**　Carry one set of geometry from wireframe to solid with a clear sweeping boundary, so structure maps visibly onto surface.
- **Implementation**　Solid and wireframe come from the same distance fields: solid below the scan height, wire above, never overlapping; a warm band about 4% of the height glows under the boundary, which rises from 0.6 to 2.2 s.
- **Timing and parameters**　5.75 s total: 0–0.6 wireframe, 0.6–2.2 scan, 2.35 ignition, 2.75 lift-off, then a steady climb.
- **Troubleshooting**　Never draw wire and solid in the same place, and measure the scan height in the object's own coordinates so no wireframe returns once it moves.
- **Playback check**　During the scan there is one level boundary with a single transition band, and no wireframe remains after lift-off.

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using Wireframe-to-Solid Reveal. Reference scene: A hot-air balloon rests on a sunny meadow with hills, trees and white clouds behind.
Implementation: Solid and wireframe come from the same distance fields: solid below the scan height, wire above, never overlapping; a warm band about 4% of the height glows under the boundary, which rises from 0.6 to 2.2 s.
Timing: 5.75 s total: 0–0.6 wireframe, 0.6–2.2 scan, 2.35 ignition, 2.75 lift-off, then a steady climb.
Review: During the scan there is one level boundary with a single transition band, and no wireframe remains after lift-off. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-096"></a>

## 096 Assembly from Instanced Elements

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/096.mp4) · [HTML](atlas.en.html#entry-096)

- **In this clip**　Snow blocks drop ring by ring from the back towards both sides, the entrance arch assembles separately, the cap thuds in and throws up chips; the sky dims and a lamp inside spills warm light through the door and joints.
- **Source**　[films/096/film.js](studio/films/096/film.js) · `node guide/kit/kit.mjs render studio/films/096 --force`
- **Reference scene**　An igloo goes up on an overcast snowfield beside spare blocks and a small wooden sled, with pines and snowy hills behind.
- **Uses or shot design**　Assemble a building, set of blocks, or equipment modules in order.
- **Visual intent**　Build a structure from repeated instances in an order that respects load: a course starts only after the one below has settled.
- **Implementation**　The dome is split into 6 rings by elevation and each ring into azimuth blocks; every block eases in from 0.5 units above over 5 frames, neighbours are 1 frame apart, and each ring starts after the previous one lands.
- **Timing and parameters**　5.25 s total: 0.25–3.05 six rings, arch from 1.45, cap 3.3–3.5, lamp at 3.85.
- **Troubleshooting**　Never show an upper course before its support, keep drop height and duration identical for every block, and leave joints wide enough to carry the warm light.
- **Playback check**　No frame has an unsupported upper block, and falling blocks never cut through settled ones.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Assembly from Instanced Elements. Reference scene: An igloo goes up on an overcast snowfield beside spare blocks and a small wooden sled, with pines and snowy hills behind.
Implementation: The dome is split into 6 rings by elevation and each ring into azimuth blocks; every block eases in from 0.5 units above over 5 frames, neighbours are 1 frame apart, and each ring starts after the previous one lands.
Timing: 5.25 s total: 0.25–3.05 six rings, arch from 1.45, cap 3.3–3.5, lamp at 3.85.
Review: No frame has an unsupported upper block, and falling blocks never cut through settled ones. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-097"></a>

## 097 Point Cloud to Surface

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Showy / Layered reveal / Spatial depth
- **Use cases**　Data explanation / Tutorial / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/097.mp4) · [HTML](atlas.en.html#entry-097)

- **In this clip**　A sonar pulse spreads from the vehicle and dots trace a wreck, rocks and floor; after a beat, solid surfaces fill in row by row from near to far while the dots linger and fade, then the searchlight flickers on and a chest lid swings open with a gold glow.
- **Source**　[films/097/film.js](studio/films/097/film.js) · `node guide/kit/kit.mjs render studio/films/097 --force`
- **Reference scene**　On the deep seabed a small yellow remotely operated vehicle pings something that has been lying there for a long time.
- **Uses or shot design**　Scan points gradually reveal solid terrain or the surface of an object.
- **Visual intent**　Show only points first so the eye guesses the form, then lay surfaces onto exactly those positions to make the correspondence clear.
- **Implementation**　Dots are small discs where the object distance field meets a 3D lattice, sharing coordinates with the solid; the solid region advances one depth row every 2 frames, and dots behind it stay 4 frames before fading.
- **Timing and parameters**　5.5 s total: 0.12–1.15 ping, hold to 1.45, 1.45–2.6 surfacing, 2.75–3.25 light on, chest opens from 3.55.
- **Troubleshooting**　Points must lie on the final surface and never shift when faces arrive; give the fill a clear direction and grade dot brightness by depth.
- **Playback check**　In a half-filled frame dots and faces align, and the point-only frame already reads as a ship.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Point Cloud to Surface. Reference scene: On the deep seabed a small yellow remotely operated vehicle pings something that has been lying there for a long time.
Implementation: Dots are small discs where the object distance field meets a 3D lattice, sharing coordinates with the solid; the solid region advances one depth row every 2 frames, and dots behind it stay 4 frames before fading.
Timing: 5.5 s total: 0.12–1.15 ping, hold to 1.45, 1.45–2.6 surfacing, 2.75–3.25 light on, chest opens from 3.55.
Review: In a half-filled frame dots and faces align, and the point-only frame already reads as a ship. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-098"></a>

## 098 Skeletal Joint Animation

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Lifelike / Rhythmic
- **Use cases**　Tutorial / Character performance
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/098.mp4) · [HTML](atlas.en.html#entry-098)

- **In this clip**　The first toss turns the pancake once back into the pan; the second sends it higher through two turns onto the stack, which squashes, and the chef grins and gives a thumbs-up.
- **Source**　[films/098/film.js](studio/films/098/film.js) · `node guide/kit/kit.mjs render studio/films/098 --force`
- **Reference scene**　A chef holds a copper pan behind the counter of a white-tiled morning kitchen, a window to the right and a stack of pancakes nearby.
- **Uses or shot design**　Movement passes down the hierarchy from upper arm to forearm to hand.
- **Visual intent**　Pass force down the joint chain one segment at a time so the move looks driven by a person rather than a rigid swinging arm.
- **Implementation**　Shoulder, elbow and wrist angles are keyed separately, the elbow 2 frames after the shoulder and the wrist 1 frame later; each toss dips first, accelerates over 4 frames to the beat and rebounds over 2, with the elbow kept bending one way.
- **Timing and parameters**　5.5 s total: first toss 0.92, catch 1.75, second toss 2.55, landing 3.7, thumbs-up 4.05–4.5.
- **Troubleshooting**　No joint may bend backwards and limb lengths stay constant; pan and pancake follow the hand, and the pancake flies a parabola once released.
- **Playback check**　Frame by frame the shoulder starts first and the wrist last, and the pancake sits in the pan without clipping before release.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Skeletal Joint Animation. Reference scene: A chef holds a copper pan behind the counter of a white-tiled morning kitchen, a window to the right and a stack of pancakes nearby.
Implementation: Shoulder, elbow and wrist angles are keyed separately, the elbow 2 frames after the shoulder and the wrist 1 frame later; each toss dips first, accelerates over 4 frames to the beat and rebounds over 2, with the elbow kept bending one way.
Timing: 5.5 s total: first toss 0.92, catch 1.75, second toss 2.55, landing 3.7, thumbs-up 4.05–4.5.
Review: Frame by frame the shoulder starts first and the wrist last, and the pancake sits in the pan without clipping before release. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-099"></a>

## 099 Walk and Run Cycles with Foot Plants

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Rhythmic / Lifelike
- **Use cases**　Character performance / Action highlight
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/099.mp4) · [HTML](atlas.en.html#entry-099)

- **In this clip**　It steps out leaving a blue print with every footfall, speeds into a flapping run, pulls up, looks back at the trail and quacks.
- **Source**　[films/099/film.js](studio/films/099/film.js) · `node guide/kit/kit.mjs render studio/films/099 --force`
- **Reference scene**　In an afternoon art studio a small yellow duckling stands in a tray of blue paint at the start of a long strip of paper.
- **Uses or shot design**　The body advances while the support foot stays briefly fixed on the ground.
- **Visual intent**　Match the gait cycle to forward speed: a foot that lands stays put while the body travels over it.
- **Implementation**　Each footfall position is computed from the speed at that moment; stance holds the coordinate fixed and swing follows an arc; walking cycles in 24 frames with 14 on the ground, running in 13 frames with 5 and a flight phase; prints are drawn at the landing points.
- **Timing and parameters**　6 s total: first step 0.55, walk until 2.75, run 3.2–3.95, stop 4.55, head turns from 4.65, quack at 5.4.
- **Troubleshooting**　Planted feet must never slide, stride length has to follow speed through acceleration and braking, and the feet come together at the stop.
- **Playback check**　Step through frames: the grounded foot and its print stay still, and the run has frames with both feet off the ground.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Walk and Run Cycles with Foot Plants. Reference scene: In an afternoon art studio a small yellow duckling stands in a tray of blue paint at the start of a long strip of paper.
Implementation: Each footfall position is computed from the speed at that moment; stance holds the coordinate fixed and swing follows an arc; walking cycles in 24 frames with 14 on the ground, running in 13 frames with 5 and a flight phase; prints are drawn at the landing points.
Timing: 6 s total: first step 0.55, walk until 2.75, run 3.2–3.95, stop 4.55, head turns from 4.65, quack at 5.4.
Review: Step through frames: the grounded foot and its print stay still, and the run has frames with both feet off the ground. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-100"></a>

## 100 Inverse Kinematics Reach and Grasp

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Product showcase / Tutorial / Character performance
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/100.mp4) · [HTML](atlas.en.html#entry-100)

- **In this clip**　A two-link arm solves for the elbow. Ownership of the disc passes from rail to gripper and then to the stand.
- **Source**　[acting.js](studio/acting.js) · `python3 studio/make.py 100 --output out`
- **Reference scene**　A two-link robot arm waits at a sorting table, tracks a copper-colored disk along a rail, grips it, then carries it past the base and places it on a support at the far end.
- **Uses or shot design**　Hold a hand or foot on its target while the joints upstream bend to accommodate it.
- **Visual intent**　Follow the orange disk along the rail, then watch the gripper close and lift it clear. Its release onto the platform makes it clear what supports the disk at each stage.
- **Implementation**　Provide an end-effector target, joint limits and pole directions for elbows and knees. Solve the pose with inverse kinematics (IK).
- **Timing and parameters**　Align the end effector with the center of the disk, hold for 2 frames, then close the gripper. On the frame it finishes closing, attach the disk to the gripper. After contact with the platform surface, wait 3 frames before releasing it.
- **Troubleshooting**　If the elbow jitters or flips, or the disk jumps between positions, keep the target within the two-link arm's reach and fix the elbow's bend direction. Preserve the disk's world position when changing its parent. In slow motion it should neither pass through the gripper nor hang unsupported.
- **Playback check**　The elbow should retain its bend direction at the edge of the reachable area, and the hand's contact with the prop should look convincing.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Inverse Kinematics Reach and Grasp. Reference scene: A two-link robot arm waits at a sorting table, tracks a copper-colored disk along a rail, grips it, then carries it past the base and places it on a support at the far end.
Implementation: Provide an end-effector target, joint limits and pole directions for elbows and knees. Solve the pose with inverse kinematics (IK).
Timing: Align the end effector with the center of the disk, hold for 2 frames, then close the gripper. On the frame it finishes closing, attach the disk to the gripper. After contact with the platform surface, wait 3 frames before releasing it.
Review: The elbow should retain its bend direction at the edge of the reachable area, and the hand's contact with the prop should look convincing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-101"></a>

## 101 Lip Sync

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Lifelike / Rhythmic
- **Use cases**　Talking heads and interviews / Character performance
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 144 frames · audio · [MP4](media/101.mp4) · [HTML](atlas.en.html#entry-101)

- **In this clip**　A distance field in a fragment shader builds the character. Each lip is a volume swept along an eight-point centerline, and a timed track blends twelve values such as width, opening, protrusion, lip thickness, teeth and cheek puff. Seeds, foreground grass and a labelled waveform are drawn on a 2D canvas.
- **Source**　[films/101/film.js](studio/films/101/film.js) · `node guide/kit/kit.mjs mix studio/films/101 && node guide/kit/kit.mjs render studio/films/101 --force`
- **Reference scene**　In close-up on a grassy slope, an orange clay creature holds a dandelion and says “ba”, “yi”, “wu”. The lip burst shakes a few seeds loose, the spread lips bare both rows of teeth, the rounded lips blow the head apart, and one seed drifts back to land on its nose.
- **Uses or shot design**　Mouth shapes change with phonemes or visemes, as in digital presenters and dubbed animation.
- **Visual intent**　Viewers see a big face making clearly different mouth shapes and can tell the three syllables apart with the sound off. The dandelion reacts to each shape, which ties mouth to voice.
- **Implementation**　Keep a viseme table in which every shape is a list of the same numbers. The track only says which shape to reach and when; ease between neighbors and let loudness nudge the opening during vowels. Generate the mouth geometry from those numbers.
- **Timing and parameters**　Six seconds at 24 fps. The lips close and the cheeks puff at 1.00 s and burst open on the release at 1.25 s. “Yi” is in place at 2.36 s and held to 2.86; “wu” at 3.47 s and held to 4.12. The seed lands at 5.20 s while the camera pushes in from 4.6 to 5.45 s.
- **Troubleshooting**　Closed lips must still stand proud of the face with a seam between them, or they look like a sticker. If every syllable reads as the same open mouth, tune width, opening and protrusion separately; muted, “yi” should be widest and “wu” narrowest.
- **Playback check**　At 1.05 s the lips are sealed and the cheeks bulge. The mouths at 1.42, 2.60 and 3.95 s should be unmistakably different. Each cluster on the waveform coincides with a mouth opening, and the mouth relaxes in the gaps.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Lip Sync. Reference scene: In close-up on a grassy slope, an orange clay creature holds a dandelion and says “ba”, “yi”, “wu”. The lip burst shakes a few seeds loose, the spread lips bare both rows of teeth, the rounded lips blow the head apart, and one seed drifts back to land on its nose.
Implementation: Keep a viseme table in which every shape is a list of the same numbers. The track only says which shape to reach and when; ease between neighbors and let loudness nudge the opening during vowels. Generate the mouth geometry from those numbers.
Timing: Six seconds at 24 fps. The lips close and the cheeks puff at 1.00 s and burst open on the release at 1.25 s. “Yi” is in place at 2.36 s and held to 2.86; “wu” at 3.47 s and held to 4.12. The seed lands at 5.20 s while the camera pushes in from 4.6 to 5.45 s.
Review: At 1.05 s the lips are sealed and the cheeks bulge. The mouths at 1.42, 2.60 and 3.95 s should be unmistakably different. Each cluster on the waveform coincides with a mouth opening, and the mouth relaxes in the gaps. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-102"></a>

## 102 Facial Blending and Eye Gaze

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Lifelike / Playful
- **Use cases**　Character performance / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/102.mp4) · [HTML](atlas.en.html#entry-102)

- **In this clip**　The mailbox, eyes, slot, paper plane and yard are distance fields rendered together in a fragment shader, so hard shadows move with the plane. Gaze, eyelids, brows, mouth curve and mouth opening each follow their own timed curve.
- **Source**　[films/102/film.js](studio/films/102/film.js) · `node guide/kit/kit.mjs render studio/films/102 --force`
- **Reference scene**　Against a whitewashed wall at noon, a dozing green cast-iron mailbox is woken by a passing paper plane. Its eyes chase the plane first, the iron brows lift, and the mail slot curves into a smile. The plane pauses at upper right, dives into its mouth, and a little red flag pops up.
- **Uses or shot design**　The eyes find the target first. The brows, eyelids, and corners of the mouth follow.
- **Visual intent**　Viewers see the eyes move, then the brows, then the corners of the mouth, and read it as noticing and then taking an interest. Both eyes stay locked on one thing and the face remains the same character throughout.
- **Implementation**　Drive gaze, lids, brows and mouth separately. Aim each eye from its own center at the plane and cap the rotation, start the brows a few frames later on a spring, ease the mouth curve on its own, and let the body lean after them.
- **Timing and parameters**　Six seconds at 24 fps. The eyes turn over 3 frames from frame 20, the brows rise at frame 23, and the mouth corners lift from frame 26 to 34. The plane hangs at upper right from about 2.6 to 3.3 s, enters the slot at 4.4 s, and the flag flips at 4.6 s.
- **Troubleshooting**　If the gaze seems to pass through the target, aim each eye from its own center instead of sharing one direction, and cap the angle so the irises stay inside the sockets. If everything moves at once and looks like a swapped picture, stagger the start frames.
- **Playback check**　Step through frames 20, 23 and 26 to see the order of the starts. Pause at 3.0 s to compare both eyes, the brows, the smile and the plane. As the plane dives close, the two eyes should turn inward.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Facial Blending and Eye Gaze. Reference scene: Against a whitewashed wall at noon, a dozing green cast-iron mailbox is woken by a passing paper plane. Its eyes chase the plane first, the iron brows lift, and the mail slot curves into a smile. The plane pauses at upper right, dives into its mouth, and a little red flag pops up.
Implementation: Drive gaze, lids, brows and mouth separately. Aim each eye from its own center at the plane and cap the rotation, start the brows a few frames later on a spring, ease the mouth curve on its own, and let the body lean after them.
Timing: Six seconds at 24 fps. The eyes turn over 3 frames from frame 20, the brows rise at frame 23, and the mouth corners lift from frame 26 to 34. The plane hangs at upper right from about 2.6 to 3.3 s, enters the slot at 4.4 s, and the flag flips at 4.6 s.
Review: Step through frames 20, 23 and 26 to see the order of the starts. Pause at 3.0 s to compare both eyes, the brows, the smile and the plane. As the plane dives close, the two eyes should turn inward. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-103"></a>

## 103 Motion Capture and Retargeting

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　High contrast / Rhythmic
- **Use cases**　Tutorial / Character performance
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/103.mp4) · [HTML](atlas.en.html#entry-103)

- **In this clip**　One timed table holds only shoulder, elbow, knee and turn angles. Forward kinematics applies it to two skeletons with different bone lengths, and hip height comes from each figure's own legs so the feet stay planted. The figures are distance-field volumes; trails, readouts and ring lines are drawn on a 2D layer.
- **Source**　[films/103/film.js](studio/films/103/film.js) · `node guide/kit/kit.mjs render studio/films/103 --force`
- **Reference scene**　In a mustard-yellow studio, a wooden mannequin with white dots on its joints and a long-armed cobalt robot go through the same flex, punch, swing and cheer. At the top of the punch the robot rings the brass bell above it, while the mannequin falls well short of its own.
- **Uses or shot design**　Transfer a live performer's motion to a character with different proportions.
- **Visual intent**　Viewers first see two identical poses, then notice that the hands end up in very different places, and understand that retargeting transfers joint angles, not hand positions.
- **Implementation**　Store only local joint angles in the motion data. Give each character its own bone lengths, solve joints outward from the hips every frame, and derive hip height from leg length when crouching. Recompute the last second of hand positions to draw tapering trails.
- **Timing and parameters**　Six seconds at 24 fps. The rest pose holds for 10 frames, both flex at frame 42, the punch peaks at frame 54 and holds for 10 frames as the bell rings, the swing and turn run from frame 62 to 96, and both arms go up at frame 112 to ring it again.
- **Troubleshooting**　If the feet float or sink after changing proportions, do not copy the hip height; recompute it from the target's legs. If a shoulder twists behind the back, align the rest poses and joint axes before transferring angles.
- **Playback check**　Pause anywhere: the two readouts match and the elbows bend the same way. At 2.6 s compare the gap between each hand and its bell. Neither pair of feet moves during a crouch.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Motion Capture and Retargeting. Reference scene: In a mustard-yellow studio, a wooden mannequin with white dots on its joints and a long-armed cobalt robot go through the same flex, punch, swing and cheer. At the top of the punch the robot rings the brass bell above it, while the mannequin falls well short of its own.
Implementation: Store only local joint angles in the motion data. Give each character its own bone lengths, solve joints outward from the hips every frame, and derive hip height from leg length when crouching. Recompute the last second of hand positions to draw tapering trails.
Timing: Six seconds at 24 fps. The rest pose holds for 10 frames, both flex at frame 42, the punch peaks at frame 54 and holds for 10 frames as the bell rings, the swing and turn run from frame 62 to 96, and both arms go up at frame 112 to ring it again.
Review: Pause anywhere: the two readouts match and the elbows bend the same way. At 2.6 s compare the gap between each hand and its bell. Neither pair of feet moves during a crouch. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-104"></a>

## 104 Directional Emission and Sparks

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Showy / Fast / Sudden
- **Use cases**　Product showcase / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/104.mp4) · [HTML](atlas.en.html#entry-104)

- **In this clip**　Sparks leave along the wheel tangent. A few rebound off the bench and each cools after leaving the contact point.
- **Source**　[weather.js](studio/weather.js) · `python3 studio/make.py 104 --output out`
- **Reference scene**　A grinding wheel bites into a corner of an angled metal workpiece. The white-hot contact point sends golden-orange sparks along the tangent, and a few embers bounce off the worktop.
- **Uses or shot design**　Particles spread from a common origin within a cone and fade out. The entries below cover secondary bursts at branch tips and branching arcs that stay connected to a main channel.
- **Visual intent**　Emit the brightest sparks from the contact point between the grinding wheel and the metal. Start them in a bundle tangent to the rim, then let them curve downward and dim so the contact angle is clear.
- **Implementation**　Use a stable particle ID to set initial velocity, birth frame and lifetime. Derive position, brightness and size from age.
- **Timing and parameters**　Start emitting on the contact frame. Spread initial directions about ±12° around the tangent. Stagger lifetimes between 0.18 and 0.55 seconds and give sparks a short luminous trail after they leave the rim.
- **Troubleshooting**　If the sparks look like a uniform fountain, remove particles traveling away from the tangent and shorten the lives of weak sparks. On a mid-shot frame, the brightest traces should point back to the contact point when extended.
- **Playback check**　The emitter follows the subject, and particles fade naturally at the end of their lives.

Research references · [152 Multistage Fireworks](#entry-152) · [158 — Branching Lightning and Electric Arcs](#entry-158)

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Directional Emission and Sparks. Reference scene: A grinding wheel bites into a corner of an angled metal workpiece. The white-hot contact point sends golden-orange sparks along the tangent, and a few embers bounce off the worktop.
Implementation: Use a stable particle ID to set initial velocity, birth frame and lifetime. Derive position, brightness and size from age.
Timing: Start emitting on the contact frame. Spread initial directions about ±12° around the tangent. Stagger lifetimes between 0.18 and 0.55 seconds and give sparks a short luminous trail after they leave the rim.
Review: The emitter follows the subject, and particles fade naturally at the end of their lives. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-105"></a>

## 105 Particle Assembly and Dispersal

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Dreamlike / Showy
- **Use cases**　Opening / Transition / Ending
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/105.mp4) · [HTML](atlas.en.html#entry-105)

- **In this clip**　Separate feather, body and tail targets gather the stars in stages before wind releases the bird.
- **Source**　[weather.js](studio/weather.js) · `python3 studio/make.py 105 --output out`
- **Reference scene**　Specks of stardust drifting separately across the sky gather into a bird with wings spread. Its feathered silhouette holds briefly before the wind breaks it apart.
- **Uses or shot design**　Scattered points gather into text, a figure, or an outline derived from data, then disperse.
- **Visual intent**　Let the scattered lights form the wingtips, wing edges, and beak before filling the body. Hold the bird's complete silhouette long enough to recognize it before it disperses.
- **Implementation**　Sample target positions from a mask, keep each particle assigned to its target and interpolate with per-particle progress. For a reference image, use luminance gradients to estimate edge strength and saturation to weight sampling. Allocate more particles to outlines and strongly colored details.
- **Timing and parameters**　Gather the particles over 1.1 seconds. Wing-edge particles arrive 3–4 frames before those in the body. Hold the shape for about 0.7 seconds, then stagger their release into the same prevailing wind.
- **Troubleshooting**　If the center resembles a glowing ball of fluff, reduce particle density in the belly and open negative space beneath the wings. At quarter size, the beak and both wings should still be recognizable at a glance.
- **Playback check**　The silhouette is still legible on the densest frame. Rendering that frame again produces the same points.

Research references · [Douyin video · Particle sampling code around 22–24 s](https://www.douyin.com/video/7679731606945430201)

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Particle Assembly and Dispersal. Reference scene: Specks of stardust drifting separately across the sky gather into a bird with wings spread. Its feathered silhouette holds briefly before the wind breaks it apart.
Implementation: Sample target positions from a mask, keep each particle assigned to its target and interpolate with per-particle progress. For a reference image, use luminance gradients to estimate edge strength and saturation to weight sampling. Allocate more particles to outlines and strongly colored details.
Timing: Gather the particles over 1.1 seconds. Wing-edge particles arrive 3–4 frames before those in the body. Hold the shape for about 0.7 seconds, then stagger their release into the same prevailing wind.
Review: The silhouette is still legible on the densest frame. Rendering that frame again produces the same points. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-106"></a>

## 106 Trails and Motion Ribbons

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Smooth / Fast / Showy
- **Use cases**　Action highlight / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/106.mp4) · [HTML](atlas.en.html#entry-106)

- **In this clip**　Two ribbons sample past wing positions while the glider’s nose follows the flight tangent.
- **Source**　[weather.js](studio/weather.js) · `python3 studio/make.py 106 --output out`
- **Reference scene**　A glider dives close to a mountain wall, then pulls up. Two narrow ribbons, ocher-red and ivory, retain the curvature of its earlier turns in the air.
- **Uses or shot design**　A tapering ribbon trails a moving subject.
- **Visual intent**　Keep the two-tone ribbon attached to the glider's tail. The widest, newest section marks the current turn. Thin older sections record the route the glider just followed.
- **Implementation**　Sample earlier positions on a known trajectory. Build a ribbon along the tangent and taper its width with age.
- **Timing and parameters**　Store the tail position each frame. Start with 0.5 seconds of history. At a reference width of 640 px, taper each side of the ribbon from about 5 px at the aircraft to zero. Add samples at turns.
- **Troubleshooting**　If the ribbon knots up on a sharp turn, recalculate its lateral width from the tangents of neighboring path samples and limit expansion at corners. At the point of tightest curvature, both colors should remain continuous without flipping.
- **Playback check**　The ribbon keeps its orientation through tight turns. Clear its history at breaks in the trajectory and at cuts.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Trails and Motion Ribbons. Reference scene: A glider dives close to a mountain wall, then pulls up. Two narrow ribbons, ocher-red and ivory, retain the curvature of its earlier turns in the air.
Implementation: Sample earlier positions on a known trajectory. Build a ribbon along the tangent and taper its width with age.
Timing: Store the tail position each frame. Start with 0.5 seconds of history. At a reference width of 640 px, taper each side of the ribbon from about 5 px at the aircraft to zero. Add samples at turns.
Review: The ribbon keeps its orientation through tight turns. Clear its history at breaks in the trajectory and at cuts. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-107"></a>

## 107 Flocking and Schooling

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Lifelike / Smooth
- **Use cases**　Tutorial / Narrative shot / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/107.mp4) · [HTML](atlas.en.html#entry-107)

- **In this clip**　Neighbor separation and limited turn rates spread the leading fish’s change of direction through the school.
- **Source**　[weather.js](studio/weather.js) · `python3 studio/make.py 107 --output out`
- **Reference scene**　Silver jacks rise at the edge of a shipwreck's shadow and then turn. The front fish change direction first, followed by successive rows that keep their spacing.
- **Uses or shot design**　Individuals maintain separation and align their movement with neighbors while staying with the group.
- **Visual intent**　Have the leading fish round the bend first, followed in sequence by fish turning toward their neighbors' headings. Let the school tighten and loosen while visible strips of water separate the individuals.
- **Implementation**　Fix the initial state and time step. Compute separation, alignment and cohesion in advance, and cache each agent’s pose.
- **Timing and parameters**　Let the school rise for about 1 second, then turn its guiding direction by 50°. Start separation at 1–1.5 fish lengths and limit turning to about 90° per second.
- **Troubleshooting**　If the fish wheel about like identical stickers, reduce the global alignment weight, use local neighborhoods, and vary their speeds. Halfway through the turn some should still be rising while others have already changed direction.
- **Playback check**　The group keeps enough separation to avoid a single overlapping mass, and both boundary motion and the leader's path remain continuous.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Flocking and Schooling. Reference scene: Silver jacks rise at the edge of a shipwreck's shadow and then turn. The front fish change direction first, followed by successive rows that keep their spacing.
Implementation: Fix the initial state and time step. Compute separation, alignment and cohesion in advance, and cache each agent’s pose.
Timing: Let the school rise for about 1 second, then turn its guiding direction by 50°. Start separation at 1–1.5 fish lengths and limit turning to about 90° per second.
Review: The group keeps enough separation to avoid a single overlapping mass, and both boundary motion and the leader's path remain continuous. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-108"></a>

## 108 Rain, Snow, and Drifting Dust

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Calm / Spatial depth
- **Use cases**　Narrative shot / Atmospheric background / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/108.mp4) · [HTML](atlas.en.html#entry-108)

- **In this clip**　Near and far snow cross the original street at different speeds. A pool of light and wet reflections separate the layers.
- **Source**　[weather.js](studio/weather.js) · `python3 studio/make.py 108 --output out`
- **Reference scene**　A wet street corner grows quiet under falling night snow. Large flakes fall quickly in front of the station lamp. Finer distant flakes descend slowly through light from a shop window.
- **Uses or shot design**　Particles fall or drift at different depths, larger near the camera and smaller farther away. The snow-accumulation entry covers deposition on a surface and shedding when the surface moves.
- **Visual intent**　Let snowflakes brighten briefly as they pass the warm lamp. Separate large nearby flakes from the small flakes near the distant station sign, keeping the night station recognizable.
- **Implementation**　Seed each depth layer independently and give it its own fall speed, crosswind and blur. Wrap particles when they leave the frame.
- **Timing and parameters**　At a reference width of 640 px, try projected diameters of about 1, 3 and 6 px. Start the near layer at 2.5 times the fall speed of the far layer. Brighten each flake over 3 frames as it enters the light.
- **Troubleshooting**　If the snow resembles white dots sprinkled evenly on glass, reduce the foreground count and start each depth layer at a different phase. Leave gaps over the sign's lettering and a few dim flakes outside the lit area.
- **Playback check**　The entire population should never reset together at the loop point, and particles should leave important text unobstructed.

Research references · [156 — Surface Snow Accumulation and Shedding](#entry-156)

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Rain, Snow, and Drifting Dust. Reference scene: A wet street corner grows quiet under falling night snow. Large flakes fall quickly in front of the station lamp. Finer distant flakes descend slowly through light from a shop window.
Implementation: Seed each depth layer independently and give it its own fall speed, crosswind and blur. Wrap particles when they leave the frame.
Timing: At a reference width of 640 px, try projected diameters of about 1, 3 and 6 px. Start the near layer at 2.5 times the fall speed of the far layer. Brighten each flake over 3 frames as it enters the light.
Review: The entire population should never reset together at the loop point, and particles should leave important text unobstructed. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-109"></a>

## 109 Flow Fields and Pathlines

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Showy / Smooth
- **Use cases**　Data explanation / Tutorial / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/109.mp4) · [HTML](atlas.en.html#entry-109)

- **In this clip**　Midpoint integration builds the paths. Short pulses move along them and fade as they leave each vortex.
- **Source**　[weather.js](studio/weather.js) · `python3 studio/make.py 109 --output out`
- **Reference scene**　Two vortex cores bend gold-green tracer lines on either side of a flow field. Closely spaced short pulses travel continuously along the calculated streamlines.
- **Uses or shot design**　Points or strands travel in streams that follow a local direction field.
- **Visual intent**　Send luminous dashes from the horizontal main current into two vortices and out through the exit. Each dash's orientation should show the local direction of flow.
- **Implementation**　Construct a continuous vector field, integrate with a fixed step and cache streamlines. Reveal the relevant section as time advances.
- **Timing and parameters**　Leave a gap around the vortex center. Try 3–4 fixed integration substeps per output frame and trails of 6–10 frames. Keep each curved trail shorter than half a turn.
- **Troubleshooting**　If a dash skips an entire orbit at the core, shorten the integration step and limit the speed near the center. Step through a tracer near the core. Its tip should turn continuously and never cut straight across the vortex.
- **Playback check**　Neighboring paths are smooth, and velocity and direction vary continuously across space.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Flow Fields and Pathlines. Reference scene: Two vortex cores bend gold-green tracer lines on either side of a flow field. Closely spaced short pulses travel continuously along the calculated streamlines.
Implementation: Construct a continuous vector field, integrate with a fixed step and cache streamlines. Reveal the relevant section as time advances.
Timing: Leave a gap around the vortex center. Try 3–4 fixed integration substeps per output frame and trails of 6–10 frames. Keep each curved trail shorter than half a turn.
Review: Neighboring paths are smooth, and velocity and direction vary continuously across space. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-110"></a>

## 110 Confetti and Flakes

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Playful / Spatial depth
- **Use cases**　Ending / Atmospheric background / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/110.mp4) · [HTML](atlas.en.html#entry-110)

- **In this clip**　Three shapes of confetti turn in the stage light, switching between lit faces, thin edges and dark backs.
- **Source**　[weather.js](studio/weather.js) · `python3 studio/make.py 110 --output out`
- **Reference scene**　Confetti falling between theater curtains flips in a cone of light. Long strips, triangles, and bright flakes near the lens sweep across the stage about their own axes.
- **Uses or shot design**　Small flakes turn in the air, changing both their brightness and their projected outlines.
- **Visual intent**　Against a stationary stage, viewers should be able to follow one piece of confetti from its broad face to a thin edge, around to its dimmer back, and toward the light again.
- **Implementation**　Assign each piece a falling path, rotation axis and angular speed. Shade it according to its orientation.
- **Timing and parameters**　Vary the rotation rates of paper strips and triangles. Try 0.35–0.7 seconds for a face to turn over. Keep a 1 px antialiased line when the piece is edge-on.
- **Troubleshooting**　If pieces appear to switch off at random, narrow their projected outlines continuously with orientation and keep the backs at about half brightness. Follow one full flip. The outline should narrow and then widen.
- **Playback check**　Viewers see edges as well as faces. Falling debris turns through different orientations relative to the camera.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Confetti and Flakes. Reference scene: Confetti falling between theater curtains flips in a cone of light. Long strips, triangles, and bright flakes near the lens sweep across the stage about their own axes.
Implementation: Assign each piece a falling path, rotation axis and angular speed. Shade it according to its orientation.
Timing: Vary the rotation rates of paper strips and triangles. Try 0.35–0.7 seconds for a face to turn over. Keep a 1 px antialiased line when the piece is edge-on.
Review: Viewers see edges as well as faces. Falling debris turns through different orientations relative to the camera. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-111"></a>

## 111 Rigid-Body Collisions and Chain Reactions

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Rhythmic / Lifelike
- **Use cases**　Tutorial / Action highlight
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/111.mp4) · [HTML](atlas.en.html#entry-111)

- **In this clip**　Nineteen cans, the ball and the hanging bell are simulated as 3D rigid bodies and cached in advance. Cans collide as twelve-sided prisms and are drawn as true cylinders. A GPU ray tracer layers 48 samples per frame for soft shadows, depth of field and motion blur. The sound arcs beside the bell are a drawn overlay.
- **Source**　[films/111/film.js](studio/films/111/film.js) · `node guide/kit/kit.mjs render studio/films/111 --force`
- **Reference scene**　A night-fair can stall: a red leather ball clips the top can of the first stack. The yellow can flies into the blue stack, which brings down the red pyramid, and the gold can from the top sails off and rings a brass bell. The bulbs over the stall light up one by one.
- **Uses or shot design**　A ball strikes blocks, transmitting motion from one contact to the next.
- **Visual intent**　Show exactly which can the ball touches, let the impact pass from stack to stack, then isolate the gold can on its way to the bell, so the lights coming on read as a win.
- **Implementation**　Step at a fixed 1/600 s, find contacts with the separating axis test and face clipping, and solve accumulated impulses. Keep each stack asleep until something moving touches it. Try many random throws and stack gaps, keep a run where each stack is woken by the one before it, and hang the bell on the gold can's flight path. Cache poses at 300 Hz and interpolate when rendering.
- **Timing and parameters**　The ball lands at 0.7 s, the hit reaches the blue stack at about 1.2 s and the red pyramid at 1.5 s, the cans scatter from 2 to 3.7 s, and the gold can strikes the bell at about 4 s. Bulbs switch on 0.05 s apart. Run the cascade at about 0.1× speed and return to 0.85× after the bell. The camera tracks right with the chain, then pulls back and settles.
- **Troubleshooting**　If the ball shoves every stack itself, make it lighter or widen the gaps and search again. If cans slide without tipping, raise the friction between can and counter. Sleeping stacks must not drift before contact, and scenery that is drawn but not simulated has to sit behind the flight paths.
- **Playback check**　Step through and confirm that something touches each stack before it first moves. Watch in slow motion for cans passing into each other or into the counter. Re-rendering separate sections must reproduce the same collisions.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Rigid-Body Collisions and Chain Reactions. Reference scene: A night-fair can stall: a red leather ball clips the top can of the first stack. The yellow can flies into the blue stack, which brings down the red pyramid, and the gold can from the top sails off and rings a brass bell. The bulbs over the stall light up one by one.
Implementation: Step at a fixed 1/600 s, find contacts with the separating axis test and face clipping, and solve accumulated impulses. Keep each stack asleep until something moving touches it. Try many random throws and stack gaps, keep a run where each stack is woken by the one before it, and hang the bell on the gold can's flight path. Cache poses at 300 Hz and interpolate when rendering.
Timing: The ball lands at 0.7 s, the hit reaches the blue stack at about 1.2 s and the red pyramid at 1.5 s, the cans scatter from 2 to 3.7 s, and the gold can strikes the bell at about 4 s. Bulbs switch on 0.05 s apart. Run the cascade at about 0.1× speed and return to 0.85× after the bell. The camera tracks right with the chain, then pulls back and settles.
Review: Step through and confirm that something touches each stack before it first moves. Watch in slow motion for cans passing into each other or into the counter. Re-rendering separate sections must reproduce the same collisions. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-112"></a>

## 112 Springs and Suspended Objects

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Shaky / Rhythmic
- **Use cases**　Product showcase / Tutorial
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/112.mp4) · [HTML](atlas.en.html#entry-112)

- **In this clip**　The height follows a damped cosine and the coil pitch stretches with it. The ink line is reconstructed from where the orange was at earlier moments, and the frame is ray traced on the GPU.
- **Source**　[films/112/film.js](studio/films/112/film.js) · `node guide/kit/kit.mjs render studio/films/112 --force`
- **Reference scene**　Against a sunlit white wall, an orange with a brush hangs from a red spring. A wooden catch drops away, the orange bobs, and a moving paper strip records a wave that shrinks until it rests on a red line.
- **Uses or shot design**　A displaced, suspended object oscillates vertically with gradually diminishing amplitude.
- **Visual intent**　Show the compressed spring and supported orange first. After release the first drop is the deepest, and every swing after it is shorter, so the whole decay reads from the paper.
- **Implementation**　height = rest + amplitude · e^(-0.75t) · cos(2πt / 0.8). Each step back along the paper corresponds to an earlier time; plot the height at that time. Build the spring as a helical distance field with a fixed number of turns and a variable length.
- **Timing and parameters**　The catch opens at 0.7 s. The period is 0.8 s and each peak keeps about 55% of the previous one. The paper moves 0.155 m per second, and the motion has all but stopped by 5 s. The camera pulls back over the first 2.4 s.
- **Troubleshooting**　If the wave bunches into a zigzag, run the paper faster. If coils pass through each other when compressed, use fewer turns or thinner wire. The ink line must meet the brush tip.
- **Playback check**　The anchor never moves, each peak is smaller than the last, and the brush ends on the red line.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Springs and Suspended Objects. Reference scene: Against a sunlit white wall, an orange with a brush hangs from a red spring. A wooden catch drops away, the orange bobs, and a moving paper strip records a wave that shrinks until it rests on a red line.
Implementation: height = rest + amplitude · e^(-0.75t) · cos(2πt / 0.8). Each step back along the paper corresponds to an earlier time; plot the height at that time. Build the spring as a helical distance field with a fixed number of turns and a variable length.
Timing: The catch opens at 0.7 s. The period is 0.8 s and each peak keeps about 55% of the previous one. The paper moves 0.155 m per second, and the motion has all but stopped by 5 s. The camera pulls back over the first 2.4 s.
Review: The anchor never moves, each peak is smaller than the last, and the brush ends on the red line. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-113"></a>

## 113 Cloth, Flags, and Hair

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Lifelike / Smooth
- **Use cases**　Product showcase / Character performance / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/113.mp4) · [HTML](atlas.en.html#entry-113)

- **In this clip**　The flag is one surface deformed over time, with each column catching the wind slightly later than the one before it. The checks are fixed to the cloth coordinates, and the frame is ray traced on the GPU.
- **Source**　[films/113/film.js](studio/films/113/film.js) · `node guide/kit/kit.mjs render studio/films/113 --force`
- **Reference scene**　At noon on a beach, a blue and yellow checked flag hangs limp above a sandcastle. A pinwheel starts to spin, the gust reaches the pole, and the flag snaps open column by column before settling into a steady flutter.
- **Uses or shot design**　Soft material folds under the combined effects of anchors, gravity, and wind.
- **Visual intent**　Make it clear that the wind arrives from the pole side. Checks near the pole barely move, folds deepen toward the free edge, and once the flag is open the crests travel outward one after another.
- **Implementation**　Let u be the distance from the pole, from 0 to 1. Each column starts opening at 0.85 + 0.62u seconds and takes 0.42 s. Offset = amplitude · u^0.9 · sin(2π(1.35u − 1.9t)), plus a finer wave. At the pole u = 0, so it never moves.
- **Timing and parameters**　The pinwheel starts at 0.73 s, the cloth lifts at the pole at 0.85 s and the whole flag is open by about 1.9 s. Roughly two crests pass per second after that. The camera pulls out to the right during the gust.
- **Troubleshooting**　If the flag swings like one sheet of rubber, stagger the start time of each column. If the checks stretch into strips, shorten the horizontal span while limp and let the lower edge drop instead of just rotating the cloth.
- **Playback check**　The first column stays on the pole, crests reach the tip in order, and the cloth never passes through the castle.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Cloth, Flags, and Hair. Reference scene: At noon on a beach, a blue and yellow checked flag hangs limp above a sandcastle. A pinwheel starts to spin, the gust reaches the pole, and the flag snaps open column by column before settling into a steady flutter.
Implementation: Let u be the distance from the pole, from 0 to 1. Each column starts opening at 0.85 + 0.62u seconds and takes 0.42 s. Offset = amplitude · u^0.9 · sin(2π(1.35u − 1.9t)), plus a finer wave. At the pole u = 0, so it never moves.
Timing: The pinwheel starts at 0.73 s, the cloth lifts at the pole at 0.85 s and the whole flag is open by about 1.9 s. Roughly two crests pass per second after that. The camera pulls out to the right during the gust.
Review: The first column stays on the pole, crests reach the tip in order, and the cloth never passes through the castle. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-114"></a>

## 114 Soft Bodies and Elastic Compression

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Shaky / Playful
- **Use cases**　Product showcase / Tutorial
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/114.mp4) · [HTML](atlas.en.html#entry-114)

- **In this clip**　Height and sway are damped cosines, and the sides widen as the height drops so the volume stays roughly constant. The base deforms first and the top follows, all ray traced on the GPU.
- **Source**　[films/114/film.js](studio/films/114/film.js) · `node guide/kit/kit.mjs render studio/films/114 --force`
- **Reference scene**　In a bright white-tiled kitchen, a caramel custard slips out of its mold onto a blue-rimmed plate, squashes wide and springs back. A cherry drops on top, then a small spoon taps its side and it wobbles again.
- **Uses or shot design**　An elastic object deforms locally on contact with a plane, then rebounds.
- **Visual intent**　Make it feel soft and heavy: the base spreads and the waist bulges on contact, the top is still swaying during the rebound, and every touch starts a new wobble that dies away.
- **Implementation**　Height scale s(t) reaches 0.72 about 0.12 s after contact, then follows 1 − 0.28·e^(-3t)·cos(2πt/0.36). Widen horizontally by about 1/√s, more at the waist. Make the sideways offset grow with the square of the height.
- **Timing and parameters**　It leaves the mold at 0.55 s, lands at 0.9 s and is flattest at 1.02 s. The cherry lands at 2.55 s and hops once, and the spoon taps at 3.85 s. Each sway takes about 0.4 s.
- **Troubleshooting**　If it looks like a stretched picture, delay the deformation of the higher parts by a few frames. If it looks like a balloon, bulge less and damp faster. The cherry should follow the top surface a little late.
- **Playback check**　At maximum squash the base rests on the plate without sinking in, height and width change in opposite directions, and each swing is smaller than the last.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Soft Bodies and Elastic Compression. Reference scene: In a bright white-tiled kitchen, a caramel custard slips out of its mold onto a blue-rimmed plate, squashes wide and springs back. A cherry drops on top, then a small spoon taps its side and it wobbles again.
Implementation: Height scale s(t) reaches 0.72 about 0.12 s after contact, then follows 1 − 0.28·e^(-3t)·cos(2πt/0.36). Widen horizontally by about 1/√s, more at the waist. Make the sideways offset grow with the square of the height.
Timing: It leaves the mold at 0.55 s, lands at 0.9 s and is flattest at 1.02 s. The cherry lands at 2.55 s and hops once, and the spoon taps at 3.85 s. Each sway takes about 0.4 s.
Review: At maximum squash the base rests on the plate without sinking in, height and width change in opposite directions, and each swing is smaller than the last. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-115"></a>

## 115 Liquids and Splashes

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Sudden / Lifelike
- **Use cases**　Product showcase / Action highlight / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/115.mp4) · [HTML](atlas.en.html#entry-115)

- **In this clip**　The crown has separate front and back walls. Individual drops leave near the peaks and ripples outlast the splash.
- **Source**　[dynamics.js](studio/dynamics.js) · `python3 studio/make.py 115 --output out`
- **Reference scene**　A drop strikes a shallow pool. A backlit crown rises with thin walls and pointed tips. Detached droplets then fall back into an expanding bright ring.
- **Uses or shot design**　A liquid surface separates, merges, and sheds droplets.
- **Visual intent**　Show the depression at impact and then the crown in the shallow pool. Droplets briefly separate from the crown tips before the expanding ripples draw attention farther out.
- **Implementation**　Set the fluid domain, obstacles and substeps for the scene scale. Cache a surface mesh or particle sequence.
- **Timing and parameters**　Take water contact as frame zero. Raise the crown over 2–4 frames and detach droplets from its tips 2 frames later. Let the ring travel outward for about 1 second, losing amplitude as its radius grows.
- **Troubleshooting**　If the crown looks like a rigid object growing out of the surface, control height and radius separately so it rises and then collapses. On a frame after collapse the droplets should already be falling while the outer ring continues outward.
- **Playback check**　In close-up, check that surface intersections, frame-to-frame flicker, and splash scale remain acceptable for the shot.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Liquids and Splashes. Reference scene: A drop strikes a shallow pool. A backlit crown rises with thin walls and pointed tips. Detached droplets then fall back into an expanding bright ring.
Implementation: Set the fluid domain, obstacles and substeps for the scene scale. Cache a surface mesh or particle sequence.
Timing: Take water contact as frame zero. Raise the crown over 2–4 frames and detach droplets from its tips 2 frames later. Let the ring travel outward for about 1 second, losing amplitude as its radius grows.
Review: In close-up, check that surface intersections, frame-to-frame flicker, and splash scale remain acceptable for the shot. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-116"></a>

## 116 Smoke, Fire, and Cloud Plumes

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Calm / Dreamlike
- **Use cases**　Product showcase / Atmospheric background / Live-action graphics
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/116.mp4) · [HTML](atlas.en.html#entry-116)

- **In this clip**　Rising noise at several scales produces a branching smoke core, curling edges and uneven absorption of the side light.
- **Source**　[dynamics.js](studio/dynamics.js) · `python3 studio/make.py 116 --output out`
- **Reference scene**　A copper incense burner releases a thin smoke plume in warm light from a side window. The dense core curls into two folds, branches as it rises, and dissipates into the dark.
- **Uses or shot design**　A volumetric density field swirls, spreads, and rises.
- **Visual intent**　Start with a thin wisp above the incense burner and let it curl open as it rises. The warm light from the left should reveal tonal depth only where smoke is present.
- **Implementation**　Cache velocity, density or temperature volumes. At render time, sample along each view ray and accumulate transmittance.
- **Timing and parameters**　Start with a narrow vertical column about one vent opening wide. Add lateral turbulence once the smoke has risen about three opening widths. Let the plume top widen to 3–5 times its base.
- **Troubleshooting**　If the smoke swings like a solid rope, reduce its density higher up and increase diffusion. Keep transparent gaps between the bright left and dark right sides. The background should remain visible through the thinnest upper edges.
- **Playback check**　The volume is lit consistently with the scene, and its edges never reveal the simulation box.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Smoke, Fire, and Cloud Plumes. Reference scene: A copper incense burner releases a thin smoke plume in warm light from a side window. The dense core curls into two folds, branches as it rises, and dissipates into the dark.
Implementation: Cache velocity, density or temperature volumes. At render time, sample along each view ray and accumulate transmittance.
Timing: Start with a narrow vertical column about one vent opening wide. Add lateral turbulence once the smoke has risen about three opening widths. Let the plume top widen to 3–5 times its base.
Review: The volume is lit consistently with the scene, and its edges never reveal the simulation box. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-117"></a>

## 117 Fracture and Collapse

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　High impact / Sudden
- **Use cases**　Transition / Narrative shot / Action highlight
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/117.mp4) · [HTML](atlas.en.html#entry-117)

- **In this clip**　The original shards and impact sound set the timing for fine debris, brief camera shake and fading reflections.
- **Source**　[dynamics.js](studio/dynamics.js) · `python3 studio/make.py 117 --output out`
- **Reference scene**　A hammer strikes a blue-and-white porcelain plate decorated with birds and flowers in window light. It breaks into 46 shards. The patterned fronts and plain backs alternate into view as the pieces turn and bounce along a wooden table.
- **Uses or shot design**　A surface breaks into separate pieces that tumble and land independently.
- **Visual intent**　Establish the ceramic piece's intact outline before cracks open outward from the impact. Keep the major shards recognizable and use small chips to describe the instant of breakage.
- **Implementation**　Pre-fracture the geometry, define the break condition and colliders, release the pieces on the trigger frame and cache their motion.
- **Timing and parameters**　Release fragments near the impact first. The far side can follow 1–3 frames later. Give larger pieces lower angular velocity. Start by limiting the first rebound to about 15% of the drop height.
- **Troubleshooting**　If the piece explodes into powder before contact, hold all fragments in their original positions until impact and retain 3–5 principal shards. The seams should be closed one frame before impact, and the shard edges should remain readable after landing.
- **Playback check**　The fracture begins where the action motivates it. Fragments settle without jitter or penetration of the ground.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Fracture and Collapse. Reference scene: A hammer strikes a blue-and-white porcelain plate decorated with birds and flowers in window light. It breaks into 46 shards. The patterned fronts and plain backs alternate into view as the pieces turn and bounce along a wooden table.
Implementation: Pre-fracture the geometry, define the break condition and colliders, release the pieces on the trigger frame and cache their motion.
Timing: Release fragments near the impact first. The far side can follow 1–3 frames later. Give larger pieces lower angular velocity. Start by limiting the first rebound to about 15% of the drop height.
Review: The fracture begins where the action motivates it. Fragments settle without jitter or penetration of the ground. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-118"></a>

## 118 Spot-Color Overprinting and Misregistration

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Handmade / High contrast
- **Use cases**　Opening / Ending / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/118.mp4) · [HTML](atlas.en.html#entry-118)

- **In this clip**　The carved plates and registration marks are drawn separately. A multiply blend leaves cuts and paper visible.
- **Source**　[material.js](studio/material.js) · `python3 studio/make.py 118 --output out`
- **Reference scene**　A metal ruler holds the edge of a sheet on a print bench. The cyan pear plate is set first, then the magenta plate shifts across a fine registration cross. Cuts in the pear skin and the overprinted inks come into register.
- **Uses or shot design**　The edges of separate printing plates shift out of register and their overlaps change color before the plates return to alignment.
- **Visual intent**　Treat the pear's cyan and magenta separations as transparent printing plates. Their darker overprint area grows as the registration crosses realign. Leave the paper color visible for comparison.
- **Implementation**　Draw a separate mask for each ink. Move the plates on independent curves and composite them to simulate overprinting.
- **Timing and parameters**　Start about 3% of the pear’s width out of register. Hold the cyan plate still while the magenta plate moves to the registration mark over 0.7 seconds. Hold for half a second to show the combined ink colors.
- **Troubleshooting**　If the top color simply covers the one beneath, use Multiply blending or a defined overprint color and check the registration marks. When the two crosses coincide, the pear's edge should resolve to one clean outline.
- **Playback check**　Color fringes follow the plate displacement. The body text is clear when registration is restored.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Spot-Color Overprinting and Misregistration. Reference scene: A metal ruler holds the edge of a sheet on a print bench. The cyan pear plate is set first, then the magenta plate shifts across a fine registration cross. Cuts in the pear skin and the overprinted inks come into register.
Implementation: Draw a separate mask for each ink. Move the plates on independent curves and composite them to simulate overprinting.
Timing: Start about 3% of the pear’s width out of register. Hold the cyan plate still while the magenta plate moves to the registration mark over 0.7 seconds. Hold for half a second to show the combined ink colors.
Review: Color fringes follow the plate displacement. The body text is clear when registration is restored. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-119"></a>

## 119 Halftone Dots and Dithering

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / High contrast
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/119.mp4) · [HTML](atlas.en.html#entry-119)

- **In this clip**　An angled screen holds dot centers still. Source brightness sets their radii on one side of a red dividing line.
- **Source**　[material.js](studio/material.js) · `python3 studio/make.py 119 --output out`
- **Reference scene**　A plaster sphere and an angular plinth fill the worktable. A dividing line travels left to right, replacing highlights, reflected light, and cast shadows with ink dots of varying density on paper.
- **Uses or shot design**　Approximate continuous tones with a dot screen or discrete color values.
- **Visual intent**　Compare the halftone dots from the plaster sphere's highlight down to its base. Show more paper in the highlights and heavier ink dots in the shadows. The sphere's volume should remain legible after the dividing line passes.
- **Implementation**　Drive dot radius from luminance, or dither with a fixed threshold matrix. Specify which coordinate system anchors the grid.
- **Timing and parameters**　Sweep the boundary across the sphere in about 1.6 seconds. At 640 px wide, try a 5–7 px grid pitch. Keep the grid fixed and continuously vary ink coverage with source luminance.
- **Troubleshooting**　If stripes crawl when the image is reduced, increase dot spacing or render larger and downsample. Squint at the midpoint of the wipe: the light–shadow boundary should approximately align on both sides.
- **Playback check**　Scaling and encoding preserve the image without introducing unintended moiré.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Halftone Dots and Dithering. Reference scene: A plaster sphere and an angular plinth fill the worktable. A dividing line travels left to right, replacing highlights, reflected light, and cast shadows with ink dots of varying density on paper.
Implementation: Drive dot radius from luminance, or dither with a fixed threshold matrix. Specify which coordinate system anchors the grid.
Timing: Sweep the boundary across the sphere in about 1.6 seconds. At 640 px wide, try a 5–7 px grid pitch. Keep the grid fixed and continuously vary ink coverage with source luminance.
Review: Scaling and encoding preserve the image without introducing unintended moiré. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-120"></a>

## 120 Fractal Noise and Cloud Patterns

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Dreamlike / Calm
- **Use cases**　Opening / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/120.mp4) · [HTML](atlas.en.html#entry-120)

- **In this clip**　Layers of noise displace one shared flow field. Narrow gold contours follow the broader copper ridges.
- **Source**　[material.js](studio/material.js) · `python3 studio/make.py 120 --output out`
- **Reference scene**　A dark bronze vein runs across the image. Broad cloud-like ridges roll diagonally, while fine gold filaments appear only along their curling edges.
- **Uses or shot design**　Multiple scales of noise produce mountain ranges, cloud patterns, or abstract backgrounds.
- **Visual intent**　Establish the slow roll of the cloud ridges with large light and dark regions in the bronze texture. Keep fine detail close to the crests and preserve quiet dark areas.
- **Implementation**　Combine noise at several frequencies and amplitudes. Use continuous time as a noise coordinate.
- **Timing and parameters**　Try five layers, doubling frequency and roughly halving amplitude at each octave. Move the coarsest layer about one fifth of a wavelength in 2 seconds. Give the next layer a smaller phase offset.
- **Troubleshooting**　If the whole surface resembles television static, disable the two finest layers, slow the time variation, and add them back sparingly. Track one bright ridge over several frames. Its position should remain recognizable.
- **Playback check**　Motion is continuous over time. The random seed stays stable, avoiding flicker from one frame to the next.

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using Fractal Noise and Cloud Patterns. Reference scene: A dark bronze vein runs across the image. Broad cloud-like ridges roll diagonally, while fine gold filaments appear only along their curling edges.
Implementation: Combine noise at several frequencies and amplitudes. Use continuous time as a noise coordinate.
Timing: Try five layers, doubling frequency and roughly halving amplitude at each octave. Move the coarsest layer about one fifth of a wavelength in 2 seconds. Give the next layer a smaller phase offset.
Review: Motion is continuous over time. The random seed stays stable, avoiding flicker from one frame to the next. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-121"></a>

## 121 Kaleidoscopes and Polar Patterns

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Showy / Dreamlike
- **Use cases**　Atmospheric background / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/121.mp4) · [HTML](atlas.en.html#entry-121)

- **In this clip**　A full-screen fragment shader folds the polar angle every 60° into twelve mirrored 30° sectors. One full circle of glass pieces turns in counter-rotating layers, and only half of a butterfly is drawn, closing against a mirror seam.
- **Source**　[films/121/film.js](studio/films/121/film.js) · `node guide/kit/kit.mjs render studio/films/121 --force`
- **Reference scene**　A view into a brass kaleidoscope: red, violet and amber glass lies on a warm light panel. The brass ring turns, blue half wings slide onto the mirror seams, join their own reflections as six butterflies, and beat their wings to push the shards aside.
- **Uses or shot design**　Repeat, rotate, or mirror a design around a central point.
- **Visual intent**　Viewers first see blue wings that do not yet fit, and when they lock into butterflies they realize the other half of everything is a reflection.
- **Implementation**　Convert each pixel to radius and angle, reduce the angle modulo the sector, take its absolute value and sample a single copy of the artwork with the folded coordinates. To make two halves become one shape, draw one half and drive its distance from the seam to zero.
- **Timing and parameters**　Seven seconds. Turn the ring from 0.62 to 1.55 s with a short backward anticipation. From 2.53 to 2.70 s pull the halves apart, then snap them shut, flash the seam and pop in the body. Beat the wings at 3.2 and 4.15 s, 0.78 s each, folding up to 70°.
- **Troubleshooting**　Visible or split seams usually mean the two sides were drawn separately, so sample the artwork once in folded coordinates. For rotation, turn the whole circle of pieces and view only the slice inside the sector; folding each piece's center instead makes it jump as it crosses a seam.
- **Playback check**　Pause around 2.70 s: the two halves should meet exactly, with no double edge or gap. During rotation no line should show between sectors, and the gold bead at the center should stay still.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Kaleidoscopes and Polar Patterns. Reference scene: A view into a brass kaleidoscope: red, violet and amber glass lies on a warm light panel. The brass ring turns, blue half wings slide onto the mirror seams, join their own reflections as six butterflies, and beat their wings to push the shards aside.
Implementation: Convert each pixel to radius and angle, reduce the angle modulo the sector, take its absolute value and sample a single copy of the artwork with the folded coordinates. To make two halves become one shape, draw one half and drive its distance from the seam to zero.
Timing: Seven seconds. Turn the ring from 0.62 to 1.55 s with a short backward anticipation. From 2.53 to 2.70 s pull the halves apart, then snap them shut, flash the seam and pop in the body. Beat the wings at 3.2 and 4.15 s, 0.78 s each, folding up to 70°.
Review: Pause around 2.70 s: the two halves should meet exactly, with no double edge or gap. During rotation no line should show between sectors, and the gold bead at the center should stay still. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-122"></a>

## 122 Material Blending and Replacement

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/122.mp4) · [HTML](atlas.en.html#entry-122)

- **In this clip**　The duck and tubs are signed distance fields rendered by path tracing. A height line in the duck's own coordinates chooses wood, lacquer or metal, and it remembers the deepest point reached.
- **Source**　[films/122/film.js](studio/films/122/film.js) · `node guide/kit/kit.mjs render studio/films/122 --force`
- **Reference scene**　In front of a sky-blue paper sweep, a turned wooden duck hangs over a tub. It is dipped in red lacquer up to the neck, comes out half red and half wood, then plunges into liquid gold and rises as a mirror-finished duck.
- **Uses or shot design**　A single surface changes between finishes such as matte, gloss, wood, and metal.
- **Visual intent**　Viewers read the matte grain first, then see gloss and wood side by side on one object, and finally a gridded softbox reflected in gold.
- **Implementation**　Record an immersion line on the surface as the object moves, and switch roughness, metalness and base color together below it while the shape stays put.
- **Timing and parameters**　Seven seconds. Dip from 0.7 to 1.1 s, lift from 1.3 to 2.05 s, swap tubs from 2.45 to 3.15 s, submerge from 3.5 to 3.95 s, lift from 4.3 to 5.2 s, then turn slowly. Roughness is 0.62 for wood, 0.05 for lacquer and 0.045 for gold.
- **Troubleshooting**　Gold that looks green or gray is reflecting the blue backdrop, so color the visible backdrop and the reflected environment separately. Include a bright gridded window and a dark flag, or the surface will not read as a mirror.
- **Playback check**　Pause at 2.2 s: the edge between lacquer and wood should be crisp and slightly uneven. On the last frame the window grid is recognizable and the silhouette matches the opening.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Material Blending and Replacement. Reference scene: In front of a sky-blue paper sweep, a turned wooden duck hangs over a tub. It is dipped in red lacquer up to the neck, comes out half red and half wood, then plunges into liquid gold and rises as a mirror-finished duck.
Implementation: Record an immersion line on the surface as the object moves, and switch roughness, metalness and base color together below it while the shape stays put.
Timing: Seven seconds. Dip from 0.7 to 1.1 s, lift from 1.3 to 2.05 s, swap tubs from 2.45 to 3.15 s, submerge from 3.5 to 3.95 s, lift from 4.3 to 5.2 s, then turn slowly. Roughness is 0.62 for wood, 0.05 for lacquer and 0.045 for gold.
Review: Pause at 2.2 s: the edge between lacquer and wood should be crisp and slightly uneven. On the last frame the window grid is recognizable and the silhouette matches the opening. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-123"></a>

## 123 Reaction–Diffusion Patterns

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Dreamlike / Layered reveal
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/123.mp4) · [HTML](atlas.en.html#entry-123)

- **In this clip**　A Gray–Scott reaction-diffusion run on a 232×232 grid is computed in advance and stored frame by frame. The cookie, dropper and tiles are path-traced distance fields, and the concentration map sets the color and height of the red lines.
- **Source**　[films/123/film.js](studio/films/123/film.js) · `node guide/kit/kit.mjs render studio/films/123 --force`
- **Reference scene**　An iced cookie sits on white tiles under a noon sun. A dropper places five raspberry dots, each dot pushes out branches that press against one another, and together they fill the icing with a maze.
- **Uses or shot design**　Local spots gradually grow into stripes, branches, and mazes.
- **Visual intent**　Viewers first count five seeds, then follow one branch as it splits, and finally see that the whole pattern grew from those dots.
- **Implementation**　Let two concentrations that feed and consume each other draw the pattern, then render from one map: above a threshold the surface becomes raised red syrup with real highlights and shadows.
- **Timing and parameters**　5.25 seconds. Five drops land from 0.34 to 1.36 s, branching starts around 2.2 s, the icing is full near 4.3 s, and the last second holds. F is 0.037, k is 0.06, the diffusion rates are 0.21 and 0.105, and steps per frame rise from 3 to 70.
- **Troubleshooting**　Dots that only swell into rings usually need more steps or different F and k. Use a nine-point Laplacian, or branches line up with the grid in cross shapes.
- **Playback check**　At 1.6 s there should be five distinct small rings. On the last frame the lines have even width without jagged edges and stop at the rim of the icing.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Reaction–Diffusion Patterns. Reference scene: An iced cookie sits on white tiles under a noon sun. A dropper places five raspberry dots, each dot pushes out branches that press against one another, and together they fill the icing with a maze.
Implementation: Let two concentrations that feed and consume each other draw the pattern, then render from one map: above a threshold the surface becomes raised red syrup with real highlights and shadows.
Timing: 5.25 seconds. Five drops land from 0.34 to 1.36 s, branching starts around 2.2 s, the icing is full near 4.3 s, and the last second holds. F is 0.037, k is 0.06, the diffusion rates are 0.21 and 0.105, and steps per frame rise from 3 to 70.
Review: At 1.6 s there should be five distinct small rings. On the last frame the lines have even width without jagged edges and stop at the rim of the icing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-124"></a>

## 124 ASCII Art and Luminance Mosaics

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Showy / Retro / Layered reveal
- **Use cases**　Opening / Transition / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 158 frames · silent · [MP4](media/124.mp4) · [HTML](atlas.en.html#entry-124)

- **In this clip**　Canvas draws 44×23 flap tiles, each with its own flip schedule. The cat is first painted in grayscale, and each tile picks a character and background color from the average brightness under it.
- **Source**　[films/124/film.js](studio/films/124/film.js) · `node guide/kit/kit.mjs render studio/films/124 --force`
- **Reference scene**　A brass-framed split-flap departure board hangs in a station hall. A few characters flicker, then the whole board clatters over as the camera pulls back, and the black and white tiles form a sleeping black cat that opens yellow eyes.
- **Uses or shot design**　Individual characters or blocks are visible up close, while the original image remains recognizable from a distance.
- **Visual intent**　Viewers first take it for a timetable, recognize a cat face as the view widens, and see it come alive when the eyes open.
- **Implementation**　Reduce the picture to one brightness value per cell and map it to how much ink a character has. Draw each flap in two halves, showing the old lower half until the flap passes the middle.
- **Timing and parameters**　6.6 seconds. Tiles flip diagonally from 0.85 to 2.7 s while the camera pulls back until 3.05 s. Eyes open at 3.45 s, an ear twitches at 4.25 s, one eye winks at 4.95 s and a yawn follows at 5.95 s. Each flap takes about 0.085 s.
- **Troubleshooting**　If the picture is unreadable when zoomed out, raise the contrast to a white ground and a black subject, and give key features such as eyes their own tile color, since glyph shapes alone carry too little contrast.
- **Playback check**　At 0.3 s the train numbers and place names are readable. At 4 s the cat is recognizable without explanation, and mid-flip tiles show two halves.

**Adaptable production prompt**

~~~text
Create a 158-frame shot at 24 fps (1280 × 720) using ASCII Art and Luminance Mosaics. Reference scene: A brass-framed split-flap departure board hangs in a station hall. A few characters flicker, then the whole board clatters over as the camera pulls back, and the black and white tiles form a sleeping black cat that opens yellow eyes.
Implementation: Reduce the picture to one brightness value per cell and map it to how much ink a character has. Draw each flap in two halves, showing the old lower half until the flap passes the middle.
Timing: 6.6 seconds. Tiles flip diagonally from 0.85 to 2.7 s while the camera pulls back until 3.05 s. Eyes open at 3.45 s, an ear twitches at 4.25 s, one eye winks at 4.95 s and a yawn follows at 5.95 s. Each flap takes about 0.085 s.
Review: At 0.3 s the train numbers and place names are readable. At 4 s the cat is recognizable without explanation, and mid-flip tiles show two halves. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-125"></a>

## 125 Raking Light and Sweeping Highlights

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Focused / Smooth
- **Use cases**　Opening / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 150 frames · silent · [MP4](media/125.mp4) · [HTML](atlas.en.html#entry-125)

- **In this clip**　Rock and fossil are one 3200×1920 height map. Each pixel intersects the height field and marches toward the light for self-shadowing, while iridescent color changes with small flake normals and view angle.
- **Source**　[films/125/film.js](studio/films/125/film.js) · `node guide/kit/kit.mjs render studio/films/125 --force`
- **Reference scene**　A slab of sandstone under moonlight looks almost flat. A flashlight held low pushes a narrow band from left to right and the ribs of an ammonite rise out of the dark, then a second band crosses the shell and its mother-of-pearl flashes color.
- **Uses or shot design**　A narrow band of light travels across the material, picking out curvature or relief.
- **Visual intent**　Viewers first see only a rock, recognize a fossil as the shadows stretch, and remember the curve of the shell when the colors sweep across it.
- **Implementation**　Let long low-angle shadows describe the relief: keep the light under about ten degrees and move a narrow mask across the surface, then raise it and sweep a second bright band for the highlights.
- **Timing and parameters**　6.25 seconds. The light switches on at 0.55 s and the narrow band crosses from 0.6 to 3.1 s at 7 to 9 degrees. It widens from 2.75 to 3.55 s while rising to 27 degrees, and a second band sweeps from 3.45 to 5.6 s.
- **Troubleshooting**　Relief that looks flat usually means the light is too high or too close to the view direction. Lower it, move it to the side, and keep a faint cool ambient so the dark areas do not turn solid black.
- **Playback check**　At 1.8 s every rib inside the band shows a lit face and a long shadow while only outlines remain outside. The last frame shows the whole spiral and the brush.

**Adaptable production prompt**

~~~text
Create a 150-frame shot at 24 fps (1280 × 720) using Raking Light and Sweeping Highlights. Reference scene: A slab of sandstone under moonlight looks almost flat. A flashlight held low pushes a narrow band from left to right and the ribs of an ammonite rise out of the dark, then a second band crosses the shell and its mother-of-pearl flashes color.
Implementation: Let long low-angle shadows describe the relief: keep the light under about ten degrees and move a narrow mask across the surface, then raise it and sweep a second bright band for the highlights.
Timing: 6.25 seconds. The light switches on at 0.55 s and the narrow band crosses from 0.6 to 3.1 s at 7 to 9 degrees. It widens from 2.75 to 3.55 s while rising to 27 degrees, and a second band sweeps from 3.45 to 5.6 s.
Review: At 1.8 s every rib inside the band shows a lit face and a long shadow while only outlines remain outside. The last frame shows the whole spiral and the brush. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-126"></a>

## 126 Moving Cast Shadows and Contact Shadows

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Spatial depth / Lifelike
- **Use cases**　Product showcase / Tutorial / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 156 frames · silent · [MP4](media/126.mp4) · [HTML](atlas.en.html#entry-126)

- **In this clip**　Snow, ball, fence and pine trees are signed distance fields rendered by path tracing. The sun is a small disc with an angular size, so the penumbra widens as the ball rises and tightens at the contact point when it lands.
- **Source**　[films/126/film.js](studio/films/126/film.js) · `node guide/kit/kit.mjs render studio/films/126 --force`
- **Reference scene**　A red rubber ball bounces into a snowy yard, punches three craters and comes to rest. The low sun then travels behind the fence from left to right, and the shadows of the ball and pickets sweep across the snow like clock hands.
- **Uses or shot design**　A cast shadow lies on the receiving surface and moves as the object's height or the light position changes.
- **Visual intent**　Viewers first read height from the gap between ball and shadow, then see that the light is moving once the ball has stopped.
- **Implementation**　Do not draw shadows separately; light real geometry with one sun that has an angular size. To keep two motions readable, move the object first and move the light only after it settles.
- **Timing and parameters**　6.5 seconds. The ball lands at 0.72, 1.62 and 2.27 s and stops at 3.0 s. From 3.0 to 6.2 s the sun turns from -158 to -18 degrees and drops from 31 to 17 degrees. Ball radius is 0.78 and the sun's angular size 0.038.
- **Troubleshooting**　If the ball seems to float, check that its underside really sinks into the snow on contact frames. Adjust the sun's angular size for shadow softness instead of adding blur.
- **Playback check**　At 0.45 s the shadow is clearly apart from the ball and soft. At 3 s it starts at the base with a firm edge, and on the last frame it points in a clearly different direction.

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Moving Cast Shadows and Contact Shadows. Reference scene: A red rubber ball bounces into a snowy yard, punches three craters and comes to rest. The low sun then travels behind the fence from left to right, and the shadows of the ball and pickets sweep across the snow like clock hands.
Implementation: Do not draw shadows separately; light real geometry with one sun that has an angular size. To keep two motions readable, move the object first and move the light only after it settles.
Timing: 6.5 seconds. The ball lands at 0.72, 1.62 and 2.27 s and stops at 3.0 s. From 3.0 to 6.2 s the sun turns from -158 to -18 degrees and drops from 31 to 17 degrees. Ball radius is 0.78 and the sun's angular size 0.038.
Review: At 0.45 s the shadow is clearly apart from the ball and soft. At 3 s it starts at the base with a firm edge, and on the last frame it points in a clearly different direction. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-127"></a>

## 127 Glow and Bloom

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Calm
- **Use cases**　Opening / Product showcase / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/127.mp4) · [HTML](atlas.en.html#entry-127)

- **In this clip**　Cabinet, tubes and dial window are signed distance fields rendered by path tracing. Glass reflects or passes each ray by Fresnel, filaments emit above 1.0, and the part above a threshold is blurred at two scales and added back.
- **Source**　[films/127/film.js](studio/films/127/film.js) · `node guide/kit/kit.mjs render studio/films/127 --force`
- **Reference scene**　In a study at night, the filament of a vacuum tube heats from dull red to orange white and a halo spreads. The view pulls back to a walnut radio whose dial lights up, a red needle hunts for a station and a green magic eye closes.
- **Uses or shot design**　Bright image regions bloom outward, as on illuminated signs and glowing lines.
- **Visual intent**　Viewers see one thin filament first, then watch its light reach glass and wood, and learn from the closing eye that the station has come in.
- **Implementation**　Let bloom grow only from what passes a brightness threshold: drive the thin cores far above 1.0, keep other surfaces below it, then add a tight blur and a wide blur of the bright part.
- **Timing and parameters**　Six seconds. The filaments warm from 0.35 to 1.9 s, the camera pulls back from 1.55 to 3.25 s, the dial lamp flickers on at 1.85 s, the needle hunts from 2.3 to 4.65 s and the eye closes at 4.65 s. Bloom threshold is 0.95 and strength 0.55.
- **Troubleshooting**　A hazy frame usually means the threshold is too low. If the filament loses its shape, make the core thinner and then lower the bloom strength.
- **Playback check**　At 0.8 s the filament is a crisp dull red line with no halo. After 2 s the core is still sharp inside a warm glow and the dark areas stay near black.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Glow and Bloom. Reference scene: In a study at night, the filament of a vacuum tube heats from dull red to orange white and a halo spreads. The view pulls back to a walnut radio whose dial lights up, a red needle hunts for a station and a green magic eye closes.
Implementation: Let bloom grow only from what passes a brightness threshold: drive the thin cores far above 1.0, keep other surfaces below it, then add a tight blur and a wide blur of the bright part.
Timing: Six seconds. The filaments warm from 0.35 to 1.9 s, the camera pulls back from 1.55 to 3.25 s, the dial lamp flickers on at 1.85 s, the needle hunts from 2.3 to 4.65 s and the eye closes at 4.65 s. Bloom threshold is 0.95 and strength 0.55.
Review: At 0.8 s the filament is a crisp dull red line with no halo. After 2 s the core is still sharp inside a warm glow and the dark areas stay near black. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-128"></a>

## 128 Lens Flare and Light Leaks

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Lifelike
- **Use cases**　Transition / Atmospheric background / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/128.mp4) · [HTML](atlas.en.html#entry-128)

- **In this clip**　Ball, net, backboard and sky are path-traced distance fields. Glare, sun rays and ghosts are a 2D layer on top whose strength equals the share of the sun disc not covered by the ball.
- **Source**　[films/128/film.js](studio/films/128/film.js) · `node guide/kit/kit.mjs render studio/films/128 --force`
- **Reference scene**　A low view of a basketball hoop under a noon sky, facing the sun, with a chain of hexagonal ghosts running down to the right. The ball crosses the sun and every ghost goes out, they return once it passes, and the shot drops cleanly through the net.
- **Uses or shot design**　A light near the lens can produce flare ghosts, a soft wash across the frame, or a burned edge.
- **Visual intent**　Viewers notice that the ghosts all point at the sun, then see one ball switch them off together and understand they are the sun inside the lens.
- **Implementation**　Place each ghost at a fixed multiple along the line from the sun to the frame center. Every frame, sample points on the sun disc and multiply all flare opacity by the fraction left uncovered.
- **Timing and parameters**　5.5 seconds. The ball flies in from 0.3 to 1.5 s, hides the sun from about 1.7 to 2.4 s, reaches the rim at 3.0 s, and the net flares and settles from 3.2 to 5 s while the camera pans slowly right.
- **Troubleshooting**　Ghosts that look like stickers are usually off the sun-to-center line or ignore occlusion. On a pale sky screen blending disappears, so draw ghosts with plain translucent blending.
- **Playback check**　At 2.0 s no ghost or sun ray should remain. At 1.0 s the sun, the ghosts and the frame center lie on one straight line.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Lens Flare and Light Leaks. Reference scene: A low view of a basketball hoop under a noon sky, facing the sun, with a chain of hexagonal ghosts running down to the right. The ball crosses the sun and every ghost goes out, they return once it passes, and the shot drops cleanly through the net.
Implementation: Place each ghost at a fixed multiple along the line from the sun to the frame center. Every frame, sample points on the sun disc and multiply all flare opacity by the fraction left uncovered.
Timing: 5.5 seconds. The ball flies in from 0.3 to 1.5 s, hides the sun from about 1.7 to 2.4 s, reaches the rim at 3.0 s, and the net flares and settles from 3.2 to 5 s while the camera pans slowly right.
Review: At 2.0 s no ghost or sun ray should remain. At 1.0 s the sun, the ghosts and the frame center lie on one straight line. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-129"></a>

## 129 Motion Blur

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Fast / High contrast
- **Use cases**　Product showcase / Action highlight / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/129.mp4) · [HTML](atlas.en.html#entry-129)

- **In this clip**　Both fans share geometry and speed. The right fan accumulates 19 exposure samples before the stationary screws are drawn.
- **Source**　[optics.js](studio/optics.js) · `python3 studio/make.py 129 --output out`
- **Reference scene**　Two cast-aluminum fan ducts share one cabinet. The rolled blade edges on the left remain distinct. At the same rotational speed on the right, a longer exposure stretches the blades into arcs while stationary screws stay sharp.
- **Uses or shot design**　Exposure trails follow the direction of movement, giving fast action greater continuity.
- **Visual intent**　Hold the two impellers at the same speed. Viewers can compare the sharply defined blades on the left with the exposure streaks following their direction of rotation on the right. The housing stays fixed as a reference.
- **Implementation**　Sample several subframes across each frame’s shutter interval, or use a velocity buffer.
- **Timing and parameters**　Start with a 180° shutter. Sample 8 evenly spaced impeller poses over half a frame interval and average their colors. The stationary housing needs only a single draw.
- **Troubleshooting**　If the whole wheel looks foggy, compare trail lengths at the rim and hub. The outer rim should leave longer trails while stationary screws and lettering on the housing remain sharp.
- **Playback check**　Stationary objects stay sharp. Sampling must stop at a cut so the two shots never blend into the same frame.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Motion Blur. Reference scene: Two cast-aluminum fan ducts share one cabinet. The rolled blade edges on the left remain distinct. At the same rotational speed on the right, a longer exposure stretches the blades into arcs while stationary screws stay sharp.
Implementation: Sample several subframes across each frame’s shutter interval, or use a velocity buffer.
Timing: Start with a 180° shutter. Sample 8 evenly spaced impeller poses over half a frame interval and average their colors. The stationary housing needs only a single draw.
Review: Stationary objects stay sharp. Sampling must stop at a cut so the two shots never blend into the same frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-130"></a>

## 130 Volumetric Light Shafts

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Spatial depth / Dreamlike
- **Use cases**　Product showcase / Atmospheric background / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/130.mp4) · [HTML](atlas.en.html#entry-130)

- **In this clip**　A ray from the lamp to each sample tests for the hanging moon, cutting a shadow through the haze and onto the stage.
- **Source**　[optics.js](studio/optics.js) · `python3 studio/make.py 130 --output out`
- **Reference scene**　In a hazy old theater, an overhead beam falls from the rigging to the stage. A descending prop moon blocks part of the beam, casting a dark wedge all the way to the pool of light.
- **Uses or shot design**　A visible shaft of light crosses fog and is interrupted by a solid object.
- **Visual intent**　Use stage haze to reveal the cone of the overhead light. A suspended sign cuts off part of the beam, and the gap from the sign's silhouette follows the light path into the space behind it.
- **Implementation**　Use volumetric scattering or a cheaper depth-aware light shaft. Update it with the light and its occluders.
- **Timing and parameters**　Show the entire cone for about 0.5 seconds, then move the hanging tag across its axis over 1 second. Attenuate the beam where the tag blocks light and retain a small penumbra at the edge of the shadow wedge.
- **Troubleshooting**　If the sign looks pasted on top of lit fog, extend its shadow into the haze behind it. Pause halfway through its crossing. Lines from the light to the two sides of the sign should describe the edges of the dark wedge.
- **Playback check**　When the object blocks the source, the corresponding part of the beam visibly darkens.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Volumetric Light Shafts. Reference scene: In a hazy old theater, an overhead beam falls from the rigging to the stage. A descending prop moon blocks part of the beam, casting a dark wedge all the way to the pool of light.
Implementation: Use volumetric scattering or a cheaper depth-aware light shaft. Update it with the light and its occluders.
Timing: Show the entire cone for about 0.5 seconds, then move the hanging tag across its axis over 1 second. Attenuate the beam where the tag blocks light and retain a small penumbra at the edge of the shadow wedge.
Review: When the object blocks the source, the corresponding part of the beam visibly darkens. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-131"></a>

## 131 Reflection and Refraction Distortion

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Spatial depth
- **Use cases**　Product showcase / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/131.mp4) · [HTML](atlas.en.html#entry-131)

- **In this clip**　Rays are traced per pixel through air, glass (index 1.5) and water (1.333), with a glass of 4 cm outer radius and 13.5 cm height and the wall 12.5 cm behind its axis. A cylinder of water inverts only sideways, so the fish mirrors and looks about twice as wide while its height barely changes; 40 samples per frame give antialiasing, depth of field and motion blur.
- **Source**　[films/131/film.js](studio/films/131/film.js) · `node guide/kit/kit.mjs render studio/films/131 --force`
- **Reference scene**　A school of painted goldfish swims left across a cobalt tile wall, and an empty drinking glass on a wooden counter stands right in front of one of them. A brass tap fills the glass, and the fish behind it turns to face right, from the bottom up, as the water rises.
- **Uses or shot design**　Water or glass bends the view of its surroundings, and reflected highlights change with the viewing angle.
- **Visual intent**　The viewer first sees every fish heading the same way, then watches the one behind the glass flip from the bottom up and understands that the water is bending the view. At half full, the top and bottom of one fish point in opposite directions.
- **Implementation**　In a fragment shader, intersect the cylinder and water surface analytically, split off reflection by Fresnel and continue along the Snell refraction, with a canvas-painted backdrop on a fixed plane. The backdrop must sit beyond the water cylinder's focal length, about twice the inner radius, to mirror, and a few same-facing objects beside it make the reversal obvious.
- **Timing and parameters**　The tap opens at 0.45 s and water reaches the bottom at 0.83 s; the level climbs from 1.1 to 10.7 cm between 0.82 and 4.6 s, slowing from 2.3 to 3.0 s as it crosses the fish. The tap shuts at 4.42 s, drops fall at 4.82 and 5.78 s, three bubbles rise after 5 s, and the camera drifts sideways and pushes in throughout.
- **Troubleshooting**　If no mirrored image appears, the backdrop is probably too close to the glass; if the enlarged fish spills past the rim, paint it narrower. A steep camera lets the elliptical water surface hide the split, so keep the camera only a few degrees above the water.
- **Playback check**　Pause at 2.3 s and confirm the two halves of the fish face opposite ways, with grout lines and painted waves steady outside the glass and displaced inside it. At the end, compare the fish in the glass with the school around it.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Reflection and Refraction Distortion. Reference scene: A school of painted goldfish swims left across a cobalt tile wall, and an empty drinking glass on a wooden counter stands right in front of one of them. A brass tap fills the glass, and the fish behind it turns to face right, from the bottom up, as the water rises.
Implementation: In a fragment shader, intersect the cylinder and water surface analytically, split off reflection by Fresnel and continue along the Snell refraction, with a canvas-painted backdrop on a fixed plane. The backdrop must sit beyond the water cylinder's focal length, about twice the inner radius, to mirror, and a few same-facing objects beside it make the reversal obvious.
Timing: The tap opens at 0.45 s and water reaches the bottom at 0.83 s; the level climbs from 1.1 to 10.7 cm between 0.82 and 4.6 s, slowing from 2.3 to 3.0 s as it crosses the fish. The tap shuts at 4.42 s, drops fall at 4.82 and 5.78 s, three bubbles rise after 5 s, and the camera drifts sideways and pushes in throughout.
Review: Pause at 2.3 s and confirm the two halves of the fish face opposite ways, with grout lines and painted waves steady outside the glass and displaced inside it. At the end, compare the fish in the glass with the school around it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-132"></a>

## 132 Color Grade Transitions and LUT Blending

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Tutorial / Atmospheric background / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/132.mp4) · [HTML](atlas.en.html#entry-132)

- **In this clip**　The scene is drawn to a canvas every frame and a shader picks a curve per pixel: left of the line it gets an S-shaped contrast curve, teal shadows, warm highlights and more saturation; right of it, low contrast and low saturation. The 5×5×5 color dots in the corner run through the same formulas and travel from the flat positions to the graded ones.
- **Source**　[films/132/film.js](studio/films/132/film.js) · `node guide/kit/kit.mjs render studio/films/132 --force`
- **Reference scene**　A Mediterranean doorway at noon: white plaster, a blue plank door, magenta bougainvillea, pots of geraniums and an orange cat dozing on the step. The whole picture starts out grey until a white line wipes across and turns it into a sunny day.
- **Uses or shot design**　A single shot transitions between two color moods.
- **Visual intent**　The viewer sees a lifeless picture, watches it come alive as the line passes, then gets a side-by-side as the line returns halfway. The dots spreading from a tight cluster to the corners of the cube show that grading moves colors to new places.
- **Implementation**　Write the flat look and the graded look as two pure functions shared by the picture and the color cube, drive the divider position with a function of time, and compare each pixel's x with it in the shader. Derive the flat version by lowering saturation and lifting blacks instead of drawing a second set of art.
- **Timing and parameters**　The wipe starts at 0.7 s and fills the frame at 2.35 s; from 3.55 to 4.3 s the line returns to the middle, holds until 4.95 s for comparison and finishes at 5.55 s. The cat raises its head at 2.7 s and yawns from 3.45 to 4.25 s while petals keep falling.
- **Troubleshooting**　If the grade looks fluorescent, ease back the contrast curve and saturation; if the difference is hard to see, check that the flat version really lifts the blacks. Park the divider across the subject, not across empty wall.
- **Playback check**　Pause at 4.6 s and confirm that both sides show the same door and flowers differing only in color, and that the spread of the dots and the percentage follow the line.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Color Grade Transitions and LUT Blending. Reference scene: A Mediterranean doorway at noon: white plaster, a blue plank door, magenta bougainvillea, pots of geraniums and an orange cat dozing on the step. The whole picture starts out grey until a white line wipes across and turns it into a sunny day.
Implementation: Write the flat look and the graded look as two pure functions shared by the picture and the color cube, drive the divider position with a function of time, and compare each pixel's x with it in the shader. Derive the flat version by lowering saturation and lifting blacks instead of drawing a second set of art.
Timing: The wipe starts at 0.7 s and fills the frame at 2.35 s; from 3.55 to 4.3 s the line returns to the middle, holds until 4.95 s for comparison and finishes at 5.55 s. The cat raises its head at 2.7 s and yawns from 3.45 to 4.25 s while petals keep falling.
Review: Pause at 4.6 s and confirm that both sides show the same door and flowers differing only in color, and that the spread of the dots and the percentage follow the line. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-133"></a>

## 133 Color Channel Separation

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Showy / Sudden
- **Use cases**　Opening / Transition / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/133.mp4) · [HTML](atlas.en.html#entry-133)

- **In this clip**　Gong, frame and mallet are ray-marched 3D shapes, with a raised boss, two ridges and hammer marks on the face, a ripple that runs across it and a backward swing after each strike. In post, green stays put while red and blue are sampled with opposite radial offsets around the impact point plus a small sideways shift, holding briefly and then oscillating out.
- **Source**　[films/133/film.js](studio/films/133/film.js) · `node guide/kit/kit.mjs render studio/films/133 --force`
- **Reference scene**　A bronze gong hangs on red cords in a black lacquer frame against a pure white studio, and a red-headed mallet swings in from the right. At the moment of impact the colors of the whole picture split apart and snap back; the second, bigger swing splits them much further.
- **Uses or shot design**　Separated colored edges, often red and cyan, appear along contours to punctuate a brief impact.
- **Visual intent**　The viewer first reads a heavy object clearly, then sees the clang as a visible shock. The colors drifting apart and settling again stand in for the aftershock.
- **Implementation**　Render the clean frame to a float texture, then sample red and blue at offset coordinates and green at the original one; make the offset a function of time since impact: a few frames of hold, times exponential decay and a cosine rebound. Let it grow with distance from the impact so outer edges show distinct layers.
- **Timing and parameters**　The mallet winds up until 0.62 s and strikes at 0.96 s with a peak offset near 46 px that settles in about 0.3 s. A higher swing from 1.5 to 2.36 s lands at 2.75 s with a 92 px peak, camera shake and a small punch-in, back in register after about 0.8 s.
- **Troubleshooting**　If the split is hard to see, the background is too dark or the frame lacks hard edges, so use a light backdrop and give the subject dark outlines. If the screen turns into rainbow mush, the offset is too large or held too long; cut the peak frames first.
- **Playback check**　Compare 0.9 s with 1.0 s: before the hit all three channels line up, and on impact the black frame shows three differently colored edges. After 3.5 s the picture should be clean again.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Color Channel Separation. Reference scene: A bronze gong hangs on red cords in a black lacquer frame against a pure white studio, and a red-headed mallet swings in from the right. At the moment of impact the colors of the whole picture split apart and snap back; the second, bigger swing splits them much further.
Implementation: Render the clean frame to a float texture, then sample red and blue at offset coordinates and green at the original one; make the offset a function of time since impact: a few frames of hold, times exponential decay and a cosine rebound. Let it grow with distance from the impact so outer edges show distinct layers.
Timing: The mallet winds up until 0.62 s and strikes at 0.96 s with a peak offset near 46 px that settles in about 0.3 s. A higher swing from 1.5 to 2.36 s lands at 2.75 s with a 92 px peak, camera shake and a small punch-in, back in register after about 0.8 s.
Review: Compare 0.9 s with 1.0 s: before the hit all three channels line up, and on impact the black frame shows three differently colored edges. After 3.5 s the picture should be clean again. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-134"></a>

## 134 Scanlines and CRT Displays

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Rhythmic
- **Use cases**　Opening / Narrative shot / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 174 frames · silent · [MP4](media/134.mp4) · [HTML](atlas.en.html#entry-134)

- **In this clip**　The set and room are a ray-marched 3D scene, and the screen samples a program canvas redrawn every frame, rebuilt as 150 lines of 190 red-green-blue groups. Brightness decays exponentially with the time since the scan beam passed each line, and in the close-up the newest line is drawn from left to right.
- **Source**　[films/134/film.js](studio/films/134/film.js) · `node guide/kit/kit.mjs render studio/films/134 --force`
- **Reference scene**　An orange vintage picture-tube television sits on a cream counter against a peach wall, next to a mint mug and a potted cactus. A knob turns, a hot-air balloon program appears, the camera pushes in until every phosphor stripe is visible, then pulls back as the set is switched off.
- **Uses or shot design**　Horizontal scanning, phosphor persistence, and slight screen curvature recreate an old display.
- **Visual intent**　A familiar power-on turns into a discovery: up close the picture is rows of tiny colored bars that a single beam keeps repainting. The last glowing dot recalls how old sets switched off.
- **Implementation**　In the screen shader split the coordinates into lines and color stripes, sample the picture once per group and leave dark gaps between stripes; get persistence from the fractional part of beam phase minus line position, followed by exponential decay. Drive power on and off with time functions for the picture's half width and half height, widening to a line before opening vertically.
- **Timing and parameters**　The knob turns at 0.62 s, the line appears by 0.8 s and the picture fills the tube at 1.2 s. The camera pushes in from 2.05 to 3.55 s, holds until 4.75 s as the scan sweeps down, and is back by 5.95 s; at 6.2 s the picture collapses to a line and then a dot with afterglow.
- **Troubleshooting**　If the wide shot shows heavy moiré, use fewer lines or more antialiasing samples; if the picture looks dim, raise emission to make up for the dark gaps. If the close-up loses the subject, push in less and keep a curved outline in frame.
- **Playback check**　Pause at 3.8 s and confirm red, green and blue stripes, dark gaps between lines and a bright-to-dim scan boundary are all visible; at 6.5 s only a glowing dot should remain.

**Adaptable production prompt**

~~~text
Create a 174-frame shot at 24 fps (1280 × 720) using Scanlines and CRT Displays. Reference scene: An orange vintage picture-tube television sits on a cream counter against a peach wall, next to a mint mug and a potted cactus. A knob turns, a hot-air balloon program appears, the camera pushes in until every phosphor stripe is visible, then pulls back as the set is switched off.
Implementation: In the screen shader split the coordinates into lines and color stripes, sample the picture once per group and leave dark gaps between stripes; get persistence from the fractional part of beam phase minus line position, followed by exponential decay. Drive power on and off with time functions for the picture's half width and half height, widening to a line before opening vertically.
Timing: The knob turns at 0.62 s, the line appears by 0.8 s and the picture fills the tube at 1.2 s. The camera pushes in from 2.05 to 3.55 s, holds until 4.75 s as the scan sweeps down, and is back by 5.95 s; at 6.2 s the picture collapses to a line and then a dot with afterglow.
Review: Pause at 3.8 s and confirm red, green and blue stripes, dark gaps between lines and a bright-to-dim scan boundary are all visible; at 6.5 s only a glowing dot should remain. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-135"></a>

## 135 Signal Tearing and Block Glitches

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Showy / Sudden / Shaky
- **Use cases**　Transition / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/135.mp4) · [HTML](atlas.en.html#entry-135)

- **In this clip**　A clean broadcast frame with clock and score is drawn first. During the fault a frozen frame sits underneath while 96 px macroblocks randomly take old pixels, new pixels, enlarged mosaic or flat color, the old ball is dragged along its velocity and shifted bands are added; the picture rolls just before recovery. The ball follows ballistic motion with bounces and the net is a simulated rope mesh.
- **Source**　[films/135/film.js](studio/films/135/film.js) · `node guide/kit/kit.mjs render studio/films/135 --force`
- **Reference scene**　A live broadcast from a court with a mustard brick wall: Red leads 42 to 41 with about a second left, and a buzzer shot arcs toward the rim. The picture breaks up just as the ball arrives, and when the signal returns the net is swinging and Blue has 43.
- **Uses or shot design**　Horizontal bands shift locally, color blocks freeze, or scanlines appear displaced.
- **Visual intent**　Get the viewer watching the ball, take the picture away at the decisive instant, then answer with a swinging net and a flipping score. The glitch is the turning point of the story rather than decoration.
- **Implementation**　Keep two offscreen canvases, the current frame and the frame at signal loss, and hash a time tick with each block index to decide which one it shows and how far it shifts. Cut bands with drawImage, offset them and wrap the ends; with randomness tied only to tick and index, any frame can be reproduced.
- **Timing and parameters**　A few bands slip at 1.56 s, heavy block corruption starts at 1.82 s, the roll comes at 2.62 s and the signal returns at 2.75 s; the score flips at 2.95 s and a brief aftershock hits at 4.2 s. The ball crosses the rim at 1.9 s, hidden by the fault.
- **Troubleshooting**　If it looks like stickers flying around, the blocks are changing every frame; update about 12 times a second and cluster the damaged blocks. If viewers cannot tell what happened, strengthen cause and effect with a zeroed clock, a swinging net and a score that flashes and grows.
- **Playback check**　Pause at 1.7 s for shifted bands and at 2.3 s for the frozen ball and blocks; comparing 1.5 s with 3.0 s, the score, clock and ball position should all have changed.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Signal Tearing and Block Glitches. Reference scene: A live broadcast from a court with a mustard brick wall: Red leads 42 to 41 with about a second left, and a buzzer shot arcs toward the rim. The picture breaks up just as the ball arrives, and when the signal returns the net is swinging and Blue has 43.
Implementation: Keep two offscreen canvases, the current frame and the frame at signal loss, and hash a time tick with each block index to decide which one it shows and how far it shifts. Cut bands with drawImage, offset them and wrap the ends; with randomness tied only to tick and index, any frame can be reproduced.
Timing: A few bands slip at 1.56 s, heavy block corruption starts at 1.82 s, the roll comes at 2.62 s and the signal returns at 2.75 s; the score flips at 2.95 s and a brief aftershock hits at 4.2 s. The ball crosses the rim at 1.9 s, hidden by the fault.
Review: Pause at 1.7 s for shifted bands and at 2.3 s for the frozen ball and blocks; comparing 1.5 s with 3.0 s, the score, clock and ball position should all have changed. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-136"></a>

## 136 Film Grain and Gate Weave

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Shaky
- **Use cases**　Narrative shot / Atmospheric background / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/136.mp4) · [HTML](atlas.en.html#entry-136)

- **In this clip**　Station and train are a ray-marched 3D scene rendered in color, then toned to sepia in a shader that keeps only reds and ambers, with per-frame grain and flicker. The film layer with its sprocket holes and frame bar moves as one while the gate is drawn on top and never moves; dust, hair and scratches are randomized by frame number.
- **Source**　[films/136/film.js](studio/films/136/film.js) · `node guide/kit/kit.mjs render studio/films/136 --force`
- **Reference scene**　In a sepia film with hand-tinted red, three passengers in tall hats wait on a platform while a steam locomotive approaches, stops and vents white steam. A screwed-down metal film gate frames the picture, with lit sprocket holes showing in slots on both sides.
- **Uses or shot design**　Grain and a slight weave within the frame evoke physical film stock.
- **Visual intent**　The viewer first accepts an old projection, then at the slip sees the film itself: the picture splits in two, showing that images sit one frame after another on a strip. The fixed gate gives the weave a reference.
- **Implementation**　Offset picture, frame bar and sprocket holes together as one strip, using slow noise plus a small per-frame jump, with a keyframed curve added for the slip; draw the gate as a separate static image last. Seed hash grain with the frame number and weight it toward midtones.
- **Timing and parameters**　The train decelerates into the station from 0 to 5.7 s. The film slips from 2.5 s, the frame bar sits mid-picture from 2.95 to 3.3 s, snaps back at 3.42 s with two small rebounds; an orange light leak enters on the left from 4 to 5 s and steam vents from 5.3 s.
- **Troubleshooting**　If it reads as whole-screen shake rather than film, the gate is moving too, so keep the outer frame perfectly still. If grain looks like a static texture, check that the seed changes every frame; if the slip is weak, offset more than a third of the picture height.
- **Playback check**　Pause at 3.0 s for the black frame bar across the screen with picture above and below; between any two frames the metal plate and screws stay put while the image shifts a few pixels and the grain differs.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Film Grain and Gate Weave. Reference scene: In a sepia film with hand-tinted red, three passengers in tall hats wait on a platform while a steam locomotive approaches, stops and vents white steam. A screwed-down metal film gate frames the picture, with lit sprocket holes showing in slots on both sides.
Implementation: Offset picture, frame bar and sprocket holes together as one strip, using slow noise plus a small per-frame jump, with a keyframed curve added for the slip; draw the gate as a separate static image last. Seed hash grain with the frame number and weight it toward midtones.
Timing: The train decelerates into the station from 0 to 5.7 s. The film slips from 2.5 s, the frame bar sits mid-picture from 2.95 to 3.3 s, snaps back at 3.42 s with two small rebounds; an orange light leak enters on the left from 4 to 5 s and steam vents from 5.3 s.
Review: Pause at 3.0 s for the black frame bar across the screen with picture above and below; between any two frames the metal plate and screws stay put while the image shifts a few pixels and the grain differs. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-137"></a>

## 137 Afterimages and Multiple Exposures

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Fast / Showy
- **Use cases**　Action highlight / Music synchronization / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/137.mp4) · [HTML](atlas.en.html#entry-137)

- **In this clip**　The spring is 40 elliptical rings that transfer one after another from one step to the next, rising into an arch and tilting with the path. Every 0.17 s the whole pose is drawn to its own canvas and composited translucently, flashing when new and fading with age.
- **Source**　[films/137/film.js](studio/films/137/film.js) · `node guide/kit/kit.mjs render studio/films/137 --force`
- **Reference scene**　A rainbow plastic spring walks down a pale turquoise staircase step by step, lit hard from the upper left with its shadow on the wall. Translucent copies of earlier poses stay behind, and at the end the camera pulls back to show four rainbow arches in a chain.
- **Uses or shot design**　Show a moving subject at several points in time within the same frame.
- **Visual intent**　The viewer first reads how a spring tumbles, then notices that each moment of the trip is still on screen, like a long multiple exposure. The final wide view sums up the whole journey.
- **Implementation**　Write the pose as a pure function of hop number and progress, so an afterimage is just the same call at an earlier time. Draw each exposure opaque on an offscreen canvas and fade it as a whole so its own lines do not add up, and skip resting moments so copies do not pile into a solid.
- **Timing and parameters**　Hops start at 0.3, 1.42, 2.48 and 3.52 s, each about a second long with a small wobble on landing, and exposures run from 0.5 to 4.5 s. The camera moves from following to the full view between 4.45 and 5.45 s, ending at 6 s.
- **Troubleshooting**　If the frame turns to mush, space the exposures further apart or lower their opacity; if order is unclear, make new ones brighter and old ones fainter. If the subject blends into its trail, give it dark outlines and highlights and keep the copies as thin single strokes.
- **Playback check**　At 2.95 s one solid spring is arching with faint copies of the previous hop to its left; at 5.6 s you should be able to count four arches and one resting spring.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Afterimages and Multiple Exposures. Reference scene: A rainbow plastic spring walks down a pale turquoise staircase step by step, lit hard from the upper left with its shadow on the wall. Translucent copies of earlier poses stay behind, and at the end the camera pulls back to show four rainbow arches in a chain.
Implementation: Write the pose as a pure function of hop number and progress, so an afterimage is just the same call at an earlier time. Draw each exposure opaque on an offscreen canvas and fade it as a whole so its own lines do not add up, and skip resting moments so copies do not pile into a solid.
Timing: Hops start at 0.3, 1.42, 2.48 and 3.52 s, each about a second long with a small wobble on landing, and exposures run from 0.5 to 4.5 s. The camera moves from following to the full view between 4.45 and 5.45 s, ending at 6 s.
Review: At 2.95 s one solid spring is arching with faint copies of the previous hop to its left; at 5.6 s you should be able to count four arches and one resting spring. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-138"></a>

## 138 Posterization and Contour Lines

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　High contrast / Layered reveal
- **Use cases**　Opening / Ending / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/138.mp4) · [HTML](atlas.en.html#entry-138)

- **In this clip**　The robot is a ray-marched 3D object with extra passes for normal, depth and material id. A post shader maps luminance to five inks, ink, teal, vermilion, mustard and cream, with halftone dots at the transitions, and draws dark contours where id, normal or depth jumps between neighboring pixels.
- **Source**　[films/138/film.js](studio/films/138/film.js) · `node guide/kit/kit.mjs render studio/films/138 --force`
- **Reference scene**　A silver-blue wind-up tin robot stands against a vermilion paper backdrop, its key turning and arms swinging. A screen-printing squeegee sweeps from left to right and leaves a five-color poster behind it.
- **Uses or shot design**　The picture resolves into poster-like color blocks or outlined comic-book forms.
- **Visual intent**　The viewer sees a solid glossy toy, then sees it flattened into a few colors and a black outline. As the light moves, the color boundaries move with it, showing they come from the shading.
- **Implementation**　Split luminance at fixed thresholds and replace each band with a chosen color, giving red and yellow parts their own ramps by material id. For contours compare ids, normals and depth on two rings of neighbors and mix in ink by the share that differ; on the floor compare ids only.
- **Timing and parameters**　The squeegee crosses from 0.95 to 2.65 s and five swatches pop up from 2.4 s. After 3 s the key light swings around the robot, the head turns twice, from 3.0 to 3.6 and 4.4 to 5.0 s, and the clip ends at 6 s.
- **Troubleshooting**　Heavy black lines on the distant floor mean the depth threshold treats a grazing surface as an edge, so skip depth tests there. If the subject merges with the background, give the background its own ramp and keep the subject off that color. If bands look speckled, blur luminance slightly first.
- **Playback check**　At 1.8 s the two sides of the squeegee should show the same robot in two styles with matching outlines; between 3.8 and 4.4 s the color blocks on the body should shift with the light.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Posterization and Contour Lines. Reference scene: A silver-blue wind-up tin robot stands against a vermilion paper backdrop, its key turning and arms swinging. A screen-printing squeegee sweeps from left to right and leaves a five-color poster behind it.
Implementation: Split luminance at fixed thresholds and replace each band with a chosen color, giving red and yellow parts their own ramps by material id. For contours compare ids, normals and depth on two rings of neighbors and mix in ink by the share that differ; on the floor compare ids only.
Timing: The squeegee crosses from 0.95 to 2.65 s and five swatches pop up from 2.4 s. After 3 s the key light swings around the robot, the head turns twice, from 3.0 to 3.6 and 4.4 to 5.0 s, and the clip ends at 6 s.
Review: At 1.8 s the two sides of the squeegee should show the same robot in two styles with matching outlines; between 3.8 and 4.4 s the color blocks on the body should shift with the light. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-139"></a>

## 139 Point-Tracked Labels

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Focused / Lifelike
- **Use cases**　Captions / Product showcase / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/139.mp4) · [HTML](atlas.en.html#entry-139)

- **In this clip**　Counter, plates and sushi are a ray-marched 3D scene. For each frame seven samples of a material id buffer around the target measure how much the teapot covers it; when visible the plate center is projected to screen, when hidden it is extrapolated from the last screen velocity, then eased back over a few frames. The price is illustrative.
- **Source**　[films/139/film.js](studio/films/139/film.js) · `node guide/kit/kit.mjs render studio/films/139 --force`
- **Reference scene**　A small sushi bar with a curved conveyor, paper lanterns and a saffron curtain, with a teapot, cup and soy bottle in front. A teal box locks onto a salmon plate, its price tag follows along, and tracking is briefly lost behind the teapot.
- **Uses or shot design**　Attach a sticker, arrow, or effect to a tracked feature in live-action footage.
- **Visual intent**　Show that the tag belongs to one plate rather than floating over the picture. Losing and regaining it shows that tracking keeps judging: it guesses when blind and corrects when it sees again.
- **Implementation**　Project the tracked point with the same camera parameters used for rendering and scale the box by the projection factor. Read the rendered id buffer for occlusion instead of hard-coding times, and compute the whole track once at load so any frame can be drawn directly.
- **Timing and parameters**　The box closes in from 0.5 s and the tag pops up at 0.95 s; around 2.8 s the teapot hides the plate and the box turns into a yellow dashed one, and near 3.7 s it locks again with a ring flash. Plates move at constant speed until 6 s.
- **Troubleshooting**　A constant offset usually means the projection camera differs from the render camera or the vertical axis is flipped. If reacquiring jumps, ease toward the true position over a few frames; if the occlusion flag flickers, sample more points and use the ratio.
- **Playback check**　At 1.8 s the crosshair should sit on the plate center; at 3.4 s the box should be dashed with changed tag text; at 4.1 s it should be back on the salmon plate rather than a neighbor.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Point-Tracked Labels. Reference scene: A small sushi bar with a curved conveyor, paper lanterns and a saffron curtain, with a teapot, cup and soy bottle in front. A teal box locks onto a salmon plate, its price tag follows along, and tracking is briefly lost behind the teapot.
Implementation: Project the tracked point with the same camera parameters used for rendering and scale the box by the projection factor. Read the rendered id buffer for occlusion instead of hard-coding times, and compute the whole track once at load so any frame can be drawn directly.
Timing: The box closes in from 0.5 s and the tag pops up at 0.95 s; around 2.8 s the teapot hides the plate and the box turns into a yellow dashed one, and near 3.7 s it locks again with a ring flash. Plates move at constant speed until 6 s.
Review: At 1.8 s the crosshair should sit on the plate center; at 3.4 s the box should be dashed with changed tag text; at 4.1 s it should be back on the salmon plate rather than a neighbor. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-140"></a>

## 140 Four-Corner Planar Replacement

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Lifelike / Spatial depth
- **Use cases**　Product showcase / Map tour / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/140.mp4) · [HTML](atlas.en.html#entry-140)

- **In this clip**　Four corners map the visitor guide into the angled sign. A post and its hanging rope pass in front.
- **Source**　[composite.js](studio/composite.js) · `python3 studio/make.py 140 --output out`
- **Reference scene**　A guide map is inserted into a museum display filmed at an angle. Its lettering and routes foreshorten with all four edges. A nearby guidepost passes in front of the screen during the camera's sideways move.
- **Uses or shot design**　A replacement screen image, poster, or floor advertisement changes perspective with the underlying plane.
- **Visual intent**　Fit the new guide map to all four edges of the angled display and let its lines foreshorten with the screen. A foreground signpost must still pass in front of the map.
- **Implementation**　Track four corners or more coplanar features. Estimate a homography and warp the inserted graphic to the plane.
- **Timing and parameters**　Use a consistent winding order for the four corners. Solve the homography each frame and crop the map inside the frame. Composite the pointer’s separate occlusion layer last, starting with a 1 px edge feather.
- **Troubleshooting**　If the image slides over the bezel, check each tracking point against the same inner frame and overlay a temporary test grid. Horizontal lines should follow the screen edge, and the inserted image must leave the foreground post's outline intact.
- **Playback check**　The four corners and straight lines align. A hand crossing the screen still appears in front of the replacement.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Four-Corner Planar Replacement. Reference scene: A guide map is inserted into a museum display filmed at an angle. Its lettering and routes foreshorten with all four edges. A nearby guidepost passes in front of the screen during the camera's sideways move.
Implementation: Track four corners or more coplanar features. Estimate a homography and warp the inserted graphic to the plane.
Timing: Use a consistent winding order for the four corners. Solve the homography each frame and crop the map inside the frame. Composite the pointer’s separate occlusion layer last, starting with a 1 px edge feather.
Review: The four corners and straight lines align. A hand crossing the screen still appears in front of the replacement. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-141"></a>

## 141 3D Camera Matchmoving

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Spatial depth / Lifelike / High contrast
- **Use cases**　Product showcase / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/141.mp4) · [HTML](atlas.en.html#entry-141)

- **In this clip**　The roof, the city and the rocket are ray-marched frame by frame through one virtual camera, with a low sun casting every shadow the same way. Forty-three fixed 3D points are projected each frame as tracking boxes and locators, and they go dark when the rocket hides them. The wipe renders a second plate without the rocket from the same camera and overlays a wireframe built from the same dimensions.
- **Source**　[films/141/film.js](studio/films/141/film.js) · `node guide/kit/kit.mjs render studio/films/141 --force`
- **Reference scene**　A rooftop at dusk, filmed by a handheld camera circling the empty deck. Tracking points grab paving joints, wall corners and distant towers, a ground grid spreads from the origin, and a small red-and-white rocket lands on three solved foot rings. A wipe reveals the empty roof with a wireframe on the left and the final shot on the right, then an orange cat peeks out of the porthole.
- **Uses or shot design**　A virtual object appears grounded in the filmed scene, with parallax consistent with the camera move.
- **Visual intent**　Small boxes seize corners across the roof, leaving long trails up close and barely moving far away. A grid and three axes settle onto the ground, the rocket comes down, and its feet stay planted inside their rings however the camera circles or shakes.
- **Implementation**　Solve the camera for every frame and the ground plane from static features, then set the origin, scale and up direction. Place the virtual object only in that solved space, render it through the per-frame camera, and match sun direction, contact shadows and foreground occlusion. Use a wipe to compare the plate plus wireframe with the final composite.
- **Timing and parameters**　Seven seconds. Tracking points pop in from 0.06 to 1.2 s. From 1.2 to 2.15 s they become 3D locators while a grid at 1.2 m tile spacing grows to a 10.5 m radius. The rocket decelerates from 17 m between 1.55 and 3.45 s, then settles on its legs as the camera jolts and a dust ring rolls out. The wipe enters, holds half a second and retreats between 4.45 and 6.02 s, and the cat appears at 6.1 s. The camera swings from −25° to 19° while closing from 17 m to 13.3 m.
- **Troubleshooting**　If the object seems to skate, first check that the grid lines stay on the same paving joints in every frame, and fix the camera before touching the shadow. Tracking marks, grid, object and wireframe must share one set of camera values, including handheld shake and the landing jolt. Keep both sides of the wipe at the same exposure or they look like two different shots.
- **Playback check**　Compare 2.0, 3.6 and 6.8 s: each locator should stay on its corner, and after touchdown all three feet should stay inside their rings. At 5.3 s the wireframe should line up with the rendered hull and feet.

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using 3D Camera Matchmoving. Reference scene: A rooftop at dusk, filmed by a handheld camera circling the empty deck. Tracking points grab paving joints, wall corners and distant towers, a ground grid spreads from the origin, and a small red-and-white rocket lands on three solved foot rings. A wipe reveals the empty roof with a wireframe on the left and the final shot on the right, then an orange cat peeks out of the porthole.
Implementation: Solve the camera for every frame and the ground plane from static features, then set the origin, scale and up direction. Place the virtual object only in that solved space, render it through the per-frame camera, and match sun direction, contact shadows and foreground occlusion. Use a wipe to compare the plate plus wireframe with the final composite.
Timing: Seven seconds. Tracking points pop in from 0.06 to 1.2 s. From 1.2 to 2.15 s they become 3D locators while a grid at 1.2 m tile spacing grows to a 10.5 m radius. The rocket decelerates from 17 m between 1.55 and 3.45 s, then settles on its legs as the camera jolts and a dust ring rolls out. The wipe enters, holds half a second and retreats between 4.45 and 6.02 s, and the cat appears at 6.1 s. The camera swings from −25° to 19° while closing from 17 m to 13.3 m.
Review: Compare 2.0, 3.6 and 6.8 s: each locator should stay on its corner, and after touchdown all three feet should stay inside their rings. At 5.3 s the wireframe should line up with the rendered hull and feet. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-142"></a>

## 142 Green-Screen Keying and Despill

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Lifelike / High contrast
- **Use cases**　Talking heads and interviews / Narrative shot / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 151 frames · silent · [MP4](media/142.mp4) · [HTML](atlas.en.html#entry-142)

- **In this clip**　Every pixel is keyed from the green-screen frame: the matte keeps fine filaments semi-transparent and despill leaves the head clean white.
- **Source**　[films/142/film.js](studio/films/142/film.js) · `node guide/kit/kit.mjs render studio/films/142 --force`
- **Reference scene**　A dandelion clock on a green screen wipes to its matte, then into a sunny meadow; a loupe shows the green fringe being removed before a gust carries the seeds away.
- **Uses or shot design**　Isolate a person against a colored screen and place them over a new background.
- **Visual intent**　Hair and translucent edges are the hard part of keying, so inspect the matte first and then the fringe over the new background.
- **Implementation**　Alpha comes from the green excess G−max(R,B) relative to a clean plate; background colour is subtracted from soft edges, then green is capped at red and blue with luminance restored.
- **Timing and parameters**　Matte wipe at 0.6 s, background swap at 2.05 s, despill loupe at 3.05 s, wind at 4.05 s.
- **Troubleshooting**　The leaves and stem are green themselves, so anything below half the plate's green excess is treated as solid.
- **Playback check**　Leaves and stem should be solid white in the matte and filaments grey; no green should remain on the edges after compositing.

**Adaptable production prompt**

~~~text
Create a 151-frame shot at 24 fps (1280 × 720) using Green-Screen Keying and Despill. Reference scene: A dandelion clock on a green screen wipes to its matte, then into a sunny meadow; a loupe shows the green fringe being removed before a gust carries the seeds away.
Implementation: Alpha comes from the green excess G−max(R,B) relative to a clean plate; background colour is subtracted from soft edges, then green is capped at red and blue with luminance restored.
Timing: Matte wipe at 0.6 s, background swap at 2.05 s, despill loupe at 3.05 s, wind at 4.05 s.
Review: Leaves and stem should be solid white in the matte and filaments grey; no green should remain on the edges after compositing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-143"></a>

## 143 Rotoscoping and Holdout Mattes

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Spatial depth / High contrast
- **Use cases**　Captions / Narrative shot / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 163 frames · silent · [MP4](media/143.mp4) · [HTML](atlas.en.html#entry-143)

- **In this clip**　Points trace the boom, stick and bucket into a matte that cuts the balloon layer, leaving it visible through the gaps beside the hydraulic rams.
- **Source**　[films/143/film.js](studio/films/143/film.js) · `node guide/kit/kit.mjs render studio/films/143 --force`
- **Reference scene**　A yellow excavator digs under an overcast sky; a striped hot-air balloon first sits on top of its arm, then drops behind it once the outline is traced.
- **Uses or shot design**　A moving foreground object correctly hides part of a composited layer as it passes.
- **Visual intent**　To place an element behind a moving foreground, that foreground has to be traced frame by frame and used as the occluder.
- **Implementation**　Outline points are projected every frame into polygons and thick ram strokes, accumulated four times across the shutter for motion blur, then subtracted from the balloon.
- **Timing and parameters**　Points land from 1.25 to 2.7 s, the matte spreads along the arm at 2.95 s, the bucket bites at 4.4 s and lifts at 5.2 s.
- **Troubleshooting**　The matte includes both side faces and the rounded ram ends, otherwise balloon colour leaks along the edges.
- **Playback check**　Gaps should show what is behind, no balloon fringe on bucket or rams, and the matte must not lag during fast moves.

**Adaptable production prompt**

~~~text
Create a 163-frame shot at 24 fps (1280 × 720) using Rotoscoping and Holdout Mattes. Reference scene: A yellow excavator digs under an overcast sky; a striped hot-air balloon first sits on top of its arm, then drops behind it once the outline is traced.
Implementation: Outline points are projected every frame into polygons and thick ram strokes, accumulated four times across the shutter for motion blur, then subtracted from the balloon.
Timing: Points land from 1.25 to 2.7 s, the matte spreads along the arm at 2.95 s, the bucket bites at 4.4 s and lifts at 5.2 s.
Review: Gaps should show what is behind, no balloon fringe on bucket or rams, and the matte must not lag during fast moves. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-144"></a>

## 144 Object Removal and Clean Plates

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Lifelike / High contrast
- **Use cases**　Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/144.mp4) · [HTML](atlas.en.html#entry-144)

- **In this clip**　A single push-in moves the marked tower, bolts and clean plate together on both sides of the removal boundary.
- **Source**　[composite.js](studio/composite.js) · `python3 studio/make.py 144 --output out`
- **Reference scene**　An orange temporary marker with bolts obscures part of a launch tower. A removal pass advances from one side, reconnecting the tower structure, sky, and pipes beneath it. They enlarge together with the camera move.
- **Uses or shot design**　Remove unwanted markers or obstructions while following the original camera move.
- **Visual intent**　After removing the temporary orange marker, extend the launch site's beams, wall texture, or sky continuously from the original photograph. The repair should enlarge with the rest of the image during the gentle push-in.
- **Implementation**　Register adjacent frames of an authorized plate, or use a clean plate to fill the area. Match grain and exposure.
- **Timing and parameters**　Build the patch in source-plate coordinates and apply the same camera push to both. At 640 px wide, extend the patch edge 2–4 px beyond the mark for blending.
- **Troubleshooting**　If the removed sign leaves a sliding blur, align the clean plate to straight lines in the ground or crossbeams, then feather through areas of low texture. Follow the same line frame by frame and check that it continues through the patch.
- **Playback check**　The patched region preserves continuous texture, parallax, and brightness as the camera moves.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Object Removal and Clean Plates. Reference scene: An orange temporary marker with bolts obscures part of a launch tower. A removal pass advances from one side, reconnecting the tower structure, sky, and pipes beneath it. They enlarge together with the camera move.
Implementation: Register adjacent frames of an authorized plate, or use a clean plate to fill the area. Match grain and exposure.
Timing: Build the patch in source-plate coordinates and apply the same camera push to both. At 640 px wide, extend the patch edge 2–4 px beyond the mark for blending.
Review: The patched region preserves continuous texture, parallax, and brightness as the camera moves. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-145"></a>

## 145 Stabilization and Reframing

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Motion
- **Perceptual effect**　Shaky / High contrast
- **Use cases**　Action highlight / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/145.mp4) · [HTML](atlas.en.html#entry-145)

- **In this clip**　Both views use one crop and scale. The right view cancels most of the injected shake while the traces record displacement.
- **Source**　[composite.js](studio/composite.js) · `python3 studio/make.py 145 --output out`
- **Reference scene**　The same photographer appears in two nearly equal-width windows. The left view jumps with the handheld camera. The right compensates for that shake, and the photographer's eye stays against the viewfinder.
- **Uses or shot design**　Suppress high-frequency handheld shake or keep a subject centered when adapting landscape footage to portrait.
- **Visual intent**　Give the two views of the same photographer a similar field of view. Even as the left image jolts, the eye and camera viewfinder should stay steady within the composition on the right.
- **Implementation**　Estimate the global transform and smooth the resulting path. Track the subject separately and limit crop-window speed.
- **Timing and parameters**　Feed the same artificial shake into both views. On the right, cancel the deviation from the smoothed path. Start with a 0.3-second smoothing window and use the largest displacement to set one consistent crop.
- **Troubleshooting**　If the right-hand edges seem to breathe as the image resizes, use a fixed crop for the whole shot and revisit the frame of greatest displacement. On playback, the frame should show no empty edges and the face should keep the same size through the shake.
- **Playback check**　The result should show no black borders or sudden changes of heading, and deliberate camera pans should remain intact.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Stabilization and Reframing. Reference scene: The same photographer appears in two nearly equal-width windows. The left view jumps with the handheld camera. The right compensates for that shake, and the photographer's eye stays against the viewfinder.
Implementation: Estimate the global transform and smooth the resulting path. Track the subject separately and limit crop-window speed.
Timing: Feed the same artificial shake into both views. On the right, cancel the deviation from the smoothed path. Start with a 0.3-second smoothing window and use the largest displacement to set one consistent crop.
Review: The result should show no black borders or sudden changes of heading, and deliberate camera pans should remain intact. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-146"></a>

## 146 Waveforms and Oscilloscope Traces

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Rhythmic / Shaky
- **Use cases**　Data explanation / Talking heads and interviews / Music synchronization
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 132 frames · audio · [MP4](media/146.mp4) · [HTML](atlas.en.html#entry-146)

- **In this clip**　A rising zero crossing anchors a 20 ms window of the original waveform alongside an estimate of pitch.
- **Source**　[music.js](studio/music.js) · `python3 studio/make.py 146 --output out`
- **Reference scene**　Three pitches in the original sound form peaks of different densities on an analog oscilloscope's amber-green screen. The trace begins on a zero crossing in the same direction each time, while the filament and scale remain fixed.
- **Uses or shot design**　Show an actual waveform or stereo trace in sync with the audio.
- **Visual intent**　Let viewers count the different numbers of peaks produced by different pitches across the same screen width. The trace's vertical amplitude represents loudness, and the central baseline remains still.
- **Implementation**　Read the current audio window. Draw the min/max range in each horizontal pixel bin, or plot one audio channel against the other.
- **Timing and parameters**　Take a fixed window of about 20 ms and map it uniformly along the horizontal axis. Trigger on a zero crossing of the same slope. Keep the time scale unchanged as pitch changes.
- **Troubleshooting**　If the trace runs sideways or high frequencies look like a thick rope, stabilize the trigger and then shorten the time window. The higher pitch should show more cycles across the same width, and silence should return the trace to the baseline.
- **Playback check**　The trace settles during quiet passages. A wide time window should still preserve short peaks.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Waveforms and Oscilloscope Traces. Reference scene: Three pitches in the original sound form peaks of different densities on an analog oscilloscope's amber-green screen. The trace begins on a zero crossing in the same direction each time, while the filament and scale remain fixed.
Implementation: Read the current audio window. Draw the min/max range in each horizontal pixel bin, or plot one audio channel against the other.
Timing: Take a fixed window of about 20 ms and map it uniformly along the horizontal axis. Trigger on a zero crossing of the same slope. Keep the time scale unchanged as pitch changes.
Review: The trace settles during quiet passages. A wide time window should still preserve short peaks. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-147"></a>

## 147 Spectrum Displays and Frequency-Band Lights

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Showy / Rhythmic
- **Use cases**　Data explanation / Atmospheric background / Music synchronization
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 138 frames · audio · [MP4](media/147.mp4) · [HTML](atlas.en.html#entry-147)

- **In this clip**　A windowed spectrum feeds 30 logarithmic bands. The lights respond quickly to attacks and fade more slowly.
- **Source**　[music.js](studio/music.js) · `python3 studio/make.py 147 --output out`
- **Reference scene**　Thirty columns of glass lamps form a spectrum wall in a black box. Bass notes light the amber end, midrange notes the green center, and high notes the blue end. All three bands appear during the ensemble passage.
- **Uses or shot design**　Use low, middle, and high frequencies to drive separate bands, lights, or regions of the image.
- **Visual intent**　Let low, middle, and high notes light their corresponding parts of the array. When the parts sound together, all three regions should light, making each part identifiable by its frequency band.
- **Implementation**　Estimate energy with a short-time Fourier transform or mel filter bank. Apply logarithmic mapping and a release envelope.
- **Timing and parameters**　Place band boundaries around the pitches in the sample. Try a 40 ms analysis window and a 10 ms hop. Let the light columns rise quickly and fall over 0.1–0.2 seconds.
- **Troubleshooting**　If all three regions always move together, check the frequency-to-column mapping and reduce display gain for stray energy. The main bright region should move with the pitch in single-note passages, and the three regions should coincide only in the ensemble.
- **Playback check**　Bass leaves room in the display range for other bands, and silence produces a steady reading.

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using Spectrum Displays and Frequency-Band Lights. Reference scene: Thirty columns of glass lamps form a spectrum wall in a black box. Bass notes light the amber end, midrange notes the green center, and high notes the blue end. All three bands appear during the ensemble passage.
Implementation: Estimate energy with a short-time Fourier transform or mel filter bank. Apply logarithmic mapping and a release envelope.
Timing: Place band boundaries around the pitches in the sample. Try a 40 ms analysis window and a 10 ms hop. Let the light columns rise quickly and fall over 0.1–0.2 seconds.
Review: Bass leaves room in the display range for other bands, and silence produces a steady reading. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-148"></a>

## 148 Amplitude Envelope Control

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Rhythmic / Smooth
- **Use cases**　Talking heads and interviews / Music synchronization
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 134 frames · audio · [MP4](media/148.mp4) · [HTML](atlas.en.html#entry-148)
- **English captions**　[WebVTT](media/captions/148.en.vtt)

- **In this clip**　An asymmetric volume envelope drives the flame and surrounding glow inside the bamboo frame.
- **Source**　[music.js](studio/music.js) · `python3 studio/make.py 148 --output out`
- **Reference scene**　A bamboo-framed paper lantern hangs before a latticed window at night. Its warm halo expands as the announcer speaks more forcefully. When the voice subsides, the quiet central light and thin bamboo strips become visible again.
- **Uses or shot design**　A subject grows, glows, or pulses with the intensity of speech.
- **Visual intent**　Let the paper lantern's halo rise and fall with the actual soft–loud–soft delivery while its central light stays steady. The halo size should show the relative vocal intensity.
- **Implementation**　Calculate windowed RMS, set attack, release and noise threshold, and map the result into a bounded range.
- **Timing and parameters**　Start with a 30 ms RMS window, a 40 ms attack and a 150 ms release. Map the actual loudness range of the recording to the halo radius.
- **Troubleshooting**　If every consonant makes the lamp jump, lengthen the release and compress the highest peaks. Listen all the way through: the second phrase should sustain a larger halo, and gaps in speech should let it shrink gradually.
- **Playback check**　Plosives keep the graphic within the frame, and audible breaths do not cause repeated false triggers.

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Amplitude Envelope Control. Reference scene: A bamboo-framed paper lantern hangs before a latticed window at night. Its warm halo expands as the announcer speaks more forcefully. When the voice subsides, the quiet central light and thin bamboo strips become visible again.
Implementation: Calculate windowed RMS, set attack, release and noise threshold, and map the result into a bounded range.
Timing: Start with a 30 ms RMS window, a 40 ms attack and a 150 ms release. Map the actual loudness range of the recording to the halo radius.
Review: Plosives keep the graphic within the frame, and audible breaths do not cause repeated false triggers. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-149"></a>

## 149 Downbeat Triggers and Onset Flashes

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Sudden / Rhythmic
- **Use cases**　Opening / Music synchronization
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 132 frames · audio · [MP4](media/149.mp4) · [HTML](atlas.en.html#entry-149)

- **In this clip**　Eight onsets in the original track drive two sticks and separate center and rim ripples. The decays produce no extra strikes.
- **Source**　[music.js](studio/music.js) · `python3 studio/make.py 149 --output out`
- **Reference scene**　A frame drum rests on an old wooden platform in an overhead shot. Each drumbeat or rim strike sends out ripples from its impact point. The sustained decay produces no additional rings.
- **Uses or shot design**　Place a cut, flash, or graphic impact on a drumbeat.
- **Visual intent**　Give each drum onset one new ring. As the drum decays, let the existing ring continue expanding and trigger the beat indicator only once.
- **Implementation**　Extract candidate onsets or beats offline. Verify them by listening, save timestamps and use short envelopes to trigger events.
- **Timing and parameters**　Trigger from the original track’s onset timestamps. Expand and fade each ring over about 0.35 seconds. Start with a 60 ms retrigger guard and adjust it against the closest pair of genuine hits.
- **Troubleshooting**　If one drum decay produces several rings, keep only the strongest onset near each peak in spectral change. Compare each audible strike with each new ring. Their count and order should match.
- **Playback check**　Strong accents should coincide with what the listener hears. Leave enough visual restraint that every beat need not produce a distracting change.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Downbeat Triggers and Onset Flashes. Reference scene: A frame drum rests on an old wooden platform in an overhead shot. Each drumbeat or rim strike sends out ripples from its impact point. The sustained decay produces no additional rings.
Implementation: Extract candidate onsets or beats offline. Verify them by listening, save timestamps and use short envelopes to trigger events.
Timing: Trigger from the original track’s onset timestamps. Expand and fade each ring over about 0.35 seconds. Start with a 60 ms retrigger guard and adjust it against the closest pair of genuine hits.
Review: Strong accents should coincide with what the listener hears. Leave enough visual restraint that every beat need not produce a distracting change. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-150"></a>

## 150 Semantic Keyword Triggers

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Focused / Layered reveal
- **Use cases**　Tutorial / Map tour / Talking heads and interviews
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 144 frames · audio · [MP4](media/150.mp4) · [HTML](atlas.en.html#entry-150)
- **English captions**　[WebVTT](media/captions/150.en.vtt)

- **In this clip**　Three spoken cues advance the two routes and the station stamp. The meeting point lights only when both lines arrive.
- **Source**　[music.js](studio/music.js) · `python3 studio/make.py 150 --output out`
- **Reference scene**　On a paper map of a valley, a blue northern route and vermilion southern route advance with the spoken announcement. The main station marker at their meeting point lights only when the narrator says “junction.”
- **Uses or shot design**　Connect routes when the narrator says “junction,” or highlight a label when its component is named.
- **Visual intent**　Trigger the corresponding map element on each of the terms “north route,” “south route,” and “junction.” Attention should move from an individual line to the place where the lines meet, timed to the words the viewer hears.
- **Implementation**　Use a corrected word-level timing table. Map each word ID to a visual event and convert its onset to an output frame.
- **Timing and parameters**　Use the actual onset of each of the three cues. Illuminate the route in its direction of travel over about 0.35 seconds. Light the shared station only on “meet,” keeping both existing routes visible.
- **Troubleshooting**　If the picture gives the answer before the narration, move its cue from the start of the sentence to the onset of the target word. At the end of the second sentence both lines should be visible, with the junction station still awaiting the third sentence.
- **Playback check**　The picture and speech can still be matched phrase by phrase through slower readings, pauses, and edits to the soundtrack.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Semantic Keyword Triggers. Reference scene: On a paper map of a valley, a blue northern route and vermilion southern route advance with the spoken announcement. The main station marker at their meeting point lights only when the narrator says “junction.”
Implementation: Use a corrected word-level timing table. Map each word ID to a visual event and convert its onset to an output frame.
Timing: Use the actual onset of each of the three cues. Illuminate the route in its direction of travel over about 0.35 seconds. Light the shared station only on “meet,” keeping both existing routes visible.
Review: The picture and speech can still be matched phrase by phrase through slower readings, pauses, and edits to the soundtrack. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-151"></a>

## 151 Musical Section Cues and Energy Buildup

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Rhythmic / High impact / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 180 frames · audio · [MP4](media/151.mp4) · [HTML](atlas.en.html#entry-151)

- **In this clip**　One cue sheet drives both the soundtrack and the picture: each nozzle reads its on switch and jet height over time, and about 300,000 droplets follow parabolas computed from the frame time. Water and wet paving reflect the lights while a single take pulls back twice.
- **Source**　[films/151/film.js](studio/films/151/film.js) · `node guide/kit/kit.mjs render studio/films/151 --force`
- **Reference scene**　In an old town square at blue hour, a child in a yellow raincoat tosses a coin into a fountain and the solo raises a single golden jet. The bass spreads a ring of crimson arches, then the drums set off blue jets and searchlights around the whole basin, peaking on the last hit.
- **Uses or shot design**　Increase the scale of the space, the number of layers, or the particle display as the verse develops into the chorus.
- **Visual intent**　The eye first catches the coin and one jet rising with the melody, then watches a crimson ring and a wall of blue water join in turn, so the spectacle visibly steps up with each instrument.
- **Implementation**　Write section entries, notes and drum hits into one table that supplies the timing for both sound and picture. Give each part its own emitter group, color and motion. Read height at the current time and the on switch at each droplet's birth time, so water already in the air finishes falling after a nozzle shuts off.
- **Timing and parameters**　Over 7.5 seconds: solo at 0.5 s, bass at 2.5 s filling its ring in about 0.3 s, a 0.4-second hush from 4.08 s, drums at 4.5 s and a final hit at 6.5 s. The solo jet starts near 3 m and follows pitch, the bass ring kicks on every note, outer jets alternate on the kick drum, and the camera takes 0.6 to 0.75 s to pull back at each major entry.
- **Troubleshooting**　If the three sections only seem to get brighter, give each part its own ring and color, keep a ring completely off before its entry, and step the loudness by section without normalizing it flat. If the climax turns into a white mass, lower the brightness of each droplet first.
- **Playback check**　Pause at 1.5, 3.5 and 5.5 s and count one, two, then three or more groups of water. Around 4.4 s both picture and sound should shrink noticeably before the drum hit suddenly opens the scene up.

**Adaptable production prompt**

~~~text
Create a 180-frame shot at 24 fps (1280 × 720) using Musical Section Cues and Energy Buildup. Reference scene: In an old town square at blue hour, a child in a yellow raincoat tosses a coin into a fountain and the solo raises a single golden jet. The bass spreads a ring of crimson arches, then the drums set off blue jets and searchlights around the whole basin, peaking on the last hit.
Implementation: Write section entries, notes and drum hits into one table that supplies the timing for both sound and picture. Give each part its own emitter group, color and motion. Read height at the current time and the on switch at each droplet's birth time, so water already in the air finishes falling after a nozzle shuts off.
Timing: Over 7.5 seconds: solo at 0.5 s, bass at 2.5 s filling its ring in about 0.3 s, a 0.4-second hush from 4.08 s, drums at 4.5 s and a final hit at 6.5 s. The solo jet starts near 3 m and follows pitch, the bass ring kicks on every note, outer jets alternate on the kick drum, and the camera takes 0.6 to 0.75 s to pull back at each major entry.
Review: Pause at 1.5, 3.5 and 5.5 s and count one, two, then three or more groups of water. Around 4.4 s both picture and sound should shrink noticeably before the drum hit suddenly opens the scene up. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-152"></a>

## 152 Multistage Fireworks (Cascading Emitters)

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Showy / Rhythmic / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · audio · [MP4](media/152.mp4) · [HTML](atlas.en.html#entry-152)

- **In this clip**　The main burst and three secondary bursts use timed audio cues. Each cluster starts at a parent branch tip and fades in the river.
- **Source**　[music.js](studio/music.js) · `python3 studio/make.py 152 --output out`
- **Reference scene**　A golden streak rises from a river pier and opens into a willow-shaped main burst. Cyan-white and coral secondary bursts ignite at different heights around its outer tips. Reflections on the river fade with the embers.
- **Uses or shot design**　The source shows lift-off, successive layers opening, and fading embers. This clip places later bursts at the tips of the main branches, creating three beats suited to a festive ending.
- **Visual intent**　Lead the eye from the rising point on the riverbank to the golden main burst. Let the viewer discover cyan-white or coral bursts at the tips of its branches, making the birthplaces of the two generations distinct.
- **Implementation**　Record the frame and position where the ascending spark reaches its apex. Emit the first generation there. Emit the next generation from each branch tip’s position on its trigger frame and assign its own afterglow lifetime.
- **Timing and parameters**　Open the main burst near the apex. Let branch tips ignite about 0.25–0.45 seconds later. Start secondary bursts at one quarter of the main radius, and stagger ember extinction by lifetime.
- **Troubleshooting**　If both generations merge into one large ball, make each secondary cluster inherit its branch tip's position and velocity at the instant of emission and reduce the secondary radius. On its first frame each secondary burst should point back to a golden branch tip.
- **Playback check**　Check frame by frame that each second-generation spark first appears at its corresponding branch tip. At normal speed, the main burst opening and the tips blooming should read as separate events.

Research references · [Douyin video · Multistage fireworks around 67–76 s](https://www.douyin.com/video/7156819904333712647) · [Source and classification review](references/research.en.html#new-152)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Multistage Fireworks (Cascading Emitters). Reference scene: A golden streak rises from a river pier and opens into a willow-shaped main burst. Cyan-white and coral secondary bursts ignite at different heights around its outer tips. Reflections on the river fade with the embers.
Implementation: Record the frame and position where the ascending spark reaches its apex. Emit the first generation there. Emit the next generation from each branch tip’s position on its trigger frame and assign its own afterglow lifetime.
Timing: Open the main burst near the apex. Let branch tips ignite about 0.25–0.45 seconds later. Start secondary bursts at one quarter of the main radius, and stagger ember extinction by lifetime.
Review: Check frame by frame that each second-generation spark first appears at its corresponding branch tip. At normal speed, the main burst opening and the tips blooming should read as separate events. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-153"></a>

## 153 Indexed Palette Cycling

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Rhythmic
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/153.mp4) · [HTML](atlas.en.html#entry-153)

- **In this clip**　The whole picture stores only palette indices. The two fountains are pixel-identical but each uses its own run of six indices. Once switched on, the right run rotates its colors one slot every 3 frames and nothing else changes.
- **Source**　[films/153/film.js](studio/films/153/film.js) · `node guide/kit/kit.mjs render studio/films/153 --force`
- **Reference scene**　In a pixel-art pastry shop, two chocolate fountains stand side by side. A finger presses the switch on the right one and chocolate starts pouring down its tiers, then a magnifier slides in to enlarge a few pixels of the curtain.
- **Uses or shot design**　Cycle one indexed image to animate flowing water, a conveyor, or chasing lights in a short pixel-art loop.
- **Visual intent**　The viewer sees one fountain flow while the other stays still, then learns from the swatches and magnifier that no pixel moves: colors are being passed along the index numbers.
- **Implementation**　Store one palette index per pixel and reserve a separate run for the liquid, numbered in the direction of fall. Each frame, derive an offset from the frame number, change only the lookup for that run, and color the whole image from the table. Let the magnifier read the same index image.
- **Timing and parameters**　Over 6 seconds: switch at 0.45 s, then one palette step every 3 frames with an 18-frame cycle. The magnifier slides in at 2 s and holds to the end.
- **Troubleshooting**　If the walls or metal flicker, they share indices with the liquid, so give the liquid its own range. If the liquid seems to climb, reverse the rotation or check that indices increase in the direction of fall.
- **Playback check**　Overlaying frames before and after the switch should show changes only inside the right fountain's liquid. Numbers in the magnifier stay fixed while colors shift one slot every 3 frames and fully repeat after 18.

Research references · [Douyin video · Section 13](https://www.douyin.com/video/7702012321824064881) · [Source and classification review](references/research.en.html#new-153)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Indexed Palette Cycling. Reference scene: In a pixel-art pastry shop, two chocolate fountains stand side by side. A finger presses the switch on the right one and chocolate starts pouring down its tiers, then a magnifier slides in to enlarge a few pixels of the curtain.
Implementation: Store one palette index per pixel and reserve a separate run for the liquid, numbered in the direction of fall. Each frame, derive an offset from the frame number, change only the lookup for that run, and color the whole image from the table. Let the magnifier read the same index image.
Timing: Over 6 seconds: switch at 0.45 s, then one palette step every 3 frames with an 18-frame cycle. The magnifier slides in at 2 s and holds to the end.
Review: Overlaying frames before and after the switch should show changes only inside the right fountain's liquid. Numbers in the magnifier stay fixed while colors shift one slot every 3 frames and fully repeat after 18. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-154"></a>

## 154 Anamorphic Alignment

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Focused / High contrast
- **Use cases**　Opening / Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 149 frames · silent · [MP4](media/154.mp4) · [HTML](atlas.en.html#entry-154)

- **In this clip**　All architecture stays fixed. A depth map is recorded from the alignment viewpoint, and while shading, each surface point is reprojected into that view, where the balloon is drawn as a flat figure and applied only to surfaces that viewpoint can see.
- **Source**　[films/154/film.js](studio/films/154/film.js) · `node guide/kit/kit.mjs render studio/films/154 --force`
- **Reference scene**　In a whitewashed Mediterranean courtyard at noon, random-looking patches of red, yellow and blue paint cover steps, pillars and a beam. As the camera moves to the front, they lock into one huge hot-air balloon, then break apart again.
- **Uses or shot design**　The figure resolves only from a chosen viewpoint. Use it to reveal a title, present a spatial installation, or explain perspective projection.
- **Visual intent**　Scattered color makes the viewer curious, the balloon is recognized the instant it closes, and moving away reveals one picture spread over surfaces at different depths.
- **Implementation**　Choose the alignment camera and use its projection matrix as a projector. Draw the full figure in that 2D frame with distance functions, sample it per surface point and test occlusion against the depth map. Move the real camera along an arc with zero speed at the alignment point.
- **Timing and parameters**　Over 6.2 seconds: start near −18 degrees, reach alignment at 2.75 s, hold about 7 frames, then swing to about +18 degrees. Ease in and out so the approach to closure is slow.
- **Troubleshooting**　Seams at alignment usually come from too small a depth bias or grazing projection, so increase the bias with the viewing angle. If the side view shows little separation, spread the surfaces in depth and put a near pillar across the middle of the figure.
- **Playback check**　On the alignment frame the outline should be one closed line. Scrub a few frames either way and the piece on the near pillar should shift against the back wall in one direction.

Research references · [Douyin video · Section 11](https://www.douyin.com/video/7702012321824064881) · [Source and classification review](references/research.en.html#new-154)

**Adaptable production prompt**

~~~text
Create a 149-frame shot at 24 fps (1280 × 720) using Anamorphic Alignment. Reference scene: In a whitewashed Mediterranean courtyard at noon, random-looking patches of red, yellow and blue paint cover steps, pillars and a beam. As the camera moves to the front, they lock into one huge hot-air balloon, then break apart again.
Implementation: Choose the alignment camera and use its projection matrix as a projector. Draw the full figure in that 2D frame with distance functions, sample it per surface point and test occlusion against the depth map. Move the real camera along an arc with zero speed at the alignment point.
Timing: Over 6.2 seconds: start near −18 degrees, reach alignment at 2.75 s, hold about 7 frames, then swing to about +18 degrees. Ease in and out so the approach to closure is slow.
Review: On the alignment frame the outline should be one closed line. Scrub a few frames either way and the piece on the near pillar should shift against the back wall in one direction. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-155"></a>

## 155 Gesture-Controlled Particle States

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Showy / Layered reveal
- **Use cases**　Product showcase / Tutorial / Opening
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/155.mp4) · [HTML](atlas.en.html#entry-155)

- **In this clip**　The joint trajectory is predefined. Each frame measures thumb-to-index distance and finger spread, uses separate enter and exit thresholds for the pinch and switches only after 3 stable frames. All three target layouts for the 6,000 beads are precomputed.
- **Source**　[films/155/film.js](studio/films/155/film.js) · `node guide/kit/kit.mjs render studio/films/155 --force`
- **Reference scene**　In a mustard-yellow studio, a wooden artist's hand gestures on the right while a tree of glass beads floats on the left. An open palm turns it into a spherical shell, a pinch assembles a mountain-lake photograph and pushes it forward, and release restores the tree.
- **Uses or shot design**　Hand gestures control the particle formation and photo selection in an interactive exhibit or album. This clip composites a hand in the foreground and uses predetermined open-palm, pinch, and release cues to change states.
- **Visual intent**　The viewer sees the hand move and the beads respond, and can read from the joint overlay and distance curve exactly when each switch is triggered.
- **Implementation**　Build a per-frame state sequence and record each switch time. Interpolate every bead from the previous layout to the current one with a slightly staggered start and a curved path, and cross-fade its color toward the matching photo pixel.
- **Timing and parameters**　Over 6 seconds: open palm at 0.8 s with a 0.45-second move to the shell, pinch at 2.55 s with the photo pushing forward in about 0.35 s and holding, release at 4.15 s with about 0.6 s back to the tree.
- **Troubleshooting**　If one pinch triggers repeatedly, widen the gap between enter and exit thresholds and require several frames. If the tree loses its shape after returning, separate its tiers with a clear change in radius.
- **Playback check**　Where the distance curve crosses a threshold, the state label should change exactly once, and replaying the same trajectory should switch on identical frames.

Research references · [Douyin video · Gesture-controlled particle tree](https://www.douyin.com/video/7710044873190180777) · [Source and classification review](references/research.en.html#new-155)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Gesture-Controlled Particle States. Reference scene: In a mustard-yellow studio, a wooden artist's hand gestures on the right while a tree of glass beads floats on the left. An open palm turns it into a spherical shell, a pinch assembles a mountain-lake photograph and pushes it forward, and release restores the tree.
Implementation: Build a per-frame state sequence and record each switch time. Interpolate every bead from the previous layout to the current one with a slightly staggered start and a curved path, and cross-fade its color toward the matching photo pixel.
Timing: Over 6 seconds: open palm at 0.8 s with a 0.45-second move to the shell, pinch at 2.55 s with the photo pushing forward in about 0.35 s and holding, release at 4.15 s with about 0.6 s back to the tree.
Review: Where the distance curve crosses a threshold, the state label should change exactly once, and replaying the same trajectory should switch on identical frames. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-156"></a>

## 156 Surface Snow Accumulation and Shedding

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Lifelike / Layered reveal
- **Use cases**　Tutorial / Narrative shot / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 156 frames · silent · [MP4](media/156.mp4) · [HTML](atlas.en.html#entry-156)

- **In this clip**　Snow depth is stored on a grid in the canopy's own coordinates and the canopy is pre-divided into 48 pieces. At its release time each piece is removed from the cover while a thick slab built from the same grid is launched along the spin direction and turns into crumbs on landing.
- **Source**　[films/156/film.js](studio/films/156/film.js) · `node guide/kit/kit.mjs render studio/films/156 --force`
- **Reference scene**　In an overcast snowy garden, a mittened hand holds a red oil-paper umbrella that slowly turns white under falling snow. A twist of the handle sends a few slabs sliding off the rim first, then large pieces fly away, revealing red paper and gold lines.
- **Uses or shot design**　Store snow depth in the receiving surface's local coordinates. Snow builds up on a stationary object and sheds when the object moves.
- **Visual intent**　The viewer watches the white layer build up, then sees each gap match a flying slab the moment the umbrella turns.
- **Implementation**　Cache depth in surface-local coordinates and rebuild the cover each frame. Shedding only subtracts from the cache. Give each slab the tangential velocity of that point on the canopy at release plus a small outward push.
- **Timing and parameters**　Over 6.5 seconds: stationary accumulation for 2.3 s, twisting from 2.35 s, three slabs slide between 2.52 and 2.8 s, the rest leave between 3 and 4.8 s, then a thin new layer settles.
- **Troubleshooting**　If a clump seems duplicated, check that its release frame leaves a gap in the same place. If gap edges look sawtoothed, snap grid vertices onto the piece boundaries and then warp the whole grid.
- **Playback check**　Around the first release, a red gap of the same shape should appear where the slab was, and snow that stays should rotate with the canopy.

Research references · [Douyin video · Snow accumulating on a surface](https://www.douyin.com/video/7147262147267956008) · [Source and classification review](references/research.en.html#new-156)

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Surface Snow Accumulation and Shedding. Reference scene: In an overcast snowy garden, a mittened hand holds a red oil-paper umbrella that slowly turns white under falling snow. A twist of the handle sends a few slabs sliding off the rim first, then large pieces fly away, revealing red paper and gold lines.
Implementation: Cache depth in surface-local coordinates and rebuild the cover each frame. Shedding only subtracts from the cache. Give each slab the tangential velocity of that point on the canopy at release plus a small outward push.
Timing: Over 6.5 seconds: stationary accumulation for 2.3 s, twisting from 2.35 s, three slabs slide between 2.52 and 2.8 s, the rest leave between 3 and 4.8 s, then a thin new layer settles.
Review: Around the first release, a red gap of the same shape should appear where the slab was, and snow that stays should rotate with the canopy. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-157"></a>

## 157 Ground-Slam Shockwave and Hit Feedback

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　High impact / Sudden / Rhythmic
- **Use cases**　Character performance / Action highlight / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 130 frames · audio · [MP4](media/157.mp4) · [HTML](atlas.en.html#entry-157)

- **In this clip**　Contact times and each object's distance from the impact live in one table. The ring expands at constant speed, each object tips and recovers once when it arrives, and the sound effects read the same times. The slam happens twice.
- **Source**　[films/157/film.js](studio/films/157/film.js) · `node guide/kit/kit.mjs render studio/films/157 --force`
- **Reference scene**　In a morning kitchen, two hands slam a ball of dough onto a walnut board. A ring of flour bursts across the surface and rocks the measuring spoons, pepper mill, milk bottle and bowl of eggs in turn.
- **Uses or shot design**　Link ground contact, shock propagation, and the hit reaction into a readable chain of cause and effect for action shots and ability demonstrations.
- **Visual intent**　The eye sees the dough hit, follows the widening white ring, and watches near things react before far ones, so the shake clearly travels from the impact.
- **Implementation**　Record the contact frame and point, set ring radius to speed times elapsed time, and start each reaction at distance divided by speed, rotating the object about its outer base edge with damping. Draw the same radius in the board shader as a bright flour ring that clears the dust inside it.
- **Timing and parameters**　Over 5.4 seconds: contacts at 0.82 and 3.12 s, a wave of about 3 scene units per second, the pepper mill reacting about 0.5 s later and the far bottle about 0.8 s later, with a short camera shake only on contact.
- **Troubleshooting**　If near and far objects seem to fall together, separate their distances or slow the wave and confirm reactions use distance. If the ring is hard to see, darken the board.
- **Playback check**　No ring should exist on the frame before contact. Pause when the mill is tipped but the ring has not reached the bottle: the bottle should stand perfectly still.

Research references · [Douyin video · “Ground pound,” around 10–20 s](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-157)

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Ground-Slam Shockwave and Hit Feedback. Reference scene: In a morning kitchen, two hands slam a ball of dough onto a walnut board. A ring of flour bursts across the surface and rocks the measuring spoons, pepper mill, milk bottle and bowl of eggs in turn.
Implementation: Record the contact frame and point, set ring radius to speed times elapsed time, and start each reaction at distance divided by speed, rotating the object about its outer base edge with damping. Draw the same radius in the board shader as a bright flour ring that clears the dust inside it.
Timing: Over 5.4 seconds: contacts at 0.82 and 3.12 s, a wave of about 3 scene units per second, the pepper mill reacting about 0.5 s later and the far bottle about 0.8 s later, with a short camera shake only on contact.
Review: No ring should exist on the frame before contact. Pause when the mill is tipped but the ring has not reached the bottle: the bottle should stand perfectly still. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-158"></a>

## 158 Branching Lightning and Electric Arcs

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Showy / Sudden / High contrast
- **Use cases**　Opening / Action highlight / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 125 frames · audio · [MP4](media/158.mp4) · [HTML](atlas.en.html#entry-158)

- **In this clip**　Trunk and branches are generated once from a fixed seed, with every branch rooted at a trunk node. Leader, main stroke, restrike and afterimage all read the same polylines and change only brightness and visible length, while scene colors shift toward cold white during flashes.
- **Source**　[films/158/film.js](studio/films/158/film.js) · `node guide/kit/kit.mjs render studio/films/158 --force`
- **Reference scene**　On a stormy evening, low sun lights a wheat field and a red barn while a forked bolt drops from dark cloud onto the roof rod, spins the weathervane and is followed by a curtain of rain.
- **Uses or shot design**　The branching silhouette is derived from a physical model. A rapid breakdown, decay, and return flash adapt the connected shape to a thunderstorm above snowy peaks.
- **Visual intent**　The eye catches the thin line probing down from the cloud, sees it connect with the roof, then recognizes the same jagged channel on the restrike.
- **Implementation**　Fix both ends of the trunk and displace midpoints recursively, grow branches from chosen nodes at about a third of the width, and drive flash, decay and restrike from per-frame brightness tables that also tint the environment.
- **Timing and parameters**　Over 5.2 seconds: the leader steps down in 11 stages from 0.95 s, the main stroke at 1.5 s holds 2 frames and decays over 5, a one-frame restrike with much dimmer branches follows at 1.92 s, and rain sweeps in from 2.9 s.
- **Troubleshooting**　If it looks like several random white trees, anchor branches to trunk nodes and share one path between flashes. If the arc is weak in daylight, darken the cloud and add a blue-violet glow around the trunk.
- **Playback check**　Overlay the main and restrike frames: the strike point and major bends should coincide. Step through and confirm every branch root touches the trunk.

Research references · [Douyin video · Physical model construction from about 48 s](https://www.douyin.com/video/7671677054781295899) · [Douyin video · Ball and chain lightning in a digital effects list](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-158)

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Branching Lightning and Electric Arcs. Reference scene: On a stormy evening, low sun lights a wheat field and a red barn while a forked bolt drops from dark cloud onto the roof rod, spins the weathervane and is followed by a curtain of rain.
Implementation: Fix both ends of the trunk and displace midpoints recursively, grow branches from chosen nodes at about a third of the width, and drive flash, decay and restrike from per-frame brightness tables that also tint the environment.
Timing: Over 5.2 seconds: the leader steps down in 11 stages from 0.95 s, the main stroke at 1.5 s holds 2 frames and decays over 5, a one-frame restrike with much dimmer branches follows at 1.92 s, and rain sweeps in from 2.9 s.
Review: Overlay the main and restrike frames: the strike point and major bends should coincide. Step through and confirm every branch root touches the trunk. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-159"></a>

## 159 Undulating Particle Surface

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Spatial depth / Smooth / Calm
- **Use cases**　Opening / Atmospheric background / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/159.mp4) · [HTML](atlas.en.html#entry-159)

- **In this clip**　Three traveling waves cross a fixed mesh. Perspective changes the apparent dot size as the colored crests move through it.
- **Source**　[forces.js](studio/forces.js) · `python3 studio/make.py 159 --output out`
- **Reference scene**　A sea of fine points undulates in the night as diagonal crests travel from the distance toward the camera. Each point retains its grid location. Nearby points appear brighter and farther apart.
- **Uses or shot design**　A dense field of points describes a surface in motion, useful for abstract openings and atmospheric backgrounds.
- **Visual intent**　Viewed obliquely, near points should appear bigger and farther apart, distant ones smaller and closer together. A continuous crest crosses the mesh, and viewers can follow adjacent points to trace its direction of travel.
- **Implementation**　Anchor particles to a planar grid. Derive height from position and time, superimpose waves traveling in two different directions, then perspective-project the 3D points.
- **Timing and parameters**　Start with a wavelength of half the grid width and a speed of about half a wavelength per second. Preserve each point’s two planar coordinates and change only its height according to phase.
- **Troubleshooting**　If the points jump like random fireflies, remove independent per-point time noise and reduce wave amplitude. In slow motion the same crest should pass through neighboring columns in order, with the grid's depth relationships still clear.
- **Playback check**　Track a single point and check that its planar coordinates stay fixed. A crest should progress into adjacent columns, and the changing near–far spacing should show depth.

Research references · [Douyin video · Blue and white particle surface around 0–12 s](https://www.douyin.com/video/6797147955993251079) · [Source and classification review](references/research.en.html#new-159)

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Undulating Particle Surface. Reference scene: A sea of fine points undulates in the night as diagonal crests travel from the distance toward the camera. Each point retains its grid location. Nearby points appear brighter and farther apart.
Implementation: Anchor particles to a planar grid. Derive height from position and time, superimpose waves traveling in two different directions, then perspective-project the 3D points.
Timing: Start with a wavelength of half the grid width and a speed of about half a wavelength per second. Preserve each point’s two planar coordinates and change only its height according to phase.
Review: Track a single point and check that its planar coordinates stay fixed. A crest should progress into adjacent columns, and the changing near–far spacing should show depth. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-160"></a>

## 160 Refractive Caustics

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Lifelike
- **Use cases**　Product showcase / Atmospheric background / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/160.mp4) · [HTML](atlas.en.html#entry-160)

- **In this clip**　Three sets of surface slopes redirect light onto the pool floor. Bilinear weights distribute it over stationary tiles and sand.
- **Source**　[waveforms.js](studio/waveforms.js) · `python3 studio/make.py 160 --output out`
- **Reference scene**　Seen from above, slanting light bends through a shallow pool's moving surface and converges into bright lines on turquoise tiles. The light pattern moves while the dark tile joints and grains of sand on the bottom stay fixed.
- **Uses or shot design**　Glass or water refracts incoming light, concentrating transmitted rays into bright patterns on another surface. This can reveal the relationship between material and lighting.
- **Visual intent**　Keep the tiles on the tank floor fixed as a scale reference. Surface waves squeeze bright lines together and pull them apart as the caustics cross the tile joints, revealing where light converges on the floor.
- **Implementation**　Sample rays from the light and refract them using the transparent surface normals and refractive index. Accumulate hit points on the receiver. Use ray density per unit area to estimate caustic brightness.
- **Timing and parameters**　Start with two gentle surface waves about 40° apart. Refract rays according to the local slope and accumulate light on the pool floor. Adjust the depth so a light band travels about half a tile in 1 second.
- **Troubleshooting**　If the pattern looks like a white net sliding over the image, tie brightness to the convergence or divergence of adjacent rays at the floor and preserve the floor texture. Intersections should be brighter on a paused frame. Tile joint positions and widths must remain fixed.
- **Playback check**　The caustic pattern on the receiving surface should move with the refracting object or light source. Regions where rays converge should be brighter. The object's outline and the pattern should remain distinguishable.

Research references · [Douyin video · Section 5, glass caustics](https://www.douyin.com/video/7702012321824064881) · [Source and classification review](references/research.en.html#new-160)

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Refractive Caustics. Reference scene: Seen from above, slanting light bends through a shallow pool's moving surface and converges into bright lines on turquoise tiles. The light pattern moves while the dark tile joints and grains of sand on the bottom stay fixed.
Implementation: Sample rays from the light and refract them using the transparent surface normals and refractive index. Accumulate hit points on the receiver. Use ray density per unit area to estimate caustic brightness.
Timing: Start with two gentle surface waves about 40° apart. Refract rays according to the local slope and accumulate light on the pool floor. Adjust the depth so a light band travels about half a tile in 1 second.
Review: The caustic pattern on the receiving surface should move with the refracting object or light source. Regions where rays converge should be brighter. The object's outline and the pattern should remain distinguishable. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-161"></a>

## 161 Infinite Zoom Loop

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Opening / Transition / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/161.mp4) · [HTML](atlas.en.html#entry-161)

- **In this clip**　A single fragment shader raymarches one room. When a ray passes through the hole in the back wall, its position is scaled up threefold about a fixed point and marching continues in the same room. The camera closes on that point by a factor of 3 every five seconds, and each room's cat runs on loop progress minus room depth.
- **Source**　[films/161/film.js](studio/films/161/film.js) · `node guide/kit/kit.mjs render studio/films/161 --force`
- **Reference scene**　A candlelit room seen from mouse height. An arched hole is gnawed into a blue flowered wall, and through it lies the same room, with another beyond. A mouse carrying cheese runs for the hole while a ginger cat swipes from a round window, misses, and grabs again. As the mouse slips through, the next cat opens its eyes.
- **Uses or shot design**　Let motifs at neighboring scales take over from one another for a continuous inward push. This works for looping backgrounds and for moving from an overview into a detail.
- **Visual intent**　The chase reads first: glowing eyes, a paw, a mouse looking back. Then the viewer notices that the hole leads into the very same room and realizes the mouse will never get out.
- **Implementation**　Build one self-similar unit and recurse by transforming coordinates at the opening instead of stacking shrunken images. Shrink the camera's offset from the fixed point exponentially by the same ratio. Drive animation and lighting only from local coordinates or progress minus depth, and keep the lead character periodic in zoom-relative coordinates.
- **Timing and parameters**　Five seconds, 120 frames, a 3x zoom, no repeated end frame. The paw rises with its pads showing from 0 to 1.1 s and slams at 1.23 s as the mouse leaps and looks back. A second grab misses at 1.65–1.9 s, the mouse passes through the wall at about 2.4 s, and the next cat wakes and leans out at 3.65–3.95 s.
- **Troubleshooting**　A pop at the loop point usually means a color, fog value or light is tied to a particular level; make it continuous in depth minus progress. If a line of brightness shows on the floor in the doorway, carry the previous room's doorway light into the next room at the right scale and cover the joint with a threshold.
- **Playback check**　Play two loops and look for the join. Freeze at 0.7 s and count the rooms. At 1.23 s the paw, the leap, the dust and the camera shake should all land together.

Research references · [Douyin video · Section 3, infinite zoom and seamless looping](https://www.douyin.com/video/7702012321824064881) · [Source and classification review](references/research.en.html#new-161)

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Infinite Zoom Loop. Reference scene: A candlelit room seen from mouse height. An arched hole is gnawed into a blue flowered wall, and through it lies the same room, with another beyond. A mouse carrying cheese runs for the hole while a ginger cat swipes from a round window, misses, and grabs again. As the mouse slips through, the next cat opens its eyes.
Implementation: Build one self-similar unit and recurse by transforming coordinates at the opening instead of stacking shrunken images. Shrink the camera's offset from the fixed point exponentially by the same ratio. Drive animation and lighting only from local coordinates or progress minus depth, and keep the lead character periodic in zoom-relative coordinates.
Timing: Five seconds, 120 frames, a 3x zoom, no repeated end frame. The paw rises with its pads showing from 0 to 1.1 s and slams at 1.23 s as the mouse leaps and looks back. A second grab misses at 1.65–1.9 s, the mouse passes through the wall at about 2.4 s, and the next cat wakes and leans out at 3.65–3.95 s.
Review: Play two loops and look for the join. Freeze at 0.7 s and count the rooms. At 1.23 s the paw, the leap, the dust and the camera shake should all land together. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-162"></a>

## 162 Funnel Vortex

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　High impact / Spatial depth
- **Use cases**　Narrative shot / Action highlight / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/162.mp4) · [HTML](atlas.en.html#entry-162)

- **In this clip**　Some 2,300 leaf sprites are projected in perspective on a canvas. Each has its own lift-off time, target height, orbit radius factor and angular speed, and its position is computed directly from time. Leaf shadows form a separate layer on the grass, while dust and thin air streaks outline the funnel.
- **Source**　[films/162/film.js](studio/films/162/film.js) · `node guide/kit/kit.mjs render studio/films/162 --force`
- **Reference scene**　Noon in an autumn backyard, with a fresh pile of maple leaves, a rake and a straw hat beside it. A small whirlwind drifts in from the left, flips the hat off, twists the leaves into a funnel and knocks the rake over. When the wind dies, leaves and hat fall back to the lawn.
- **Uses or shot design**　Send dust, mist, or burning particles up and around a vertical axis. The wide top and narrow base can suggest a tornado or a fire whirl.
- **Visual intent**　A tidy pile suddenly stands up: narrow below, wide above and climbing, then it all comes showering down.
- **Implementation**　Give the funnel a radius that varies with height. Let each particle approach its own target height exponentially, take the radius at that height as its distance from the axis, and accumulate its angle at its own speed. When the wind stops, fling it along the tangent and let it fall with drag. Reuse prerendered sprites for color and lighting steps.
- **Timing and parameters**　Six seconds. The dust swirl approaches during the first second. Lift-off starts at the top of the pile at 1 s and every leaf is airborne by 2.4 s. Outer leaves circle in about 1.5 s and inner ones in about 0.6 s. The wind stops at 4.3 s and the fall begins with offsets under 0.25 s.
- **Troubleshooting**　If the funnel spins like a solid drill, give heights and radii different angular speeds and stagger lift-off. If leaves clump into mush, shrink them, widen the lighting steps and average five subframes.
- **Playback check**　Follow one yellow leaf: it should turn, rise and move away from the axis at once. The foot of the funnel stays put while the mouth opens over time, and fallen leaves stop moving once they land.

Research references · [Douyin video · The opening montage lists “fire tornado” around 5–9 s](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-162)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Funnel Vortex. Reference scene: Noon in an autumn backyard, with a fresh pile of maple leaves, a rake and a straw hat beside it. A small whirlwind drifts in from the left, flips the hat off, twists the leaves into a funnel and knocks the rake over. When the wind dies, leaves and hat fall back to the lawn.
Implementation: Give the funnel a radius that varies with height. Let each particle approach its own target height exponentially, take the radius at that height as its distance from the axis, and accumulate its angle at its own speed. When the wind stops, fling it along the tangent and let it fall with drag. Reuse prerendered sprites for color and lighting steps.
Timing: Six seconds. The dust swirl approaches during the first second. Lift-off starts at the top of the pile at 1 s and every leaf is airborne by 2.4 s. Outer leaves circle in about 1.5 s and inner ones in about 0.6 s. The wind stops at 4.3 s and the fall begins with offsets under 0.25 s.
Review: Follow one yellow leaf: it should turn, rise and move away from the axis at once. The foot of the funnel stays put while the mouth opens over time, and fallen leaves stop moving once they land. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-163"></a>

## 163 Surface Ripples and Wave Superposition

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Calm / Lifelike
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/163.mp4) · [HTML](atlas.en.html#entry-163)

- **In this clip**　A fragment shader adds two signed analytic wave heights, then derives refraction, caustics, surface reflection and shading from the combined slope. Lemons and boats are distance fields floating on top, casting shadows on the pool floor.
- **Source**　[films/163/film.js](studio/films/163/film.js) · `node guide/kit/kit.mjs render studio/films/163 --force`
- **Reference scene**　A shallow white-tiled pool in midsummer with a white and a red paper boat. Two lemons drop in one after the other, each sending out rings. The two wave trains overlap, rocking the white boat while the red one barely moves.
- **Uses or shot design**　The source contents list ripples. This clip starts two wave sources at different times and lets them act together to show how waves superimpose when they meet.
- **Visual intent**　Show clean rings around each centre first, then places in the overlap where waves grow and places where they flatten, with one boat marking each kind of spot.
- **Implementation**　Wave height equals amplitude times a sine of the phase, times an arrival front and a time decay, divided by a distance term; add both sources. Find strong and weak points before placing the boats. Caustics come from the area change given by second derivatives, with a slightly different factor per colour channel.
- **Timing and parameters**　Six seconds. The impacts land at 0.55 and 1.39 s, exactly two periods apart, so the sources are in phase. Wavelength is 0.5, period 0.42 s and source spacing about 2.6 wavelengths. After 2.5 s both trains cover the viewing area while the camera eases closer.
- **Troubleshooting**　If every crossing turns brighter, look for an absolute value applied to a single wave. If the boats behave alike, move them so their path differences sit near a whole wavelength and near one and a half.
- **Playback check**　The first ring arrives later the farther you are from its impact. Motion is strongest near the perpendicular bisector, and both trains keep travelling after passing through each other.

Research references · [Douyin video · The contents list “ripples” around 5–9 s](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-163)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Surface Ripples and Wave Superposition. Reference scene: A shallow white-tiled pool in midsummer with a white and a red paper boat. Two lemons drop in one after the other, each sending out rings. The two wave trains overlap, rocking the white boat while the red one barely moves.
Implementation: Wave height equals amplitude times a sine of the phase, times an arrival front and a time decay, divided by a distance term; add both sources. Find strong and weak points before placing the boats. Caustics come from the area change given by second derivatives, with a slightly different factor per colour channel.
Timing: Six seconds. The impacts land at 0.55 and 1.39 s, exactly two periods apart, so the sources are in phase. Wavelength is 0.5, period 0.42 s and source spacing about 2.6 wavelengths. After 2.5 s both trains cover the viewing area while the camera eases closer.
Review: The first ring arrives later the farther you are from its impact. Motion is strongest near the perpendicular bisector, and both trains keep travelling after passing through each other. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-164"></a>

## 164 Fourier Epicycle Drawing

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Layered reveal / Rhythmic
- **Use cases**　Tutorial / Data explanation
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 156 frames · silent · [MP4](media/164.mp4) · [HTML](atlas.en.html#entry-164)

- **In this clip**　The teapot outline is resampled by arc length and turned into complex Fourier coefficients, keeping the 44 largest. Each frame a canvas computes every joint from time and draws the arms, orbit circles, sauce line and shadows.
- **Source**　[films/164/film.js](studio/films/164/film.js) · `node guide/kit/kit.mjs render studio/films/164 --force`
- **Reference scene**　A white frosted cake sits on a bright marble counter. A brass stand turns its gears while a chain of linked arms carries a piping bag, drawing a teapot in raspberry sauce in one stroke. The arms swing away and a raspberry drops onto the lid as its knob.
- **Uses or shot design**　The source contents include Fourier mathematics. This example uses rotating vectors to explain how circular motions can combine to trace a periodic contour.
- **Visual intent**　The eye travels from the fixed centre through big and small arms to the nozzle and sees stacked circular motion draw a shape anyone recognises.
- **Implementation**　Sample 512 points along the outline. Use the constant term as the fixed centre and add the other terms tip to tail, largest first. Precompute 1,440 points of the same sum for the sauce line and cut it at the current progress, so the line always ends at the nozzle. Stack five strokes for a rounded, glossy bead.
- **Timing and parameters**　6.5 seconds. The nozzle lands at 0.45 s and completes one loop by 5.15 s, easing briefly at both ends. The arms lift away over the next 0.8 s and the raspberry drops at 6.05 s. The camera slowly pushes in toward the drawing.
- **Troubleshooting**　If the outline is unreadable, keep more terms or add control points at the corners. If the arms turn into a knot, draw orbit circles for the six largest only and scale each arm's thickness with its amplitude.
- **Playback check**　Neighbouring arms stay joined head to tail and the nozzle stays on the newest sauce. After one loop the line returns to the tip of the spout with no extra straight segment.

Research references · [Douyin video · The contents list “Fourier math” around 9 s](https://www.douyin.com/video/7704147125357055272) · [Source and classification review](references/research.en.html#new-164)

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Fourier Epicycle Drawing. Reference scene: A white frosted cake sits on a bright marble counter. A brass stand turns its gears while a chain of linked arms carries a piping bag, drawing a teapot in raspberry sauce in one stroke. The arms swing away and a raspberry drops onto the lid as its knob.
Implementation: Sample 512 points along the outline. Use the constant term as the fixed centre and add the other terms tip to tail, largest first. Precompute 1,440 points of the same sum for the sauce line and cut it at the current progress, so the line always ends at the nozzle. Stack five strokes for a rounded, glossy bead.
Timing: 6.5 seconds. The nozzle lands at 0.45 s and completes one loop by 5.15 s, easing briefly at both ends. The arms lift away over the next 0.8 s and the raspberry drops at 6.05 s. The camera slowly pushes in toward the drawing.
Review: Neighbouring arms stay joined head to tail and the nozzle stays on the newest sauce. After one loop the line returns to the tip of the spout with no extra straight segment. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-165"></a>

## 165 Glitter and Microflake Highlights

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Showy / Dreamlike / High contrast
- **Use cases**　Product showcase / Atmospheric background / Opening
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/165.mp4) · [HTML](atlas.en.html#entry-165)

- **In this clip**　Mica flakes have fixed orientations. Moving light picks out individual glints in the enamel beside sapphire insets.
- **Source**　[waveforms.js](studio/waveforms.js) · `python3 studio/make.py 165 --output out`
- **Reference scene**　An enamel moth rests on dark blue velvet. Gold rims and sapphire insets stay fixed as moving light makes the mica in the two pairs of wings sparkle.
- **Uses or shot design**　Slightly differently oriented reflective flakes produce distinct glints as the angle changes, as in gold powder or sequins.
- **Visual intent**　Fix the ornament’s outline and the position of every flake. Let a rotating incident light pick out differently oriented flakes in succession so the surface sparkles while the material stays solid.
- **Implementation**　Assign a stable normal to each stationary flake. As the light or camera moves, evaluate the highlight against the light/view half-vector. Use roughness to control how long each flake stays bright.
- **Timing and parameters**　Fix the flake normals and random seed, then sweep the light through 45° in about 2 seconds. Adjust the specular lobe width so a readable sparkle usually lasts 2–4 frames.
- **Troubleshooting**　If the sparkle resembles flickering screen noise, stop the light and check that the bright spots also stop. Rotate it slowly: one group should dim as another brightens, and no stray sparkles should appear outside the ornament.
- **Playback check**　Bright points should stay fixed while paused. Scrubbing back to the same lighting angle should illuminate the same flakes, while a change in angle moves the highlights elsewhere.

Research references · [Douyin video · Physical gold powder and pink sequin wings, around 12–41 s](https://www.douyin.com/video/7671677054781295899) · [Source and classification review](references/research.en.html#new-165)

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Glitter and Microflake Highlights. Reference scene: An enamel moth rests on dark blue velvet. Gold rims and sapphire insets stay fixed as moving light makes the mica in the two pairs of wings sparkle.
Implementation: Assign a stable normal to each stationary flake. As the light or camera moves, evaluate the highlight against the light/view half-vector. Use roughness to control how long each flake stays bright.
Timing: Fix the flake normals and random seed, then sweep the light through 45° in about 2 seconds. Adjust the specular lobe width so a readable sparkle usually lasts 2–4 frames.
Review: Bright points should stay fixed while paused. Scrubbing back to the same lighting angle should illuminate the same flakes, while a change in angle moves the highlights elsewhere. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-166"></a>

## 166 Zipper Reveal Transition

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Layered reveal / Playful
- **Use cases**　Transition / Opening / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/166.mp4) · [HTML](atlas.en.html#entry-166)

- **In this clip**　Brass teeth turn with the opening fabric. The moving slider lets the evening alley take over the whole frame.
- **Source**　[waveforms.js](studio/waveforms.js) · `python3 studio/make.py 166 --output out`
- **Reference scene**　A brass zipper slider travels along the teeth of a blue travel bag. The fabric opens on either side to reveal a street at dusk.
- **Uses or shot design**　In a travel-packing sequence, the zipper slider cuts an arc across a bag, revealing a street in the next shot between the two rows of teeth.
- **Visual intent**　Draw attention to the slider and the first three or four teeth that have just separated. The teeth ahead remain interlocked as the street scene grows from a narrow slit to fill the frame.
- **Implementation**　Space the teeth evenly along a curve. Use the slider’s traveled arc length to identify the open segment. Separate its two edges along the local normal and reveal the next shot only in the gap.
- **Timing and parameters**　At 24 fps, try 4 frames to start pulling, 14 for travel and 6 to widen the opening. The gap grows from zero behind the slider and settles with a slight rebound.
- **Troubleshooting**　If it resembles an ordinary directional wipe, inspect the tooth just ahead of the slider. The teeth should remain meshed in front, with the new scene visible only behind it. The shadows on the zipper tape and fabric edges must travel together.

How related techniques differ 069 sweeps a single boundary across the frame. Here the slider pulls two edges apart, unlocking the teeth one by one.

Source evidence The post credits a translated tutorial. Real fabric and a zipper slider appear around 00:14. Arc-length parameterization and deformation of both edges are this guide's implementation choices.

Research references · [Em7 · Translated zipper transition tutorial](https://www.douyin.com/video/7614795336825015558) · [Research and clip evaluation criteria](references/expansion.en.html#new-166)

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Zipper Reveal Transition. Reference scene: A brass zipper slider travels along the teeth of a blue travel bag. The fabric opens on either side to reveal a street at dusk.
Implementation: Space the teeth evenly along a curve. Use the slider’s traveled arc length to identify the open segment. Separate its two edges along the local normal and reveal the next shot only in the gap.
Timing: At 24 fps, try 4 frames to start pulling, 14 for travel and 6 to widen the opening. The gap grows from zero behind the slider and settles with a slight rebound.
Review: If it resembles an ordinary directional wipe, inspect the tooth just ahead of the slider. The teeth should remain meshed in front, with the new scene visible only behind it. The shadows on the zipper tape and fabric edges must travel together. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-167"></a>

## 167 Paper-Tear Transition Along the Grain

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Handmade / Sudden
- **Use cases**　Transition / Opening / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/167.mp4) · [HTML](atlas.en.html#entry-167)

- **In this clip**　Uneven notches, thin backing paper and individual fibers separate along a diagonal tear that pauses partway through.
- **Source**　[reveals.js](studio/reveals.js) · `python3 studio/make.py 167 --output out`
- **Reference scene**　A corner peels away from an old mountaineering poster. Fibers separate along a diagonal tear to reveal a cliff and lighthouse beneath the paper.
- **Uses or shot design**　One corner of an old neighborhood poster lifts, revealing a new photograph along an expanding, irregular edge of torn fibers.
- **Visual intent**　Show the corner being pinched first, then the tear running across the paper under tension. Confine the ragged edge to a narrow strip so the second shot has room to emerge.
- **Implementation**　Generate both sides from one tear contour. Separate the paper thickness, exposed fibers and curling loose flap into layers driven by one tear-progress value.
- **Timing and parameters**　Lift the corner over about 0.15 seconds and pull diagonally for 0.4–0.7 seconds. Start with two or three long fibers and finer notches elsewhere. A brief catch before the final snap gives the pull a tactile rhythm.
- **Troubleshooting**　If the edge resembles moving white sawteeth, anchor the paper texture, narrow the strip of exposed white fibers, and add a curled cast shadow to the piece being pulled away. On a paused frame the two edges should fit back together.

How related techniques differ 072 folds a page while preserving a continuous edge.034 erodes the image with a scalar field. A paper tear leaves two complementary torn edges and a loose piece of paper.

Source evidence The tutorial title explicitly identifies a paper-tear transition. Complementary edges and fixed fibers are the procedural implementation used here.

Research references · [Zhang Bingguozi · Paper-tear transition tutorial](https://www.douyin.com/video/7535806691683454262) · [Research and clip evaluation criteria](references/expansion.en.html#new-167)

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Paper-Tear Transition Along the Grain. Reference scene: A corner peels away from an old mountaineering poster. Fibers separate along a diagonal tear to reveal a cliff and lighthouse beneath the paper.
Implementation: Generate both sides from one tear contour. Separate the paper thickness, exposed fibers and curling loose flap into layers driven by one tear-progress value.
Timing: Lift the corner over about 0.15 seconds and pull diagonally for 0.4–0.7 seconds. Start with two or three long fibers and finer notches elsewhere. A brief catch before the final snap gives the pull a tactile rhythm.
Review: If the edge resembles moving white sawteeth, anchor the paper texture, narrow the strip of exposed white fibers, and add a curled cast shadow to the piece being pulled away. On a paused frame the two edges should fit back together. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-168"></a>

## 168 Film Burn Transition

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Retro / Sudden
- **Use cases**　Transition / Narrative shot / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/168.mp4) · [HTML](atlas.en.html#entry-168)

- **In this clip**　A hot red edge and yellow band surround the blown-out center. The warm audience appears as the flare recedes.
- **Source**　[reveals.js](studio/reveals.js) · `python3 studio/make.py 168 --output out`
- **Reference scene**　A blue-lit concert hall burns red in a patch on the right. Overexposure hides the cut before amber-lit auditorium seats emerge.
- **Uses or shot design**　An archival performance sequence cuts from a dark stage to backstage. One edge reddens first, then irregular overexposure consumes the image.
- **Visual intent**　Expand the bright patch from one heat source. Leave part of the person's silhouette visible slightly longer so the viewer can see which way the burn is consuming the image.
- **Implementation**　Modulate the heat front’s arrival time with low-frequency noise. Grade its edge from dark red through orange-yellow to an overexposed core. Switch shots while local overexposure obscures the cut.
- **Timing and parameters**　At 24 fps, try 3 frames of warming, 5–8 of spread and about 4 of fading light. Keep any full-screen white brief and close to the cut.
- **Troubleshooting**　If the shot looks like a full-screen white flash, lower global exposure and brighten only the advancing heat front. Check frame by frame that corners the burn has yet to reach still show detail from the original shot.

How related techniques differ 128 can overlay a light leak on the existing shot. Here an expanding overexposed area carries the transition into the next shot.

Source evidence The source presents a transition asset. A digitally generated heat front offers a way to build the effect independently.

Research references · [Lai Houqi Ya! · Film light leaks and burn transitions](https://www.douyin.com/video/7490479288811080994) · [Research and clip evaluation criteria](references/expansion.en.html#new-168)

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Film Burn Transition. Reference scene: A blue-lit concert hall burns red in a patch on the right. Overexposure hides the cut before amber-lit auditorium seats emerge.
Implementation: Modulate the heat front’s arrival time with low-frequency noise. Grade its edge from dark red through orange-yellow to an overexposed core. Switch shots while local overexposure obscures the cut.
Timing: At 24 fps, try 3 frames of warming, 5–8 of spread and about 4 of fading light. Keep any full-screen white brief and close to the cut.
Review: If the shot looks like a full-screen white flash, lower global exposure and brighten only the advancing heat front. Check frame by frame that corners the burn has yet to reach still show detail from the original shot. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-169"></a>

## 169 Flipping Venetian Blinds Transition

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Transition / Opening / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/169.mp4) · [HTML](atlas.en.html#entry-169)

- **In this clip**　Eleven solid slats carry the station on one face and the alley on the other. Shaded edges turn in sequence.
- **Source**　[reveals.js](studio/reveals.js) · `python3 studio/make.py 169 --output out`
- **Reference scene**　Eleven solid vertical slats turn in sequence across an evening station. Their reverse faces form a narrow street.
- **Uses or shot design**　Vertical strips in a furniture catalog turn edge-on one after another. Their reverse sides replace a daylight living room with the same view at night.
- **Visual intent**　Emphasize the instant the strips turn edge-on. Each should briefly compress to a thin line, with their dark edges consistently offset to the same side.
- **Implementation**　Divide both shots into the same slats and texture their front and back faces separately. Rotate each slat 180° about a local hinge. Switch visible faces edge-on and stagger adjacent slats in the travel direction.
- **Timing and parameters**　At 24 fps, start with 8–12 slats, 8–12 frames per turn and a 1–2 frame offset between neighbors. Use fewer slats over faces so their outlines stay readable.
- **Troubleshooting**　If the slats look like a row of wipe masks, add perspective foreshortening and correct the orientation of their reverse sides. On a middle frame, front faces, edges, and backs should all be visible at once.

How related techniques differ 069 sweeps one edge across the image.044 places multiple views side by side. Each slat here shows its reverse as it turns around its own axis.

Source evidence The source title identifies a grid-blinds transition. Front and back textures and the number of slats are production choices for this guide.

Research references · [Liang sama · Grid-blinds transition tutorial](https://www.douyin.com/video/7446063594912992538) · [Research and clip evaluation criteria](references/expansion.en.html#new-169)

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Flipping Venetian Blinds Transition. Reference scene: Eleven solid vertical slats turn in sequence across an evening station. Their reverse faces form a narrow street.
Implementation: Divide both shots into the same slats and texture their front and back faces separately. Rotate each slat 180° about a local hinge. Switch visible faces edge-on and stagger adjacent slats in the travel direction.
Timing: At 24 fps, start with 8–12 slats, 8–12 frames per turn and a 1–2 frame offset between neighbors. Use fewer slats over faces so their outlines stay readable.
Review: If the slats look like a row of wipe masks, add perspective foreshortening and correct the orientation of their reverse sides. On a middle frame, front faces, edges, and backs should all be visible at once. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-170"></a>

## 170 Bullet-Time Viewpoint Orbit

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　High impact / Spatial depth
- **Use cases**　Action highlight / Product showcase / Opening
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 146 frames · silent · [MP4](media/170.mp4) · [HTML](atlas.en.html#entry-170)

- **In this clip**　The original orbit and body motion remain visible against a new stage with side light, reflections and suspended droplets.
- **Source**　[reveals.js](studio/reveals.js) · `python3 studio/make.py 170 --output out`
- **Reference scene**　A dancer with red silk springs from bent knees. The fabric behind the shoulder and the airborne droplets freeze. The camera travels around the dancer's side, reversing which folds obscure the others, then motion resumes and the dancer lands.
- **Uses or shot design**　At the apex of the dancer's leap, move the camera partway around one side. Keep the hem and suspended droplets at the same frozen instant, then let the action continue.
- **Visual intent**　The viewer should sense that the action is frozen while the camera keeps moving. Keep both a foreground element and a distant reference in the same composition so their relative motion shows parallax. A tight crop on the face would hide it.
- **Implementation**　Use synchronized cameras at one instant, a frozen 3D scene, or authorized multiview footage. Match focal length, horizon and point of interest, then interpolate in viewpoint order.
- **Timing and parameters**　Start with 0.5 seconds of normal action. Freeze the peak and orbit 30°–60° over 0.6–1 second. Resume the action from the same pose.
- **Troubleshooting**　If the orbit feels like circling a cardboard cutout, check how the shoulder, nearer hand, and background railing occlude one another. If the hem jumps between views, correct camera synchronization before adjusting the viewpoint interpolation.

How related techniques differ 077 freezes time.087 orbits in space. Bullet time requires the occlusions between viewpoints to remain consistent at the same frozen instant.

Source evidence The source introduces bullet time and compares camera angles. This entry describes multicamera and 3D implementations.

Research references · [Yingtao Xiaowen · Filming bullet time and comparing camera angles](https://www.douyin.com/video/7702723431728479465) · [Research and clip evaluation criteria](references/expansion.en.html#new-170)

**Adaptable production prompt**

~~~text
Create a 146-frame shot at 24 fps (1280 × 720) using Bullet-Time Viewpoint Orbit. Reference scene: A dancer with red silk springs from bent knees. The fabric behind the shoulder and the airborne droplets freeze. The camera travels around the dancer's side, reversing which folds obscure the others, then motion resumes and the dancer lands.
Implementation: Use synchronized cameras at one instant, a frozen 3D scene, or authorized multiview footage. Match focal length, horizon and point of interest, then interpolate in viewpoint order.
Timing: Start with 0.5 seconds of normal action. Freeze the peak and orbit 30°–60° over 0.6–1 second. Resume the action from the same pose.
Review: If the orbit feels like circling a cardboard cutout, check how the shoulder, nearer hand, and background railing occlude one another. If the hem jumps between views, correct camera synchronization before adjusting the viewpoint interpolation. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-171"></a>

## 171 Slit-Scan Time Freeze

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Playful / High contrast
- **Use cases**　Opening / Character performance / Tutorial
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 168 frames · silent · [MP4](media/171.mp4) · [HTML](atlas.en.html#entry-171)

- **In this clip**　The giraffe is built from signed distance fields in a fragment shader, with cellular spots that stick to its body. Every image row keeps its own moment: rows the line has passed show the pose from when it arrived, and the rest show the present. The 1,080 row poses are written to a texture each frame and read back row by row.
- **Source**　[films/171/film.js](studio/films/171/film.js) · `node guide/kit/kit.mjs render studio/films/171 --force`
- **Reference scene**　On a sunset savanna a giraffe swings its neck from side to side after a blue butterfly while a bright line climbs from the grass. Everything behind the line freezes, writing the neck into a big S, until the butterfly lands on the giraffe's nose and the cross-eyed, tongue-out pose completes the picture.
- **Uses or shot design**　A horizontal line scans across a portrait. The recorded area behind it freezes while the person can still move ahead of the line to stretch the brim of a hat.
- **Visual intent**　You first see a giraffe chasing a butterfly, then notice that its neck has turned into a wave below the line while its head is still moving, and finally laugh at the silly shape it is stuck with.
- **Implementation**　Write every motion as a function of time and build a lookup for when the scan line reaches row y. Draw row y at T = min(now, arrival time) and evaluate the whole scene at T. A static background leaves no visible seam.
- **Timing and parameters**　Seven seconds in all. The line leaves the bottom edge at 0.55 s and crosses the neck at about 155 px/s from 1.15 to 4.30 s, while the head swings about 125 px to each side, roughly one second per pass. At 4.2 s the head stops and the butterfly lands; the line crosses the face from 4.30 to 5.45 s, leaves at 5.72 s, and the finished picture holds for about 1.3 seconds.
- **Troubleshooting**　If the neck turns into a thin noodle, the swing is too fast or the line too slow: steeper diagonals look thinner, so reduce the swing or speed up the line. If the face comes out sheared, bring the head to rest before the line reaches it.
- **Playback check**　Pause at 3.3 seconds: above the line are a straight neck and a live head, below it a frozen S. Step through nearby frames and confirm that the spots below the line never move and that the tree trunks and horizon meet exactly across it.

How related techniques differ 031 reveals the image by angular sector.077 freezes the entire frame. A slit scan records a different instant on each line.

Source evidence The blue scan line and the performer's movement are visible on the phone in the source. Sampling successive lines is the code-based explanation.

Research references · [ZHANGGUOWEI🐟 · Creative freeze-frame photos and the blue-line challenge](https://www.douyin.com/video/7020668144930868516) · [Research and clip evaluation criteria](references/expansion.en.html#new-171)

**Adaptable production prompt**

~~~text
Create a 168-frame shot at 24 fps (1280 × 720) using Slit-Scan Time Freeze. Reference scene: On a sunset savanna a giraffe swings its neck from side to side after a blue butterfly while a bright line climbs from the grass. Everything behind the line freezes, writing the neck into a big S, until the butterfly lands on the giraffe's nose and the cross-eyed, tongue-out pose completes the picture.
Implementation: Write every motion as a function of time and build a lookup for when the scan line reaches row y. Draw row y at T = min(now, arrival time) and evaluate the whole scene at T. A static background leaves no visible seam.
Timing: Seven seconds in all. The line leaves the bottom edge at 0.55 s and crosses the neck at about 155 px/s from 1.15 to 4.30 s, while the head swings about 125 px to each side, roughly one second per pass. At 4.2 s the head stops and the butterfly lands; the line crosses the face from 4.30 to 5.45 s, leaves at 5.72 s, and the finished picture holds for about 1.3 seconds.
Review: Pause at 3.3 seconds: above the line are a straight neck and a live head, below it a frozen S. Step through nearby frames and confirm that the spots below the line never move and that the tree trunks and horizon meet exactly across it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-172"></a>

## 172 Traveling Time-Lapse (Hyperlapse)

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Fast / Smooth
- **Use cases**　Opening / Map tour / Narrative shot
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 156 frames · silent · [MP4](media/172.mp4) · [HTML](atlas.en.html#entry-172)

- **In this clip**　The whole town is built from signed distance fields in a shader: the tower, striped market umbrellas, little peg figures, a grid of white houses and the sea. The camera moves on an arc centred on the clock face and always looks at it, with a shifted lens holding the horizon. Each frame accumulates sixteen samples for motion blur.
- **Source**　[films/172/film.js](studio/films/172/film.js) · `node guide/kit/kit.mjs render studio/films/172 --force`
- **Reference scene**　On a sunny island square the camera strides in an arc around a white clock tower while the clock face stays put. The hands race from eight to noon, and when the bell strikes a flock of pigeons bursts from the square.
- **Uses or shot design**　Take large steps across a square while keeping the clock-tower face in the same part of the frame. Pedestrians and clouds cross in compressed time.
- **Visual intent**　The eye locks onto the motionless clock face, then notices the whole square spinning around it, and finally lifts with the burst of pigeons.
- **Implementation**　Pick an anchor point in the world, move the camera on an arc centred on it and keep aiming at it, so the anchor never moves on screen. Ring the near field with slim, evenly spaced objects to sell speed, and run the hands, sun and clouds on accelerated time.
- **Timing and parameters**　Six and a half seconds. The walk accelerates over the first 0.6 s, covers about 58 degrees of arc until 4.7 s and settles by 5.8 s. The clock runs from 8:05 to 11:43 between 0.35 and 4.55 s, strikes noon at 5.0 s and releases the pigeons. A half-frame shutter.
- **Troubleshooting**　If the anchor wobbles, make sure the camera aims at the anchor itself rather than the building's axis. If a foreground object covers the clock face, keep it below the dial.
- **Playback check**　Step through frames: the centre of the dial should keep the same pixel position while the nearest flowerpots jump tens of pixels per frame and the far houses only a few.

How related techniques differ 084 uses a continuous dolly move.145 stabilizes footage. A hyperlapse also compresses discrete positions recorded over an extended period into a continuous journey through space.

Source evidence The tutorial specifically addresses stabilizing a handheld moving time-lapse in post. Step length and crop amount are suggested starting points.

Research references · [ZE · Stabilizing a moving time-lapse in post](https://www.douyin.com/video/6860031300443737357) · [Research and clip evaluation criteria](references/expansion.en.html#new-172)

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Traveling Time-Lapse (Hyperlapse). Reference scene: On a sunny island square the camera strides in an arc around a white clock tower while the clock face stays put. The hands race from eight to noon, and when the bell strikes a flock of pigeons bursts from the square.
Implementation: Pick an anchor point in the world, move the camera on an arc centred on it and keep aiming at it, so the anchor never moves on screen. Ring the near field with slim, evenly spaced objects to sell speed, and run the hands, sun and clouds on accelerated time.
Timing: Six and a half seconds. The walk accelerates over the first 0.6 s, covers about 58 degrees of arc until 4.7 s and settles by 5.8 s. The clock runs from 8:05 to 11:43 between 0.35 and 4.55 s, strikes noon at 5.0 s and releases the pigeons. A half-frame shutter.
Review: Step through frames: the centre of the dial should keep the same pixel position while the nearest flowerpots jump tens of pixels per frame and the far houses only a few. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-173"></a>

## 173 Tiny-Planet Panorama Unfold

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Showy
- **Use cases**　Opening / Map tour / Transition
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 149 frames · silent · [MP4](media/173.mp4) · [HTML](atlas.en.html#entry-173)

- **In this clip**　Field, windmill, houses, trees and balloon are signed distance fields in a shader. A pixel at distance q from screen centre looks 2·atan(q/2f) away from the view axis; the axis tilts from straight down to slightly upward while f grows from 0.34 to 1.22.
- **Source**　[films/173/film.js](studio/films/173/film.js) · `node guide/kit/kit.mjs render studio/films/173 --force`
- **Reference scene**　On a bright morning a tulip field first appears as a little planet with a windmill on top. The view sinks and flattens into a level shot, a hot-air balloon lands beside the windmill, and petals burst up.
- **Uses or shot design**　A campus plaza first appears as a little planet rimmed by buildings. As the camera descends, it returns gradually to a recognizable street view.
- **Visual intent**　You see a colourful little planet, note the windmill on top, then find yourself standing on a path through the tulips with the windmill straight ahead.
- **Implementation**　Generate each pixel's ray with a stereographic projection and sample one 3D scene. Animate only pitch, projection focal length and heading. Put the landmark straight ahead in the final view so it starts at the top of the planet.
- **Timing and parameters**　6.2 seconds. The planet turns about 25 degrees in the first second; pitch rises from 1.0 to 3.35 s and focal length is interpolated logarithmically from 1.15 to 3.45 s; eye height drops from 7.2 to 2.7; the balloon touches down at 3.62 s, petals burst and the windmill speeds up.
- **Troubleshooting**　If nothing sticks out past the planet's rim, the eye is too high: lower it below the surrounding objects. If the unfold feels like a sudden zoom, interpolate the focal length logarithmically.
- **Playback check**　The windmill should sit at the top of the planet at the start and dead centre once level, and the sky should wrap around the planet without a seam.

How related techniques differ 121 repeats a polar pattern.059 flies over a map. This effect reprojects the entire spherical field of view.

Source evidence The campus video uses panoramic footage for the tiny-planet view. Unfolding it into a conventional field of view is an optional shot design.

Research references · [Shanghai University of Sport · A tiny-planet view of campus](https://www.douyin.com/video/7675222922646102771) · [Research and clip evaluation criteria](references/expansion.en.html#new-173)

**Adaptable production prompt**

~~~text
Create a 149-frame shot at 24 fps (1280 × 720) using Tiny-Planet Panorama Unfold. Reference scene: On a bright morning a tulip field first appears as a little planet with a windmill on top. The view sinks and flattens into a level shot, a hot-air balloon lands beside the windmill, and petals burst up.
Implementation: Generate each pixel's ray with a stereographic projection and sample one 3D scene. Animate only pitch, projection focal length and heading. Put the landmark straight ahead in the final view so it starts at the top of the planet.
Timing: 6.2 seconds. The planet turns about 25 degrees in the first second; pitch rises from 1.0 to 3.35 s and focal length is interpolated logarithmically from 1.15 to 3.45 s; eye height drops from 7.2 to 2.7; the balloon touches down at 3.62 s, petals burst and the windmill speeds up.
Review: The windmill should sit at the top of the planet at the start and dead centre once level, and the sky should wrap around the planet without a seam. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-174"></a>

## 174 Tilt-Shift Miniature Effect

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Focused
- **Use cases**　Product showcase / Map tour / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/174.mp4) · [HTML](atlas.en.html#entry-174)

- **In this clip**　Blur varies with distance from the tracks. Focus briefly reaches the near platform before returning to the train windows.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 174 --output out`
- **Reference scene**　A station platform resembles a tabletop model. A red train sits within a diagonal band of focus, while distant buildings and the near platform soften naturally.
- **Uses or shot design**　From a high view of a station, keep several train cars in a narrow diagonal band of sharpness. Let the nearer and farther blocks fall out of focus to suggest a miniature.
- **Visual intent**　Run the sharp band through a group of easily recognizable small objects. Use dense rows of small windows and pedestrians as additional scale references.
- **Implementation**　Use scene depth to compute distance from a tilted focus plane. With only a flat plate, paint a composition-aware depth mask and blur foreground occluders separately.
- **Timing and parameters**　Start with a sharp band about 15–25% of the shorter frame dimension. Set its angle manually. Hold it for 1 second while the vehicle crosses before shifting the focus band slightly.
- **Troubleshooting**　If a high-rise looks cut horizontally into a sharp half and a blurred half, correct the mask using the building's depth. Review at phone width: the train windows should remain clear while the distant buildings fall softly out of focus.

How related techniques differ 089 shifts focus between subjects at different depths. Here a tilted band of sharpness continuously changes the perceived scale.

Source evidence The source discusses miniature and architectural applications of tilt-shift lenses. This entry focuses on the miniature appearance produced by a tilted focal plane.

Research references · [TTArtisan Official Flagship Store · Tilt-shift photography and the miniature effect](https://www.douyin.com/video/7705371757804391706) · [Research and clip evaluation criteria](references/expansion.en.html#new-174)

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Tilt-Shift Miniature Effect. Reference scene: A station platform resembles a tabletop model. A red train sits within a diagonal band of focus, while distant buildings and the near platform soften naturally.
Implementation: Use scene depth to compute distance from a tilted focus plane. With only a flat plate, paint a composition-aware depth mask and blur foreground occluders separately.
Timing: Start with a sharp band about 15–25% of the shorter frame dimension. Set its angle manually. Hold it for 1 second while the vehicle crosses before shifting the focus band slightly.
Review: If a high-rise looks cut horizontally into a sharp half and a blurred half, correct the mask using the building's depth. Review at phone width: the train windows should remain clear while the distant buildings fall softly out of focus. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-175"></a>

## 175 Long-Exposure Light Painting

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 124 frames · silent · [MP4](media/175.mp4) · [HTML](atlas.en.html#entry-175)

- **In this clip**　The camera holds still while the body, windows and two wheels are drawn in turn. Soft light reveals the red paint and wet floor, then the car leaves the frame.
- **Source**　[films/175/film.js](studio/films/175/film.js) · `node guide/kit/kit.mjs render studio/films/175 --force`
- **Reference scene**　In a black garage a blue light pen traces a vintage car. A softbox then reveals the paint, the headlights come on and the car drives away, leaving its light drawing behind.
- **Uses or shot design**　In a dark studio, a moving light traces a running shoe's outline. Soft light reveals the shoe upper only after the path is complete.
- **Visual intent**　Separate the live tip, the thin finished line and the lit object, then let the departing car show that the exposure records the path.
- **Implementation**　The pen route samples the car profile by arc length, stays on screen and is mirrored into the floor. The car is raymarched and the softbox rises over 0.7 s from 2.11 s.
- **Timing and parameters**　Tracing runs from 0.22 to 2.05 s, the reveal from 2.11 to 2.8 s, headlights come on at 3.15 s, the car leaves at 3.62 s and the clip ends at 5.15 s.
- **Troubleshooting**　If corners bloom into hot dots, lower the light at corners. The object must stay dim until the outline closes.
- **Playback check**　Tip, line and paint should read as three brightness levels, and the outline should remain complete after the car is gone.

How related techniques differ 106 normally lets trails fade according to their lifetime.137 superimposes frames. Light painting accumulates the positions visited by a light source within an exposure window.

Source evidence The creator uses a long exposure to capture a moving light trail. The sneaker motif is an interchangeable design choice.

Research references · [Xing 📷 · Capturing a moving light trail with a long exposure](https://www.douyin.com/video/7539022264513187132) · [Research and clip evaluation criteria](references/expansion.en.html#new-175)

**Adaptable production prompt**

~~~text
Create a 124-frame shot at 24 fps (1280 × 720) using Long-Exposure Light Painting. Reference scene: In a black garage a blue light pen traces a vintage car. A softbox then reveals the paint, the headlights come on and the car drives away, leaving its light drawing behind.
Implementation: The pen route samples the car profile by arc length, stays on screen and is mirrored into the floor. The car is raymarched and the softbox rises over 0.7 s from 2.11 s.
Timing: Tracing runs from 0.22 to 2.05 s, the reveal from 2.11 to 2.8 s, headlights come on at 3.15 s, the car leaves at 3.62 s and the clip ends at 5.15 s.
Review: Tip, line and paint should read as three brightness levels, and the outline should remain complete after the car is gone. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-176"></a>

## 176 Rolling-Shutter Distortion

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Shaky / High contrast
- **Use cases**　Tutorial / Narrative shot / Action highlight
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 139 frames · silent · [MP4](media/176.mp4) · [HTML](atlas.en.html#entry-176)

- **In this clip**　Near and distant layers use each row’s exposure time. The rail shows how the lean reverses with the pan.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 176 --output out`
- **Reference scene**　Three thick window mullions start perfectly straight. When the camera pans rapidly left and right, line-by-line exposure displaces their tops and bottoms by nearly one pane. Reversing the pan reverses the slant.
- **Uses or shot design**　Track sideways past a fence. During a fast pan the posts lean, then become straight when motion stops, illustrating line-by-line exposure.
- **Visual intent**　Keep a vertical pole that should be straight and a stationary reference in frame. The distortion should correspond consistently to the direction of movement so viewers can recognize the shutter effect.
- **Implementation**　Assign each scan line a different sample time in readout order. Sample the source at those times, or sample the camera pose per row in an offline 3D render.
- **Timing and parameters**　At 24 fps, start with a full-frame readout of 6–16 ms. Hold the camera steady for 8 frames, pan, then stop. Reversing the pan should reverse the skew.
- **Troubleshooting**　If the stationary camera still produces a jello wobble, check that each row's time offset samples actual motion. With the readout delay turned off, all straight poles should return to their normal perspective.

How related techniques differ 090 moves the whole camera.135 typically offsets rows in blocks of the image. A rolling shutter samples each row at a different exposure time.

Source evidence The source uses a ruler and a rolling shutter to explain the jello effect. The time offset between sampled rows is a production parameter.

Research references · [Zaijian Physics Experiments · A ruler and the rolling-shutter jello effect](https://www.douyin.com/video/7229597995916856609) · [Research and clip evaluation criteria](references/expansion.en.html#new-176)

**Adaptable production prompt**

~~~text
Create a 139-frame shot at 24 fps (1280 × 720) using Rolling-Shutter Distortion. Reference scene: Three thick window mullions start perfectly straight. When the camera pans rapidly left and right, line-by-line exposure displaces their tops and bottoms by nearly one pane. Reversing the pan reverses the slant.
Implementation: Assign each scan line a different sample time in readout order. Sample the source at those times, or sample the camera pose per row in an offline 3D render.
Timing: At 24 fps, start with a full-frame readout of 6–16 ms. Hold the camera steady for 8 frames, pan, then stop. Reversing the pan should reverse the skew.
Review: If the stationary camera still produces a jello wobble, check that each row's time offset samples actual motion. With the readout delay turned off, all straight poles should return to their normal perspective. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-177"></a>

## 177 Stroboscopic Sampling and the Wagon-Wheel Effect

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Rhythmic / High contrast
- **Use cases**　Tutorial / Music synchronization / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/177.mp4) · [HTML](atlas.en.html#entry-177)

- **In this clip**　Berries and flag first turn together. The berries then drift backward and stand still while the flag keeps racing forward, and one berry finally splats onto the lens.
- **Source**　[films/177/film.js](studio/films/177/film.js) · `node guide/kit/kit.mjs render studio/films/177 --force`
- **Reference scene**　In a white-tiled kitchen, twelve identical strawberries and one blue flag ride a cake turntable. As it speeds up the berries seem to creep backward and freeze, then they all fly off.
- **Uses or shot design**　The red wheel hub continues forward while the equally spaced spokes appear to slow, nearly stop, and then turn backward.
- **Visual intent**　A single flag shows the true direction, so the reversing and frozen berries read as an illusion, and the fly-off reveals how fast it really spins.
- **Implementation**　The angle is the integral of the speed. At 24 fps two turns per second moves exactly one berry spacing per frame, the shutter is 0.07 frame and released berries leave along the tangent.
- **Timing and parameters**　Slow to 0.9 s, 1.88 turns per second from 1.6 to 2.85 s, frozen at 2 turns from 3.25 to 4.15 s, release at 4.62 s, lens splat at 5.06 s, end at 5.75 s.
- **Troubleshooting**　If the reversal is unreadable, shorten the shutter and keep the speed just under 2 turns per second. Give the marker a colour that contrasts with the repeated items.
- **Playback check**　The flag must keep moving forward while the berries creep back or stop, and all twelve berry and cream units must be identical.

How related techniques differ 080 actually reverses the playback sequence. Here playback continues forward, and the relationship between rotation period and sampling rate produces the illusion.

Source evidence The source explains that a wheel can appear to turn forward, stop, or turn backward at a fixed frame rate. Twelve spokes and 24 fps make the arithmetic easy in this example.

Research references · [Shicuojue · Stroboscopic effects in wheels and the phenakistiscope](https://www.douyin.com/video/7707272957063630121) · [Research and clip evaluation criteria](references/expansion.en.html#new-177)

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using Stroboscopic Sampling and the Wagon-Wheel Effect. Reference scene: In a white-tiled kitchen, twelve identical strawberries and one blue flag ride a cake turntable. As it speeds up the berries seem to creep backward and freeze, then they all fly off.
Implementation: The angle is the integral of the speed. At 24 fps two turns per second moves exactly one berry spacing per frame, the shutter is 0.07 frame and released berries leave along the tangent.
Timing: Slow to 0.9 s, 1.88 turns per second from 1.6 to 2.85 s, frozen at 2 turns from 3.25 to 4.15 s, release at 4.62 s, lens splat at 5.06 s, end at 5.75 s.
Review: The flag must keep moving forward while the berries creep back or stop, and all twelve berry and cream units must be identical. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-178"></a>

## 178 Red–Cyan Anaglyph Stereo

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Spatial depth / Retro
- **Use cases**　Product showcase / Tutorial / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 106 frames · silent · [MP4](media/178.mp4) · [HTML](atlas.en.html#entry-178)

- **In this clip**　A grey picture split into red and cyan: the netting sits back, the machine lies on the screen plane, and the balls and bat come forward.
- **Source**　[films/178/film.js](studio/films/178/film.js) · `node guide/kit/kit.mjs render studio/films/178 --force`
- **Reference scene**　In a sunny batting cage a pitching machine fires three balls at the camera. The batter swings and misses once, and the last ball cracks the lens.
- **Uses or shot design**　A person walks through a market. Through red–cyan glasses, the foreground awning, person, and distant passage should form three depth layers.
- **Visual intent**　Incoming balls act out the depth, and cracks fixed on the screen plane make viewers feel there is a pane of glass in front of the camera.
- **Implementation**　Two parallel cameras 0.05 m apart render grey views, the left into red and the right into cyan. The images are shifted so disparity is zero at 6 m.
- **Timing and parameters**　Balls launch at 0.3, 1.3 and 2.45 s, the swing misses near 1.8 s, the lens cracks at 3.21 s and the clip ends at 4.4 s.
- **Troubleshooting**　If everything just looks colour-shifted, render each eye separately instead of offsetting one image. If the views will not fuse, narrow the baseline or move near objects back.
- **Playback check**　With red-left, cyan-right glasses three depth layers should separate, with no vertical offset anywhere.

How related techniques differ 133 directly offsets color channels. In an anaglyph, the colors encode left and right viewpoints. Occlusion and displacement vary with depth.

Source evidence Red and cyan separation is visible along foreground and background outlines in the street scene. The two-camera setup is a recommendation from this guide.

Research references · [3D Liti Shipin PS · A crowded street in red–cyan stereo](https://www.douyin.com/video/7263824086277557565) · [Research and clip evaluation criteria](references/expansion.en.html#new-178)

**Adaptable production prompt**

~~~text
Create a 106-frame shot at 24 fps (1280 × 720) using Red–Cyan Anaglyph Stereo. Reference scene: In a sunny batting cage a pitching machine fires three balls at the camera. The batter swings and misses once, and the last ball cracks the lens.
Implementation: Two parallel cameras 0.05 m apart render grey views, the left into red and the right into cyan. The images are shifted so disparity is zero at 6 m.
Timing: Balls launch at 0.3, 1.3 and 2.45 s, the swing misses near 1.8 s, the lens cracks at 3.21 s and the clip ends at 4.4 s.
Review: With red-left, cyan-right glasses three depth layers should separate, with no vertical offset anywhere. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-179"></a>

## 179 Same-Actor Split-Screen Dialogue

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Playful / Lifelike
- **Use cases**　Character performance / Narrative shot / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 137 frames · silent · [MP4](media/179.mp4) · [HTML](atlas.en.html#entry-179)

- **In this clip**　Two copies sit across a small table under a locked camera. The ticket stops at the centre, the other hand starts four frames later, and it returns the same way.
- **Source**　[films/179/film.js](studio/films/179/film.js) · `node guide/kit/kit.mjs render studio/films/179 --force`
- **Reference scene**　In a train carriage one yellow tin robot plays both passenger and conductor. The passenger slides over a ticket, the conductor punches it and sends it back, and the passenger peers through the hole.
- **Uses or shot design**　The same person sits on both sides of a counter in conversation. One version reaches out with a ticket and the other takes it.
- **Visual intent**　One face in two outfits, a short delay in the handover and matched eyelines put both roles in the same room, and an eye in the punch hole ends it.
- **Implementation**　Both roles reuse one robot model mirrored left and right, with elbows solved from shoulder and hand positions. A single ticket path is held by one side and then the other.
- **Timing and parameters**　The ticket is offered at 0.95 s, the other hand starts at 1.9 s and takes hold at 2.3 s, the punch lands at 3.34 s, the peek starts at 4.9 s and the clip ends at 5.7 s.
- **Troubleshooting**　If the composite looks stitched, freeze on contact and check for a doubled ticket, mismatched shadow direction or mismatched eyeline height.
- **Playback check**　Without any text it should be clear who gives and who takes, and only one ticket should ever be visible.

How related techniques differ 137 superimposes afterimages of the same action. Each double here has its own performance and occlusions, allowing the two to respond to each other.

Source evidence The source demonstrates a performer duplicated and recombined in one frame. Passing a ticket is a shot designed to test interaction in the composite.

Research references · [Daxie de Yi · Duplicating and recombining a performer](https://www.douyin.com/video/7090879493426007330) · [Research and clip evaluation criteria](references/expansion.en.html#new-179)

**Adaptable production prompt**

~~~text
Create a 137-frame shot at 24 fps (1280 × 720) using Same-Actor Split-Screen Dialogue. Reference scene: In a train carriage one yellow tin robot plays both passenger and conductor. The passenger slides over a ticket, the conductor punches it and sends it back, and the passenger peers through the hole.
Implementation: Both roles reuse one robot model mirrored left and right, with elbows solved from shoulder and hand positions. A single ticket path is held by one side and then the other.
Timing: The ticket is offered at 0.95 s, the other hand starts at 1.9 s and takes hold at 2.3 s, the punch lands at 3.34 s, the peek starts at 4.9 s and the clip ends at 5.7 s.
Review: Without any text it should be clear who gives and who takes, and only one ticket should ever be visible. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-180"></a>

## 180 Photomosaic Zoom Reveal

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Layered reveal / High contrast
- **Use cases**　Opening / Ending / Product showcase
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 149 frames · silent · [MP4](media/180.mp4) · [HTML](atlas.en.html#entry-180)

- **In this clip**　A 54 × 32 grid matches the brightness of photographic crops to a mountain lake. The pullback starts on one station image.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 180 --output out`
- **Reference scene**　The view pulls back from a station photograph until 1,728 photographic tiles resolve into a snowy mountain and its reflection.
- **Uses or shot design**　An anniversary film pulls back from a single employee photograph to reveal a wall of small photos forming a portrait of the factory's main gate.
- **Visual intent**　At close range, each tile should read as a photograph. Pull back until the mountain and its reflection emerge. In the anniversary-film variation, look for the factory gate instead. The lightest and darkest blocks should remain distinct at thumbnail size.
- **Implementation**　Establish the target image’s broad tonal structure. Match each tile photo by mean color or luminance, preserving its texture. Animate viewing scale and only the local tonal corrections needed.
- **Timing and parameters**　Hold a single photo for 0.5–0.8 seconds, pull back over roughly 1 second and pause long enough to read the full image. Start with 24–48 columns and inspect the smallest tile at delivery width.
- **Troubleshooting**　If it looks like a conventional photo wall, shrink the clip to 160 pixels wide, blur it, and compare it with the target image. Correct the overall silhouette and key shadows while preserving color variation in the faces.

How related techniques differ 044 arranges multiple panels.076 rebuilds an image using pixel blocks. In a photomosaic, each tile is a recognizable photograph, while the tiles together reproduce the tonal structure of a different image.

Source evidence A photo grid and the Soft Light blend mode can be seen around 00:27. Color matching and the camera pullback extend the original into an animation.

Research references · [PS Yiyi Design · Photomosaic tutorial](https://www.douyin.com/video/6921636597184171271) · [Research and clip evaluation criteria](references/expansion.en.html#new-180)

**Adaptable production prompt**

~~~text
Create a 149-frame shot at 24 fps (1280 × 720) using Photomosaic Zoom Reveal. Reference scene: The view pulls back from a station photograph until 1,728 photographic tiles resolve into a snowy mountain and its reflection.
Implementation: Establish the target image’s broad tonal structure. Match each tile photo by mean color or luminance, preserving its texture. Animate viewing scale and only the local tonal corrections needed.
Timing: Hold a single photo for 0.5–0.8 seconds, pull back over roughly 1 second and pause long enough to read the full image. Start with 24–48 columns and inspect the smallest tile at delivery width.
Review: If it looks like a conventional photo wall, shrink the clip to 160 pixels wide, blur it, and compare it with the target image. Correct the overall silhouette and key shadows while preserving color variation in the faces. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-181"></a>

## 181 Split-Flap Clock

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Retro / Rhythmic
- **Use cases**　Opening / Data explanation / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · audio · [MP4](media/181.mp4) · [HTML](atlas.en.html#entry-181)

- **In this clip**　The whole set is ray traced in a fragment shader, with direct sun cut by window and leaf shadows, one bounce of indirect light, reflections, depth of field and motion blur. Each digit is built from one moving flap, two static halves and a few spare cards behind, all rounded plates with real thickness.
- **Source**　[films/181/film.js](studio/films/181/film.js) · `node guide/kit/kit.mjs render studio/films/181 --force`
- **Reference scene**　An ivory flip clock sits on a walnut table by a sunny window, with a cobalt wall and a potted plant behind it. A ladybug is perched on top of the last 9 card when 09:59 turns to 10:00, and the falling flap tosses it into the air.
- **Uses or shot design**　A platform clock flips from 09:59 to 10:00. Its flaps settle in sequence around a fixed horizontal hinge.
- **Visual intent**　Viewers read 09:59 and notice the ladybug, watch the last flap swing down with visible thickness as the insect springs away, then see the four digits settle right to left into 10:00 before the ladybug returns and folds its wings.
- **Implementation**　Split each glyph at the hinge and map the halves onto thin plates. The moving flap carries the old top half on its front and the new bottom half on its back, over a static new top and old bottom. Rotate it from 0 to 180 degrees and pick the texture by which face the ray hits. Anything resting on the flap follows the same angle until the moment it leaves.
- **Timing and parameters**　Six seconds at 24 fps. The flaps land at 1.90, 2.16, 2.42 and 2.80 s. The first three take 0.46 s each and the last 0.56 s, accelerating as progress to the power of 1.75. Give a 3-degree tap before release and a double rebound of about 11 degrees on impact. The ladybug takes off at 1.62 s, lands at 4.30 s and closes its wings at 4.72 s.
- **Troubleshooting**　If a flap looks like a sheet being squashed, give the plate real thickness, brighten its edges and let it cast a shadow on the lower half. Keep the camera about 15 degrees off axis so the near edge-on frames still read as rotation. Keep anything sitting on a card clear of the digit strokes.
- **Playback check**　Step through 1.44 to 2.80 s. The hinge must stay fixed, the new top half appears first, the new bottom arrives last, and both halves align once settled. At 2.08 s two flaps should be visible at different angles.

How related techniques differ 014 Rolling type moves continuously around a drum and past a window. On a split-flap display, half of each character falls around a fixed central hinge.

Source evidence The source shows a physical clock. Splitting the flaps into layers and staggering the carry between digits are digital implementation choices.

Research references · [Yan Shuma · Mechanical split-flap clock](https://www.douyin.com/video/7664904457838185762) · [Research and clip evaluation criteria](references/expansion.en.html#new-181)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Split-Flap Clock. Reference scene: An ivory flip clock sits on a walnut table by a sunny window, with a cobalt wall and a potted plant behind it. A ladybug is perched on top of the last 9 card when 09:59 turns to 10:00, and the falling flap tosses it into the air.
Implementation: Split each glyph at the hinge and map the halves onto thin plates. The moving flap carries the old top half on its front and the new bottom half on its back, over a static new top and old bottom. Rotate it from 0 to 180 degrees and pick the texture by which face the ray hits. Anything resting on the flap follows the same angle until the moment it leaves.
Timing: Six seconds at 24 fps. The flaps land at 1.90, 2.16, 2.42 and 2.80 s. The first three take 0.46 s each and the last 0.56 s, accelerating as progress to the power of 1.75. Give a 3-degree tap before release and a double rebound of about 11 degrees on impact. The ladybug takes off at 1.62 s, lands at 4.30 s and closes its wings at 4.72 s.
Review: Step through 1.44 to 2.80 s. The hinge must stay fixed, the new top half appears first, the new bottom arrives last, and both halves align once settled. At 2.08 s two flaps should be visible at different angles. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-182"></a>

## 182 Type Wrapped Around an Object

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Product showcase / Opening / Captions
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/182.mp4) · [HTML](atlas.en.html#entry-182)

- **In this clip**　The envelope is a teardrop surface of revolution. The banner is a slightly tilted cylinder about a third wider than the waist, with glyphs laid out by their real widths on an unrolled strip. The whole scene is ray traced in a fragment shader, with clouds made from noise.
- **Source**　[films/182/film.js](studio/films/182/film.js) · `node guide/kit/kit.mjs render studio/films/182 --force`
- **Reference scene**　A red and white hot air balloon waits on a noon meadow with a cream cloth banner ringing its waist. The burner fires, the tethers drop, and as the balloon rises and turns, a Chinese send-off reading Bon Voyage swings from the back to the front.
- **Uses or shot design**　A short phrase wraps around the bottle like a label band. The bottle occludes the back of the ring, and the front remains readable.
- **Visual intent**　Viewers meet a bright balloon and half a greeting, sense departure when the flame roars, watch the letters travel behind the envelope, and end on the big phrase facing them.
- **Implementation**　Draw the whole phrase on a long strip as long as the circumference, using actual glyph widths, and wrap it by azimuth. Test both cylinder intersections so near and far halves occlude correctly, and render the inner face fainter and mirrored. Drive the ring with one angle that ends with the key word centred.
- **Timing and parameters**　Six seconds at 24 fps. Fire and release at 1.15 s. The banner eases through about 190 degrees, the key phrase reaches the front at 3.85 s, then drifts slowly and stays readable for over two seconds.
- **Troubleshooting**　If it reads as a label stuck on the balloon, widen and tilt the ring so the rear arc shows beyond the silhouette. If letters bunch at the ends, lay them out by glyph width instead of equal angles.
- **Playback check**　Watch the foreshortening and occlusion around 2.5 s, then confirm the phrase is complete and centred at 3.9 s.

How related techniques differ 024 moves one object along a path. Wrapped lettering must also preserve reading order, orient each glyph, and pass correctly in front of and behind the object.

Source evidence The source demonstrates orbiting text in Jianying (CapCut). Path typography and front-to-back depth around a bottle are general implementation choices.

Research references · [Xiao Y ✂️ · Orbiting text effect](https://www.douyin.com/video/7710181409721306395) · [Research and clip evaluation criteria](references/expansion.en.html#new-182)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Type Wrapped Around an Object. Reference scene: A red and white hot air balloon waits on a noon meadow with a cream cloth banner ringing its waist. The burner fires, the tethers drop, and as the balloon rises and turns, a Chinese send-off reading Bon Voyage swings from the back to the front.
Implementation: Draw the whole phrase on a long strip as long as the circumference, using actual glyph widths, and wrap it by azimuth. Test both cylinder intersections so near and far halves occlude correctly, and render the inner face fainter and mirrored. Drive the ring with one angle that ends with the key word centred.
Timing: Six seconds at 24 fps. Fire and release at 1.15 s. The banner eases through about 190 degrees, the key phrase reaches the front at 3.85 s, then drifts slowly and stays readable for over two seconds.
Review: Watch the foreshortening and occlusion around 2.5 s, then confirm the phrase is complete and centred at 3.9 s. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-183"></a>

## 183 Mechanical Flip-Dot Display

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Rhythmic / Retro
- **Use cases**　Data explanation / Opening / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 111 frames · silent · [MP4](media/183.mp4) · [HTML](atlas.en.html#entry-183)

- **In this clip**　A snowball hits the arrow and leaves a splat; discs flip outward from the impact point to spell the Chinese word for “open”, then the stuck snow slides off.
- **Source**　[films/183/film.js](studio/films/183/film.js) · `node guide/kit/kit.mjs render studio/films/183 --force`
- **Reference scene**　A 36×18 mechanical flip-dot sign stands on two red posts in a ski field, capped with snow and icicles, with mountains, pines and a slowly moving chairlift behind it.
- **Uses or shot design**　A station's dot display changes from an arrow to the station name. Only discs whose bright or dark face must change turn over.
- **Visual intent**　Show that a flip-dot display is made of physical discs turning over, and that the change of message has a cause and a direction of travel.
- **Implementation**　Store each cell's old state, new state and flip delay in a data texture, with delay = 0.05 + cells from impact × 0.036 + a little noise. Only discs whose state changes rotate 180° about their own horizontal axis, with a slight overshoot.
- **Timing and parameters**　Impact at 1.15 s; each disc flips in 0.24 s and the ripple crosses the board in about 1.3 s; snow slides off from 2.35 to 3.75 s; 4.63 s total with a slow push toward a frontal view.
- **Troubleshooting**　If the delays are too close together it reads as a single cut, so spread them by distance. Give discs thickness and two different face colours so the edge-on moment reads as mechanical.
- **Playback check**　A frame near 1.6 s should show unflipped, edge-on and flipped discs at once; the final word must be readable on a phone; unchanged cells never move.

How related techniques differ 096 builds structures from instances.147 drives lights with frequency bands. The flip-dot display stores the state of each two-sided mechanical element and flips only the dots that change.

Source evidence The physical installation demonstrates a magnetic flip-dot display. Differential updates, timing, and dot patterns are procedural suggestions.

Research references · [Weilai Shiye Technology (Mechanical Matrix) · Magnetic flip-dot display](https://www.douyin.com/video/7140537131390274846) · [Research and clip evaluation criteria](references/expansion.en.html#new-183)

**Adaptable production prompt**

~~~text
Create a 111-frame shot at 24 fps (1280 × 720) using Mechanical Flip-Dot Display. Reference scene: A 36×18 mechanical flip-dot sign stands on two red posts in a ski field, capped with snow and icicles, with mountains, pines and a slowly moving chairlift behind it.
Implementation: Store each cell's old state, new state and flip delay in a data texture, with delay = 0.05 + cells from impact × 0.036 + a little noise. Only discs whose state changes rotate 180° about their own horizontal axis, with a slight overshoot.
Timing: Impact at 1.15 s; each disc flips in 0.24 s and the ripple crosses the board in about 1.3 s; snow slides off from 2.35 to 3.75 s; 4.63 s total with a slow push toward a frontal view.
Review: A frame near 1.6 s should show unflipped, edge-on and flipped discs at once; the final word must be readable on a phone; unchanged cells never move. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-184"></a>

## 184 Segmented Pixel Sorting

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Fast / High contrast
- **Use cases**　Music synchronization / Transition / Opening
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 96 frames · silent · [MP4](media/184.mp4) · [HTML](atlas.en.html#entry-184)

- **In this clip**　The car rushes in and brakes hard, but its colours keep going: row after row they stream forward into ribbons, tearing the sign lettering apart, then snap back into the body and the sign reassembles.
- **Source**　[films/184/film.js](studio/films/184/film.js) · `node guide/kit/kit.mjs render studio/films/184 --force`
- **Reference scene**　A yellow sports car on a sunny seaside road in front of a row of striped beach huts, with a blue road sign with white Chinese lettering on the right.
- **Uses or shot design**　A sports car passes a neon sign at night. The bright tail lights stretch into colored ribbons in the direction of travel while the front emblem stays sharp.
- **Visual intent**　Use segmented pixel sorting to picture inertia: the car has stopped, the colour has not.
- **Implementation**　Render a separate mask for body, roundel and sign. Per row, find runs above a brightness threshold, stably sort only the leading part of each run by luminance and stretch it along the direction of travel. Never write over the roundel, and delay each row from top to bottom.
- **Timing and parameters**　Braking starts at 1.0 s with a nose dip and rebound; ribbons reach full length (under 15% of frame width) at 1.45 s, hold until 2.15 s and retract by 3.45 s; 4 s total.
- **Troubleshooting**　Sorting the whole frame looks like a broken file; restrict it to a subject mask, cap the length and keep one anchor that is never sorted.
- **Playback check**　A frame at 1.7 s should show horizontal ribbons of uneven length with a sharp roundel; in the last frame the car and sign text are fully restored.

How related techniques differ 135 offsets blocks to simulate a signal fault.129 integrates samples along a motion path. Pixel sorting reorders the pixels already present within each selected segment.

Source evidence The source is a still-image treatment. A time envelope, protected regions, and smoothly varying thresholds are suggested ways to animate it.

Research references · [Bingsan Yier Jiayi · Pixel-sorting glitch effect in Photoshop](https://www.douyin.com/video/6827591480715136260) · [Research and clip evaluation criteria](references/expansion.en.html#new-184)

**Adaptable production prompt**

~~~text
Create a 96-frame shot at 24 fps (1280 × 720) using Segmented Pixel Sorting. Reference scene: A yellow sports car on a sunny seaside road in front of a row of striped beach huts, with a blue road sign with white Chinese lettering on the right.
Implementation: Render a separate mask for body, roundel and sign. Per row, find runs above a brightness threshold, stably sort only the leading part of each run by luminance and stretch it along the direction of travel. Never write over the roundel, and delay each row from top to bottom.
Timing: Braking starts at 1.0 s with a nose dip and rebound; ribbons reach full length (under 15% of frame width) at 1.45 s, hold until 2.15 s and retract by 3.45 s; 4 s total.
Review: A frame at 1.7 s should show horizontal ribbons of uneven length with a sharp roundel; in the last frame the car and sign text are fully restored. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-185"></a>

## 185 Moiré from Overlaid Grids

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Dreamlike / High contrast
- **Use cases**　Product showcase / Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/185.mp4) · [HTML](atlas.en.html#entry-185)

- **In this clip**　Two fine grids overlap on a brass plate. A red registration mark makes the small rotation behind the broad bands readable.
- **Source**　[screens.js](studio/screens.js) · `python3 studio/make.py 185 --output out`
- **Reference scene**　On a workbench, a fine-lined printing plate rotates slowly over a fixed base plate. Small changes in angle send broad bands of light and dark across the glass.
- **Uses or shot design**　Two regular mesh screens turn slowly. The meshes themselves are fine, but together they produce a broad wave band across the full frame.
- **Visual intent**　Let the broad bands of the moiré read first. Only on closer inspection should the viewer realize that the two fine grids have barely moved. Give one broad band a stationary edge to cross.
- **Implementation**　Draw two independently controlled grids with a slight difference in spacing or angle. Supersample, then prefilter to the delivery size.
- **Timing and parameters**　Try a 3–8% difference in grid periods or 1°–4° of relative rotation. Move only one layer a small distance over 2 seconds. Choose line weight while checking scaled previews.
- **Troubleshooting**　If dirty speckles flicker on a small screen, increase sampling, widen the base pattern, or lower its spatial frequency. Switch off either layer: the original large-scale beat pattern should disappear.

How related techniques differ 119 uses a single halftone layer.153 cycles through a palette. Here the broad bands arise from the difference between two spatial frequencies.

Source evidence The creator explicitly mentions grid angle, spacing, and light and dark bands. The graphic parameters are suggested starting values.

Research references · [Rengfou Science · Why filming a screen produces moiré](https://www.douyin.com/video/7695771872000850075) · [Research and clip evaluation criteria](references/expansion.en.html#new-185)

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Moiré from Overlaid Grids. Reference scene: On a workbench, a fine-lined printing plate rotates slowly over a fixed base plate. Small changes in angle send broad bands of light and dark across the glass.
Implementation: Draw two independently controlled grids with a slight difference in spacing or angle. Supersample, then prefilter to the delivery size.
Timing: Try a 3–8% difference in grid periods or 1°–4° of relative rotation. Move only one layer a small distance over 2 seconds. Choose line weight while checking scaled previews.
Review: If dirty speckles flicker on a small screen, increase sampling, widen the base pattern, or lower its spatial frequency. Switch off either layer: the original large-scale beat pattern should disappear. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-186"></a>

## 186 Barrier-Grid Animation

- **Family**　Masks and Local Reveals
- **Effect type**　Text and graphics
- **Perceptual effect**　Playful / Rhythmic
- **Use cases**　Product showcase / Opening / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/186.mp4) · [HTML](atlas.en.html#entry-186)

- **In this clip**　Six whale-tail poses interlace behind a moving two-pixel slit. A little light passes through the mask for smaller screens.
- **Source**　[screens.js](studio/screens.js) · `python3 studio/make.py 186 --output out`
- **Reference scene**　An aquarium paper toy encodes six positions of a whale's tail. As a black barrier grid slides to the right, the tail beats up and down in the same patch of water.
- **Uses or shot design**　As a toy box slides open, a little whale beats its tail behind narrow slits. The direction and progress of the slide directly control the tail's motion.
- **Visual intent**　Keep the bars visually secondary so viewers first read three or four positions of the whale's tail. When the barrier grid stops, the animal should hold a single frame.
- **Implementation**　Interlace several poses into a single base image at a fixed stripe pitch. Move a narrow-slit barrier across it so just one phase shows at a time. Align the image, barrier and output pixel grid.
- **Timing and parameters**　Start with 4 poses, assigning each pose a stripe 2–4 final-output pixels wide. A shift of one stripe width advances one pose. Pull slowly through one cycle before testing steady continuous motion.
- **Troubleshooting**　If the edge shows two tails, check slit width and grid pitch. Slide the mask through one cycle over a test plate containing frame numbers only. Exactly one number should be legible at any stopping point.

How related techniques differ 185 uses two grids to create a beat pattern. Here the base image encodes several discrete poses, and the barrier grid selects which frame is visible.

Source evidence The creator calls the design “moiré animated packaging.” Vertical bars are visible over the whale illustration. Its catalog placement reflects the frame-selection mechanism.

Research references · [SEISMO · Animated whale packaging tutorial](https://www.douyin.com/video/7263397795774647604) · [Research and clip evaluation criteria](references/expansion.en.html#new-186)

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Barrier-Grid Animation. Reference scene: An aquarium paper toy encodes six positions of a whale's tail. As a black barrier grid slides to the right, the tail beats up and down in the same patch of water.
Implementation: Interlace several poses into a single base image at a fixed stripe pitch. Move a narrow-slit barrier across it so just one phase shows at a time. Align the image, barrier and output pixel grid.
Timing: Start with 4 poses, assigning each pose a stripe 2–4 final-output pixels wide. A shift of one stripe width advances one pose. Pull slowly through one cycle before testing steady continuous motion.
Review: If the edge shows two tails, check slit width and grid pitch. Slide the mask through one cycle over a test plate containing frame numbers only. Exactly one number should be legible at any stopping point. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-187"></a>

## 187 Linked Pop-Up Book Mechanism

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal / Handmade
- **Use cases**　Product showcase / Narrative shot / Opening
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/187.mp4) · [HTML](atlas.en.html#entry-187)

- **In this clip**　The cover and three cut-paper layers share the spine. Staggered lifts, visible folded tabs and a moving camera reveal their depth.
- **Source**　[craft.js](studio/craft.js) · `python3 studio/make.py 187 --output out`
- **Reference scene**　The cover opens to the left and settles as a page. A ridge, rooftops, and the front row of street houses rise in depth order from the central fold.
- **Uses or shot design**　Mountains, rooftops and a foreground street unfold in depth. This makes a useful introduction to a place through a tactile paper model.
- **Visual intent**　Establish the spine as a stable pivot. Sidelight should reveal the paper's thickness, and the nearest layer should leave the main midground element visible as it rises.
- **Implementation**　Use the page-opening angle as the master input. Place hinges on the spine and page folds, tie support heights and fold angles to it, and make the mechanism fold back down when the book closes.
- **Timing and parameters**　Open to about 150° over 1–1.4 seconds. Delay the visible rise of the front layer by 3–5 frames, then hold for 0.6 seconds to read the depths. Keep joints attached to the moving page.
- **Troubleshooting**　If the result looks like three flat illustrations sliding, pause with the book half open. The feet of each structure should stay attached to the paper and its shadow should meet its supports. Reverse the hinge motion and check that the structure folds back in.

How related techniques differ 072 turns an entire page to transition.088 moves layers at different speeds. In a pop-up book, the opening angle of the page directly drives the paper structures inside it.

Source evidence The source describes a hillside, windmill, and house standing up in layers as the book opens. Mechanical attachment points are production suggestions.

Research references · [iam Xiaohan · How a pop-up book opens](https://www.douyin.com/video/7711158561259485923) · [Research and clip evaluation criteria](references/expansion.en.html#new-187)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Linked Pop-Up Book Mechanism. Reference scene: The cover opens to the left and settles as a page. A ridge, rooftops, and the front row of street houses rise in depth order from the central fold.
Implementation: Use the page-opening angle as the master input. Place hinges on the spine and page folds, tie support heights and fold angles to it, and make the mechanism fold back down when the book closes.
Timing: Open to about 150° over 1–1.4 seconds. Delay the visible rise of the front layer by 3–5 frames, then hold for 0.6 seconds to read the depths. Keep joints attached to the moving page.
Review: If the result looks like three flat illustrations sliding, pause with the book half open. The feet of each structure should stay attached to the paper and its shadow should meet its supports. Reverse the hinge motion and check that the structure folds back in. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-188"></a>

## 188 Continuous-Crease Origami

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Tutorial / Product showcase / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 151 frames · silent · [MP4](media/188.mp4) · [HTML](atlas.en.html#entry-188)

- **In this clip**　Four diagonal creases keep the folded ends rigid as the sides rise. The camera turns to show the open hull.
- **Source**　[craft.js](studio/craft.js) · `python3 studio/make.py 188 --output out`
- **Reference scene**　An indigo sheet folds in half along its center crease. Two corners tuck in along diagonal creases, then the middle opens to form a hollow paper boat.
- **Uses or shot design**　A flat sheet becomes a paper boat along two or three visible creases. The boat's shape becomes apparent when the corners close.
- **Visual intent**　Make the active crease clear. Before the fold, catch the crease with a little sidelight. Afterward, show the reverse paper color to establish that this is a single sheet with two sides.
- **Implementation**　Define a paper mesh, crease axes and parent-child relationships. Rotate each facet rigidly around its crease. Apply intersecting folds in order and keep corresponding edges equal in length.
- **Timing and parameters**　Try 0.25–0.45 seconds per fold. Start the next one when the previous fold is near its limit. Hold the formed bow for about 0.4 seconds before changing the view.
- **Troubleshooting**　If the paper looks like a lump of soft rubber, draw a test grid on each panel. The squares should keep straight edges and change direction only at folds. Orbit the camera to check for intersecting corners.

How related techniques differ 113 simulates a continuous sheet of cloth.187 uses a single page-opening angle to drive its supports. Origami produces the final form by folding a sheet along several specified creases.

Source evidence The creator mentions skeletal rigging, skin weights, and fold keyframes. Rigid paper panels are one option for a procedural demonstration.

Research references · [C4D Yizhihua · Rigging an origami animation](https://www.douyin.com/video/7113818883319975201) · [Research and clip evaluation criteria](references/expansion.en.html#new-188)

**Adaptable production prompt**

~~~text
Create a 151-frame shot at 24 fps (1280 × 720) using Continuous-Crease Origami. Reference scene: An indigo sheet folds in half along its center crease. Two corners tuck in along diagonal creases, then the middle opens to form a hollow paper boat.
Implementation: Define a paper mesh, crease axes and parent-child relationships. Rotate each facet rigidly around its crease. Apply intersecting folds in order and keep corresponding edges equal in length.
Timing: Try 0.25–0.45 seconds per fold. Start the next one when the previous fold is near its limit. Hold the formed bow for about 0.4 seconds before changing the view.
Review: If the paper looks like a lump of soft rubber, draw a test grid on each panel. The squares should keep straight edges and change direction only at folds. Orbit the camera to check for intersecting corners. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-189"></a>

## 189 Warp-and-Weft Weaving

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Layered reveal / Handmade
- **Use cases**　Product showcase / Tutorial / Opening
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 137 frames · silent · [MP4](media/189.mp4) · [HTML](atlas.en.html#entry-189)

- **In this clip**　The shuttle and beater follow different timings. Each new row reverses the over-under order of the threads.
- **Source**　[craft.js](studio/craft.js) · `python3 studio/make.py 189 --output out`
- **Reference scene**　Undyed warp threads stretch across a loom as indigo and terracotta weft travel back and forth. Each new row is beaten up to the cloth edge, and the over-and-under order reverses.
- **Uses or shot design**　A bag fabric starts with a few warp threads. A weft thread crosses them and is beaten into place, gradually forming a recognizable check.
- **Visual intent**　Start close enough to one group of crossings to read the over–under–over sequence. Pull back afterward to show the overall weave and density.
- **Implementation**　Give warp and weft threads separate paths and thickness. Use the weave pattern to decide which thread is on top at each crossing. Animate shuttle travel, thread placement and beat-up in sequence, keeping finished cells fixed.
- **Timing and parameters**　Pass the first weft in about 0.35 seconds. Keep the beat-up to 2–4 frames at 24 fps. Later rows can accelerate, but retain a clear close-up of one over-under crossing.
- **Troubleshooting**　If the fabric resembles two transparent grids, correct occlusion and contact shadows at the crossings. Follow a single weft thread: which thread passes in front should switch according to the weave draft.

How related techniques differ 028 duplicates primitives.113 focuses on the motion of a piece of fabric. Weaving actually generates the over-and-under order of the threads.

Source evidence The source provides a visual reference for the weave. Driving thread growth and beating the weft into place from a weave draft is this guide's animation strategy.

Research references · [Zashiren Bu Tiaoshi · A weaving effect in Cinema 4D](https://www.douyin.com/video/7015749998419660044) · [Research and clip evaluation criteria](references/expansion.en.html#new-189)

**Adaptable production prompt**

~~~text
Create a 137-frame shot at 24 fps (1280 × 720) using Warp-and-Weft Weaving. Reference scene: Undyed warp threads stretch across a loom as indigo and terracotta weft travel back and forth. Each new row is beaten up to the cloth edge, and the over-and-under order reverses.
Implementation: Give warp and weft threads separate paths and thickness. Use the weave pattern to decide which thread is on top at each crossing. Animate shuttle travel, thread placement and beat-up in sequence, keeping finished cells fixed.
Timing: Pass the first weft in about 0.35 seconds. Keep the beat-up to 2–4 frames at 24 fps. Later rows can accelerate, but retain a clear close-up of one over-under crossing.
Review: If the fabric resembles two transparent grids, correct occlusion and contact shadows at the crossings. Follow a single weft thread: which thread passes in front should switch according to the weave draft. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-190"></a>

## 190 Tendril Search and Coiling

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Motion
- **Perceptual effect**　Lifelike / Layered reveal
- **Use cases**　Narrative shot / Atmospheric background / Tutorial
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 150 frames · silent · [MP4](media/190.mp4) · [HTML](atlas.en.html#entry-190)

- **In this clip**　A shoot meets the copper support and climbs a helix. Front and back segments alternate as the camera follows the growing tip.
- **Source**　[craft.js](studio/craft.js) · `python3 studio/make.py 190 --output out`
- **Reference scene**　A fresh shoot finds a copper rod in a greenhouse. The camera moves close to the point of contact as a bright green tendril passes behind the rod, reappears on the other side, and climbs through two complete coils.
- **Uses or shot design**　The tip of a climbing vine searches through the air. On touching a support it starts growing around the rod, while older sections stay anchored.
- **Visual intent**　Draw attention to the growing tip and the new leaves. Contact with the support should visibly change the motion so viewers can point to where the tendril gripped the rod.
- **Implementation**　Represent the growing stem with a curve extended by arc length. Let the tip explore. On first contact, switch growth to cylinder-local coordinates and pin established contact nodes.
- **Timing and parameters**　In a 2.5-second test, spend the first 30% searching, then grow another 1–1.5 turns after contact. Constrain each turn’s radius by both the rod radius and the stem thickness.
- **Troubleshooting**　If the entire vine slides like a snake, lock the stem sections already in contact to the rod's local coordinates. Step through the motion and check that the first coil stays at its original height.

How related techniques differ 023 reveals an existing drawing. Here, contact with an obstacle changes the tendril's subsequent growth path.

Source evidence The creator filmed 28 days of plant growth. Searching for support, detecting contact, and coiling translate the natural behavior into an animation.

Research references · [Xiaogang Jinshu Studio · Crop vines growing in time-lapse](https://www.douyin.com/video/7484903292900740404) · [Research and clip evaluation criteria](references/expansion.en.html#new-190)

**Adaptable production prompt**

~~~text
Create a 150-frame shot at 24 fps (1280 × 720) using Tendril Search and Coiling. Reference scene: A fresh shoot finds a copper rod in a greenhouse. The camera moves close to the point of contact as a bright green tendril passes behind the rod, reappears on the other side, and climbs through two complete coils.
Implementation: Represent the growing stem with a curve extended by arc length. Let the tip explore. On first contact, switch growth to cylinder-local coordinates and pin established contact nodes.
Timing: In a 2.5-second test, spend the first 30% searching, then grow another 1–1.5 turns after contact. Constrain each turn’s radius by both the rod radius and the stem thickness.
Review: If the entire vine slides like a snake, lock the stem sections already in contact to the rod's local coordinates. Step through the motion and check that the first coil stays at its original height. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-191"></a>

## 191 Nucleation and the Freezing Front

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Physics
- **Perceptual effect**　Layered reveal / Lifelike
- **Use cases**　Tutorial / Product showcase / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/191.mp4) · [HTML](atlas.en.html#entry-191)

- **In this clip**　The drop is a ray-marched 3D teardrop, and rays refract into it and out again, so the panorama behind it appears inverted. Each surface point gets a freezing order from its spherical distance to the nucleation point plus noise; it switches to ice only after the front passes, with a fern texture mapped in the same angular coordinates.
- **Source**　[films/191/film.js](studio/films/191/film.js) · `node guide/kit/kit.mjs render studio/films/191 --force`
- **Reference scene**　A dewdrop hangs from a snowy twig at dawn, holding an upside-down image of a lamp-lit cabin. A snowflake touches it, ice spreads from that point until the cabin is sealed away, and a small icy tip pushes out at the bottom.
- **Uses or shot design**　A single freezing point appears in a transparent droplet on a cold stage. The front advances outward until the entire drop loses its original transparency.
- **Visual intent**　The lit window inside the drop registers first, then the ice chasing in from a single white point. When the last round pocket of water closes over that window, it is clear the drop has frozen solid.
- **Implementation**　Compute an arrival time for every surface point: distance from the nucleation point, plus low-frequency noise, plus a Gaussian delay wherever you want freezing to finish last. Use it to switch refraction, roughness and fern detail, and draw a thin bright rim along the front.
- **Timing and parameters**　The snowflake lands at 1.25 s with a white flash of about 4 frames and a ripple across the liquid. The front finishes between 1.25 and 4.34 s, with fern tips running about 0.34 radians ahead. The tip springs out at 4.46 s, and a band of dawn light sweeps the ice from 4.75 to 5.55 s.
- **Troubleshooting**　If the ice looks like white fog, darken its body color, keep the phase boundary crisp and brighten only the ferns. Apply the ripple to unfrozen areas only. Build the drop from tangent-continuous shapes, or horizontal seams will show in the refraction.
- **Playback check**　Pause at 2.9 s: one side of the front is fern-patterned ice and the other still holds a sharp inverted image. Watch the window inside the drop; it should not close until after 3.9 s.

How related techniques differ 156 accumulates falling snow on a surface.123 produces a pattern by diffusion. In this shot, the liquid changes phase in place and the change propagates.

Source evidence The creator describes high-speed capture of nucleation, lateral growth at the interface, and complete freezing. The teaching shot's timing is illustrative.

Research references · [Qianyanlang High-Speed Cameras · Droplet nucleation and ice-crystal growth at an interface](https://www.douyin.com/video/7645154647887465763) · [Research and clip evaluation criteria](references/expansion.en.html#new-191)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Nucleation and the Freezing Front. Reference scene: A dewdrop hangs from a snowy twig at dawn, holding an upside-down image of a lamp-lit cabin. A snowflake touches it, ice spreads from that point until the cabin is sealed away, and a small icy tip pushes out at the bottom.
Implementation: Compute an arrival time for every surface point: distance from the nucleation point, plus low-frequency noise, plus a Gaussian delay wherever you want freezing to finish last. Use it to switch refraction, roughness and fern detail, and draw a thin bright rim along the front.
Timing: The snowflake lands at 1.25 s with a white flash of about 4 frames and a ripple across the liquid. The front finishes between 1.25 and 4.34 s, with fern tips running about 0.34 radians ahead. The tip springs out at 4.46 s, and a band of dawn light sweeps the ice from 4.75 to 5.55 s.
Review: Pause at 2.9 s: one side of the front is fern-patterned ice and the other still holds a sharp inverted image. Watch the window inside the drop; it should not close until after 3.9 s. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-192"></a>

## 192 Ferrofluid Peaks

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Showy / Lifelike
- **Use cases**　Product showcase / Tutorial / Music synchronization
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/192.mp4) · [HTML](atlas.en.html#entry-192)

- **In this clip**　The surface is a heightfield: hexagonally spaced cones scaled by an envelope centered under the magnet, baked to a texture each frame and then ray-marched. The black liquid is shaped almost entirely by reflections, with a softbox and two strip lights narrowing into slivers on the peaks.
- **Source**　[films/192/film.js](studio/films/192/film.js) · `node guide/kit/kit.mjs render studio/films/192 --force`
- **Reference scene**　A dish of black ferrofluid sits on a sunflower-yellow studio sweep. A red horseshoe magnet comes down, the surface bulges into spikes that chase it, and when the magnet jerks away it drags up two black threads and takes a tuft with it.
- **Uses or shot design**　A black droplet settles into a smooth low mound. A nearby magnet pulls its top into a cluster of distinct peaks that subside when the magnet moves away.
- **Visual intent**　The red magnet and the calm black pool read first, then the surface swells and splits into spikes, so it is obvious the magnet is pulling it. The stretched threads at the lift are the payoff.
- **Implementation**　Derive each lattice point's peak height from the source position and shift the lattice by about half the source movement, so peaks trade places. Lean the tips slightly toward the source and damp the relaxation separately.
- **Timing and parameters**　Peaks rise from 0.55 to 1.25 s and the magnet travels sideways from 1.4 to 3.4 s, with the cluster lagging about 0.14 s. It presses lowest by 4.0 s and lifts at 4.3 s; the threads thin and break within about 0.4 s before ripples die out.
- **Troubleshooting**　If the black liquid looks grey or yellow, drop the ambient reflection below a fifth and keep only the lamps bright. If it looks like a pin cushion, make the cone flanks concave and widen the bases. Bake the heightfield to a texture if shader compilation is slow.
- **Playback check**　Pause at 3.85 s: tips should lean toward the magnet and bases should still join into one surface. Step through the frames after 4.3 s to see the threads neck before they snap.

How related techniques differ 115 shows flowing and splashing liquid. Here an external field creates stable peaks that sink again when it weakens.

Source evidence The physical demonstration provides a shape reference. The field-strength threshold and constraints on the peaks are visual approximations.

Research references · [Quchuang Laboratory · A magnet draws ferrofluid into spikes](https://www.douyin.com/video/7617848728115842304) · [Research and clip evaluation criteria](references/expansion.en.html#new-192)

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Ferrofluid Peaks. Reference scene: A dish of black ferrofluid sits on a sunflower-yellow studio sweep. A red horseshoe magnet comes down, the surface bulges into spikes that chase it, and when the magnet jerks away it drags up two black threads and takes a tuft with it.
Implementation: Derive each lattice point's peak height from the source position and shift the lattice by about half the source movement, so peaks trade places. Lean the tips slightly toward the source and damp the relaxation separately.
Timing: Peaks rise from 0.55 to 1.25 s and the magnet travels sideways from 1.4 to 3.4 s, with the cluster lagging about 0.14 s. It presses lowest by 4.0 s and lifts at 4.3 s; the threads thin and break within about 0.4 s before ripples die out.
Review: Pause at 3.85 s: tips should lean toward the magnet and bases should still join into one surface. Step through the frames after 4.3 s to see the threads neck before they snap. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-193"></a>

## 193 Granular Deposition and Slope Failure

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Calm / Lifelike
- **Use cases**　Data explanation / Tutorial / Product showcase
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 137 frames · silent · [MP4](media/193.mp4) · [HTML](atlas.en.html#entry-193)

- **In this clip**　Sand is stored as two-pixel columns, each grain with a color and shade; when neighboring columns differ by more than the critical slope, the top grain moves downhill. Snapshots are simulated in advance and painted as pixels, with rolling grains drawn on top.
- **Source**　[films/193/film.js](studio/films/193/film.js) · `node guide/kit/kit.mjs render studio/films/193 --force`
- **Reference scene**　Sand art in a glass bottle on a sunny windowsill. A funnel lays colored sand in layers, the cone sharpens and slumps three times, then the funnel lifts away and a cork drops in.
- **Uses or shot design**　A thin stream from an hourglass falls on the top of a sand pile. As the peak grows, the slope briefly slides and the base spreads.
- **Visual intent**　A thin colored stream and a sharpening cone read first, then the peak suddenly gives way and drags the colors across the slope. Color changes keep each slump visible inside the bottle.
- **Implementation**　Use a critical slope near 1.14 while building, drop it to 0.28 during a slide and cap the grains moved per step so the collapse takes time. Cut the feed to 4% while sliding.
- **Timing and parameters**　Sand starts at 0.15 s and slides at 1.55, 2.9 and 4.15 s, each about 0.45 s. Feed stops at 4.45 s, the funnel lifts, the cork falls from 4.6 s and seats at 4.95 s with two small bounces.
- **Troubleshooting**　If the pile grows into a thin tower, check that the relaxation loop does not stop early on a flat top. If slides are invisible, lower the sliding slope, spread the grain moves over more frames and pause the feed.
- **Playback check**　Step through 4.15 to 4.4 s: the tip should blunt and the foot should spread while buried color layers stay put.

How related techniques differ 108 allows drifting dust to disappear.104 controls a burst of emitted material. Here incoming grains make a lasting deposit that can trigger local slope failure.

Source evidence The installation description mentions falling digits, accumulating sand, and adjustable parameters. The angle of repose is a general starting point for a test shot.

Research references · [Wuxi Maiding Technology Co., Ltd. · Falling time and a sand-grain clock](https://www.douyin.com/video/7613335644227554594) · [Research and clip evaluation criteria](references/expansion.en.html#new-193)

**Adaptable production prompt**

~~~text
Create a 137-frame shot at 24 fps (1280 × 720) using Granular Deposition and Slope Failure. Reference scene: Sand art in a glass bottle on a sunny windowsill. A funnel lays colored sand in layers, the cone sharpens and slumps three times, then the funnel lifts away and a cork drops in.
Implementation: Use a critical slope near 1.14 while building, drop it to 0.28 during a slide and cap the grains moved per step so the collapse takes time. Cut the feed to 4% while sliding.
Timing: Sand starts at 0.15 s and slides at 1.55, 2.9 and 4.15 s, each about 0.45 s. Feed stops at 4.45 s, the funnel lifts, the cork falls from 4.6 s and seats at 4.95 s with two small bounces.
Review: Step through 4.15 to 4.4 s: the tip should blunt and the foot should spread while buried color layers stay put. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-194"></a>

## 194 Viscous Liquid Bridge Thinning and Breakup

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Smooth / Lifelike
- **Use cases**　Product showcase / Tutorial / Action highlight
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/194.mp4) · [HTML](atlas.en.html#entry-194)

- **In this clip**　The thread is a surface of revolution: its neck radius shrinks over time, with an exponential meniscus at each fixed attachment point. After the break it becomes two stubs, each growing a bead as it recoils, over a heightfield pool whose reflections bend with the ripples.
- **Source**　[films/194/film.js](studio/films/194/film.js) · `node guide/kit/kit.mjs render studio/films/194 --force`
- **Reference scene**　On a cherry-blossom pink dessert table, a gold-rimmed white bowl holds dark chocolate. A strawberry is lifted out on a gold pick, trailing a thread that thins and snaps; the top end retracts into the tip, the bottom drops back and three ripples spread.
- **Uses or shot design**　As a spoon lifts away from honey, a thick liquid bridge links the underside to the pool. Its middle narrows, then each end retracts after the bridge breaks.
- **Visual intent**　The red berry rising from dark liquid reads first, then the thread gets finer against a clean pink wall and holds just short of breaking. The snap and the ripples are the payoff.
- **Implementation**　Drive the minimum neck radius with its own curve and keep it above zero until the break. Break at 46% of the height above the pool, recoil the upper stub with an eased overshoot and let the lower one free-fall.
- **Timing and parameters**　Lifting starts at 0.35 s, the tip clears the surface near 1.1 s and the thread stays connected until 3.05 s. The top retracts within 0.36 s, the bottom lands 0.33 s after the break and the three rings follow 0.21 s apart.
- **Troubleshooting**　If it stretches like a rubber band, thin the neck much faster than the ends and keep the menisci thick. If the neck gets lost, clear the background and add a tall strip light behind it. If the pool looks grey, dim the ambient reflections and keep only lamps bright.
- **Playback check**　Pause at 3.02 s: the thread must run unbroken from berry to pool, and on the next frame both ends must have left the break point. Count three rings.

How related techniques differ 115 covers fluid motion in general.027 shows a rope that remains intact. A liquid bridge changes connectivity when the neck breaks.

Source evidence The source uses honey filaments to illustrate viscosity. The procedural breakup criterion is an approximation for the shot.

Research references · [Hengmei Laboratory · Honey filaments and rheology](https://www.douyin.com/video/7591680966112955674) · [Research and clip evaluation criteria](references/expansion.en.html#new-194)

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Viscous Liquid Bridge Thinning and Breakup. Reference scene: On a cherry-blossom pink dessert table, a gold-rimmed white bowl holds dark chocolate. A strawberry is lifted out on a gold pick, trailing a thread that thins and snaps; the top end retracts into the tip, the bottom drops back and three ripples spread.
Implementation: Drive the minimum neck radius with its own curve and keep it above zero until the break. Break at 46% of the height above the pool, recoil the upper stub with an eased overshoot and let the lower one free-fall.
Timing: Lifting starts at 0.35 s, the tip clears the surface near 1.1 s and the thread stays connected until 3.05 s. The top retracts within 0.36 s, the bottom lands 0.33 s after the break and the three rings follow 0.21 s apart.
Review: Pause at 3.02 s: the thread must run unbroken from berry to pool, and on the next frame both ends must have left the break point. Count three rings. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-195"></a>

## 195 Thin-Film Rupture and Bubble Popping

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Sudden / Lifelike
- **Use cases**　Action highlight / Tutorial / Narrative shot
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 110 frames · audio · [MP4](media/195.mp4) · [HTML](atlas.en.html#entry-195)

- **In this clip**　The film is a gently breathing sphere shaded with interference colors from its local thickness plus sky and sun reflections. The hole is defined by angular distance from the contact point, with a thickened white rim; each droplet launches when the rim reaches it.
- **Source**　[films/195/film.js](studio/films/195/film.js) · `node guide/kit/kit.mjs mix studio/films/195 && node guide/kit/kit.mjs render studio/films/195 --force`
- **Reference scene**　A noon courtyard with a cactus in a yellow pot against a cobalt wall. An iridescent bubble wobbles in, meets a long spine and opens from that point; the rim sweeps across it, the film bursts into droplets and the flower on top shakes.
- **Uses or shot design**　Leave space around the first opening so slow playback shows both the retreating rim and its spray of fine droplets.
- **Visual intent**　A whole bubble and a spine aimed at it read first, so the viewer waits for the touch. The rupture is slowed until the hole can be seen spreading over a curved surface.
- **Implementation**　Grow the hole angle from zero past a half turn and test near and far surfaces with their own normals. Give droplets the outward normal plus a tangential velocity pointing away from the contact.
- **Timing and parameters**　The bubble drifts in and slows until it touches at 2.875 s, and the film is gone 11 frames later. Droplets fall with drag for 0.6 to 1.7 s, the flower settles in about 1 s and the clip ends at 4.6 s.
- **Troubleshooting**　If it looks like a fade, pause mid-rupture and confirm that intact film, hole and rim share one frame. If the bubble looks like marble, lower the thickness noise frequency and use broad swirling bands.
- **Playback check**　Pause at 3.05 s: film on the left, empty space on the right, a white rim between. Background brightness stays constant and the pop lands on the first open frame.

How related techniques differ 026 splits and merges shapes.115 focuses on splashing water. Here a hole starts at one point on a two-dimensional liquid film, which then retracts along its original curved surface.

Source evidence The slow-motion footage shows the rupturing film and fine droplets. Surface distance and the frame count for educational slow motion are suggested parameters.

Research references · [Yulin Science and Technology Museum · The full sequence of a bubble bursting](https://www.douyin.com/video/7170988221143207199) · [Research and clip evaluation criteria](references/expansion.en.html#new-195)

**Adaptable production prompt**

~~~text
Create a 110-frame shot at 24 fps (1280 × 720) using Thin-Film Rupture and Bubble Popping. Reference scene: A noon courtyard with a cactus in a yellow pot against a cobalt wall. An iridescent bubble wobbles in, meets a long spine and opens from that point; the rim sweeps across it, the film bursts into droplets and the flower on top shakes.
Implementation: Grow the hole angle from zero past a half turn and test near and far surfaces with their own normals. Give droplets the outward normal plus a tangential velocity pointing away from the contact.
Timing: The bubble drifts in and slows until it touches at 2.875 s, and the film is gone 11 frames later. Droplets fall with drag for 0.6 to 1.7 s, the flower settles in about 1 s and the clip ends at 4.6 s.
Review: Pause at 3.05 s: film on the left, empty space on the right, a white rim between. Background brightness stays constant and the pop lands on the first open frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-196"></a>

## 196 Inflation with Seam Constraints

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Playful / Layered reveal
- **Use cases**　Opening / Product showcase / Captions
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/196.mp4) · [HTML](atlas.en.html#entry-196)

- **In this clip**　A membrane height is solved inside the outline of the eight, with flat heat seals and two fixed counters. That heightfield pushes out a front and back mesh; low pressure deepens wrinkles and bends the top over. Room reflections shape the foil.
- **Source**　[films/196/film.js](studio/films/196/film.js) · `node guide/kit/kit.mjs render studio/films/196 --force`
- **Reference scene**　A living room before a birthday, with a tomato-red wall, pale wood floor and a big window. A limp gold foil figure eight sits on an electric pump, swells upright in three pushes, then lets go of the nozzle, floats and pulls its ribbon tight.
- **Uses or shot design**　Inflate flat festive lettering from within. The strokes thicken first, with the edge seams and counters constraining the shapes into readable balloon letters.
- **Visual intent**　The pump light tells the viewer what is coming, and the eight stands up push by push as speckled highlights join into long arcs. The float and the taut ribbon finish it.
- **Implementation**　Raise the solved height to the power 0.42 for steep edges and a full middle. Build pressure in three eased steps with short holds, and let the bottom fill before the top.
- **Timing and parameters**　The pump starts at 0.45 s, the three pushes peak at 1.0, 1.85 and 2.75 s, then ringing settles in about 0.3 s. It releases at 3.05 s, rises over 0.72 s and sways gently until 5.4 s.
- **Troubleshooting**　If it reads as uniform scaling, pin seams and counters and change only thickness and wrinkles. If highlights merge into a blur, add a few dark bands to the reflected environment.
- **Playback check**　Compare 0.7 s with 2.9 s: both counters and the seam stay crisp, speckle turns into continuous arcs along the strokes and the shadow thickens with it.

How related techniques differ 114 emphasizes a soft body's compression and rebound under load. Here internal pressure drives the increase in volume while seams constrain the shape.

Source evidence The source title identifies balloon lettering. Internal pressure and welded seams are reconstruction choices made for this guide.

Research references · [Shen Shiliu Visuals · Animated balloon letters in Cinema 4D](https://www.douyin.com/video/7651936043448421641) · [Research and clip evaluation criteria](references/expansion.en.html#new-196)

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Inflation with Seam Constraints. Reference scene: A living room before a birthday, with a tomato-red wall, pale wood floor and a big window. A limp gold foil figure eight sits on an electric pump, swells upright in three pushes, then lets go of the nozzle, floats and pulls its ribbon tight.
Implementation: Raise the solved height to the power 0.42 for steep edges and a full middle. Build pressure in three eased steps with short holds, and let the bottom fill before the top.
Timing: The pump starts at 0.45 s, the three pushes peak at 1.0, 1.85 and 2.75 s, then ringing settles in about 0.3 s. It releases at 3.05 s, rises over 0.72 s and sways gently until 5.4 s.
Review: Compare 0.7 s with 2.9 s: both counters and the seam stay crisp, speckle turns into continuous arcs along the strokes and the shadow thickens with it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-197"></a>

## 197 Alternating Vortex Shedding (Kármán Vortex Street)

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Rhythmic / Lifelike
- **Use cases**　Tutorial / Data explanation / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/197.mp4) · [HTML](atlas.en.html#entry-197)

- **In this clip**　The wind is a lattice Boltzmann simulation on a 960×540 grid at a Reynolds number near 180. Clouds are not stored as color; only each parcel's upstream coordinate is advected and used to sample cell noise. Dry air off the island and strong rotation thin the deck.
- **Source**　[films/197/film.js](studio/films/197/film.js) · `node guide/kit/kit.mjs render studio/films/197 --force`
- **Reference scene**　A noon satellite view: trade-wind cumulus drifts left to right past a brown-green island, and in its lee the cloud deck rolls into vortices, one side then the other, that travel downstream.
- **Uses or shot design**　Water flows past a fixed cylinder. Vortices shed successively from opposite sides downstream and form a long, staggered wake.
- **Visual intent**　The island and the straight incoming clouds read first; the eye follows the first bend downstream and picks up the alternating rhythm on its own.
- **Implementation**　Run over twenty thousand steps to establish shedding, then fill the domain with upstream coordinates; advance 32 steps and four advections per frame. Swap over-stretched areas for thin even cloud.
- **Timing and parameters**　The 6 s clip covers about one and a half shedding periods with the two sides half a period apart. Features move about 5 px per frame while the camera pushes in only 7%.
- **Troubleshooting**　If both sides pulse together, check that the island shape and the initial disturbance are asymmetric enough to start shedding. If fine detail shimmers or forms tight rings, fade fine noise by coordinate stretch.
- **Playback check**　On any frame the eyes should alternate above and below the axis with opposite rotation, while upstream clouds stay straight.

How related techniques differ 109 depicts a general flow field.162 winds around a common axis into a funnel. Here vortices detach alternately from opposite sides of an obstacle and travel downstream.

Source evidence The source explains a vortex flowmeter. Tracer vortices can illustrate the phenomenon. A quantitative visualization requires a reliable flow field.

Research references · [Tanjing Huagong · How a vortex flowmeter works](https://www.douyin.com/video/7711205043734629658) · [Research and clip evaluation criteria](references/expansion.en.html#new-197)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Alternating Vortex Shedding (Kármán Vortex Street). Reference scene: A noon satellite view: trade-wind cumulus drifts left to right past a brown-green island, and in its lee the cloud deck rolls into vortices, one side then the other, that travel downstream.
Implementation: Run over twenty thousand steps to establish shedding, then fill the domain with upstream coordinates; advance 32 steps and four advections per frame. Swap over-stretched areas for thin even cloud.
Timing: The 6 s clip covers about one and a half shedding periods with the two sides half a period apart. Features move about 5 px per frame while the camera pushes in only 7%.
Review: On any frame the eyes should alternate above and below the axis with opposite rotation, while upstream clouds stay straight. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-198"></a>

## 198 Vibrating-Plate Sand Patterns (Chladni Figures)

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Layered reveal / Showy
- **Use cases**　Tutorial / Data explanation / Music synchronization
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · audio · [MP4](media/198.mp4) · [HTML](atlas.en.html#entry-198)

- **In this clip**　Free-boundary Laplacian eigenmodes are solved on the violin outline as an illustrative stand-in for plate modes. Over 13,000 grains hop with the local amplitude and drift toward quiet zones; inside the nodal band they only jitter. Positions are precomputed.
- **Source**　[films/198/film.js](studio/films/198/film.js) · `node guide/kit/kit.mjs mix studio/films/198 && node guide/kit/kit.mjs render studio/films/198 --force`
- **Reference scene**　On a walnut violin maker's bench in morning light, an unvarnished spruce top is strewn with black sand. A bow at the waist sounds a low note and the sand gathers into crossed lines; a higher note throws it into curves and an olive-shaped ring.
- **Uses or shot design**　Start with loose sand on a vibrating plate. At a steady frequency the grains collect into symmetrical curves. Changing frequency rearranges the pattern.
- **Visual intent**　A loose layer of sand reads first; when the bow moves and the note starts, grains flee the shaking areas and the lines join up, then break apart and rebuild at the new pitch.
- **Implementation**　Scale hop size by normalized amplitude, nearly freeze grains under a threshold, drag them down the amplitude gradient and discard any hop that leaves the plate. Separate each shadow by hop height.
- **Timing and parameters**　The bow plays 165 Hz from 0.7 to 2.95 s and 298 Hz from 3.35 to 5.55 s. Each figure forms in about 1.5 s and the old lines loosen in about half a second. The sound is synthesized to match.
- **Troubleshooting**　If the lines look drawn on, keep slight jitter inside the band and reduce the drag. If it looks like a particle puzzle, overlay the zero lines of the mode. Label it illustrative for science use.
- **Playback check**　Pause at 2.6 and 5.0 s: both figures should be left-right symmetric with grains clearly smaller than the lines, and the pitch change should coincide with the sand jumping.

How related techniques differ 105 samples points from a specified shape.147 maps frequency bands to lights. Here the pattern is determined by the nodes of the plate's vibration mode.

Source evidence The original is a physical experiment. An educational approximation and a measurable experiment on a real plate are both possible.

Research references · [Guilin Chuangfang Education · Chladni figure experiment](https://www.douyin.com/video/7473387423653793051) · [Research and clip evaluation criteria](references/expansion.en.html#new-198)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Vibrating-Plate Sand Patterns (Chladni Figures). Reference scene: On a walnut violin maker's bench in morning light, an unvarnished spruce top is strewn with black sand. A bow at the waist sounds a low note and the sand gathers into crossed lines; a higher note throws it into curves and an olive-shaped ring.
Implementation: Scale hop size by normalized amplitude, nearly freeze grains under a threshold, drag them down the amplitude gradient and discard any hop that leaves the plate. Separate each shadow by hop height.
Timing: The bow plays 165 Hz from 0.7 to 2.95 s and 298 Hz from 3.35 to 5.55 s. Each figure forms in about 1.5 s and the old lines loosen in about half a second. The sound is synthesized to match.
Review: Pause at 2.6 and 5.0 s: both figures should be left-right symmetric with grains clearly smaller than the lines, and the pitch change should coincide with the sand jumping. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-199"></a>

## 199 Sankey Flow Redistribution

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Smooth
- **Use cases**　Data explanation / Tutorial / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 146 frames · silent · [MP4](media/199.mp4) · [HTML](atlas.en.html#entry-199)

- **In this clip**　Nine bands use one scale and a fixed station order. The East Station to Wharf flow stays visible while totals update.
- **Source**　[finale.js](studio/finale.js) · `python3 studio/make.py 199 --output out`
- **Reference scene**　Two periods of passenger flow share one station order. The widths of three bands change continuously, letting viewers trace the increase from East Station to the pier back along its colored band.
- **Uses or shot design**　Show an energy-use breakdown changing from one quarter to the next. Branch widths follow the values, letting viewers track where a given flow went.
- **Visual intent**　Put the largest change in one easily tracked band and use the others as references. Keep node order and color meanings fixed. Key values should remain readable after the widths change.
- **Implementation**　Supply source, target and value for each link. Match stable link IDs across periods. Update flow each frame before calculating node-side band widths and stacking positions, keeping thicknesses, labels and totals consistent.
- **Timing and parameters**　Hold the initial state for about 0.7 seconds, transition over 0.7–1 second and hold final values for 1 second. Annotate small flows when needed. Use the same width scale for every comparable link.
- **Troubleshooting**　If viewers notice only that lines move, follow one link frame by frame and compare its source value, band width, and destination. Check for negative widths, unexplained crossings, and labels that jump to the final value early.

How related techniques differ 052 shows a relationship propagating through a network.048 ranks items by bar length. A Sankey diagram stacks flow bands of different weights at each node.

Source evidence The original screen recording builds a static Sankey diagram from a three-column link table. Interpolating between quarters and checking totals on every frame are additions for this guide.

Research references · [Xinxin · Building a Sankey diagram from a link table](https://www.douyin.com/video/7690421509747248425) · [Research and clip evaluation criteria](references/expansion.en.html#new-199)

**Adaptable production prompt**

~~~text
Create a 146-frame shot at 24 fps (1280 × 720) using Sankey Flow Redistribution. Reference scene: Two periods of passenger flow share one station order. The widths of three bands change continuously, letting viewers trace the increase from East Station to the pier back along its colored band.
Implementation: Supply source, target and value for each link. Match stable link IDs across periods. Update flow each frame before calculating node-side band widths and stacking positions, keeping thicknesses, labels and totals consistent.
Timing: Hold the initial state for about 0.7 seconds, transition over 0.7–1 second and hold final values for 1 second. Annotate small flows when needed. Use the same width scale for every comparable link.
Review: If viewers notice only that lines move, follow one link frame by frame and compare its source value, band width, and destination. Check for negative widths, unexplained crossings, and labels that jump to the final value early. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-200"></a>

## 200 Pendulum Waves from Detuned Oscillators

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Rhythmic / Calm
- **Use cases**　Music synchronization / Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 198 frames · silent · [MP4](media/200.mp4) · [HTML](atlas.en.html#entry-200)

- **In this clip**　Fifteen suspended balls travel on circular arcs at eight through twenty-two cycles per eight seconds, meeting again in phase.
- **Source**　[finale.js](studio/finale.js) · `python3 studio/make.py 200 --output out`
- **Reference scene**　Fifteen brass pendulum bobs release together, each with a slightly different frequency. The array splits into rows and produces a traveling wave, then comes back into phase after eight seconds.
- **Uses or shot design**　Release a row of pendulums ordered by length. They start nearly aligned, form a traveling wave, then briefly align again.
- **Visual intent**　Viewers should first see the individual bobs, then read a large wave running through the array. Keep the pivots and background baseline stationary, and color-code just a few rods for reference.
- **Implementation**　Give each oscillator a fixed pivot and independent natural frequency, starting from one common phase. For a chosen reunion time, set adjacent frequency differences to its reciprocal and choose compatible initial phases.
- **Timing and parameters**　For an eight-second cycle, use fᵢ = (8 + i)/8 Hz with equal starting phases. All oscillators return to that phase at 8 seconds. For a gentler wave, lengthen the entire cycle proportionally while keeping an integer number of oscillations.
- **Troubleshooting**　If the motion looks like staggered copies of the same animation, compare the two end oscillators side by side for one cycle. They should complete different numbers of swings. Compare the first and last frames to verify that their original phase relationship returns.

How related techniques differ 005 Staggered motion usually delays elements moving at the same speed.112 describes a single spring. Here the collective pattern comes from phase differences that build up between oscillators of different frequencies.

Source evidence The original clip demonstrates the frequencies of steel strips of different heights. Multiple oscillators, exact realignment, and an eight-second cycle are extensions developed for this example.

Research references · [Kejiao Xiong · Frequency demonstration with steel strips of different heights](https://www.douyin.com/video/7532449061639687467) · [Research and clip evaluation criteria](references/expansion.en.html#new-200)

**Adaptable production prompt**

~~~text
Create a 198-frame shot at 24 fps (1280 × 720) using Pendulum Waves from Detuned Oscillators. Reference scene: Fifteen brass pendulum bobs release together, each with a slightly different frequency. The array splits into rows and produces a traveling wave, then comes back into phase after eight seconds.
Implementation: Give each oscillator a fixed pivot and independent natural frequency, starting from one common phase. For a chosen reunion time, set adjacent frequency differences to its reciprocal and choose compatible initial phases.
Timing: For an eight-second cycle, use fᵢ = (8 + i)/8 Hz with equal starting phases. All oscillators return to that phase at 8 seconds. For a gentler wave, lengthen the entire cycle proportionally while keeping an integer number of oscillations.
Review: If the motion looks like staggered copies of the same animation, compare the two end oscillators side by side for one cycle. They should complete different numbers of swings. Compare the first and last frames to verify that their original phase relationship returns. Deliver runnable code and the rendered MP4.
~~~

## Implementation and research references

**Object Motion and Performance Timing**　[W3C easing functions](https://www.w3.org/TR/css-easing-1/) · [GSAP timeline skill](https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-timeline/SKILL.md)

**Titles and Typography**　[GSAP plugin skill](https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-plugins/SKILL.md) · [SVG path specification](https://www.w3.org/TR/SVG2/paths.html)

**Captions, Callouts, and Pointers**　[Remotion captions skill](https://github.com/remotion-dev/skills/blob/a3f4098a2afd0e13f6a6f8c8760e275f75457ea9/skills/remotion-captions/SKILL.md) · [libass rendering interface](https://github.com/libass/libass/blob/841c52561c39df6767e3948efa8e5307efb11f1f/libass/ass.h)

**Paths, Vectors, and Contour Morphing**　[SVG path specification](https://www.w3.org/TR/SVG2/paths.html) · [Flubber shape interpolation](https://github.com/veltman/flubber/blob/0cadadf3eb15cd5b2ec7c45c70601ff88b76a6c3/README.md)

**Masks and Local Reveals**　[W3C compositing and blending](https://www.w3.org/TR/compositing-1/) · [Canvas pixel compositing](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation) · [GL Transitions specification](https://github.com/gl-transitions/gl-transitions/blob/4b62c75b05a43738c4919d8e037b1250fb13f7c2/README.md)

**Interface Interaction and Layout Changes**　[GSAP Flip layout transitions](https://gsap.com/docs/v3/Plugins/Flip/) · [GSAP timeline skill](https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-timeline/SKILL.md)

**Multiple Views and Window Layouts**　[FFmpeg filter documentation](https://github.com/FFmpeg/FFmpeg/blob/b8da6e3cba7ed9033edcec8387ec56efecb3e8e2/doc/filters.texi) · [W3C compositing and blending](https://www.w3.org/TR/compositing-1/) · [Remotion transition guidelines](https://github.com/remotion-dev/skills/blob/a3f4098a2afd0e13f6a6f8c8760e275f75457ea9/skills/remotion-markup/transitions.md)

**Charts, Metrics, and Explanatory Diagrams**　[D3 lines and curves](https://d3js.org/d3-shape/line) · [D3 scales](https://d3js.org/d3-scale) · [Manim animation system](https://docs.manim.community/en/stable/guides/deep_dive.html)

**Maps, Routes, and Geographic Storytelling**　[D3 geographic paths](https://d3js.org/d3-geo/path) · [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) · [Remotion maps skill](https://github.com/remotion-dev/skills/blob/a3f4098a2afd0e13f6a6f8c8760e275f75457ea9/skills/remotion-maps/SKILL.md)

**Frame-by-Frame Drawing and 2D Styles**　[painted-animation Skill](https://github.com/tuzhechen2005/opus-video-skills/blob/dafed5bd55eb8bca01baeff2b059cab2446cf042/skills/painted-animation/SKILL.md) · [Aseprite frame animation and sprite sheets](https://github.com/aseprite/aseprite) · [algorithmic-art Skill](https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/algorithmic-art/SKILL.md)

**Shot Transitions**　[GL Transitions specification](https://github.com/gl-transitions/gl-transitions/blob/4b62c75b05a43738c4919d8e037b1250fb13f7c2/README.md) · [FFmpeg filter documentation](https://github.com/FFmpeg/FFmpeg/blob/b8da6e3cba7ed9033edcec8387ec56efecb3e8e2/doc/filters.texi) · [Remotion transition guidelines](https://github.com/remotion-dev/skills/blob/a3f4098a2afd0e13f6a6f8c8760e275f75457ea9/skills/remotion-markup/transitions.md) · [video-shotcraft shot card skill](https://github.com/Vincentwei1021/video-shotcraft/blob/1152363da5c824b32dba6d8a2ef7f935b677e445/SKILL.md)

**Time Remapping and Editing Rhythm**　[OpenTimelineIO editorial timelines](https://github.com/AcademySoftwareFoundation/OpenTimelineIO) · [FFmpeg filter documentation](https://github.com/FFmpeg/FFmpeg/blob/b8da6e3cba7ed9033edcec8387ec56efecb3e8e2/doc/filters.texi) · [motion-graphics Skill](https://github.com/igorls/motion-graphics/blob/c5cf0b711e6b3f4209d739d2ffca13d710cd40c4/skills/motion-graphics/SKILL.md)

**Camera Movement, Parallax, and Focus**　[Three.js perspective camera](https://threejs.org/docs/pages/PerspectiveCamera.html) · [Three.js post-processing project](https://github.com/pmndrs/postprocessing) · [OpenCV geometric transformations](https://github.com/opencv/opencv/blob/4a401fd4aa7200166868da4a7e84566a04daa238/modules/imgproc/include/opencv2/imgproc.hpp) · [video-shotcraft shot card skill](https://github.com/Vincentwei1021/video-shotcraft/blob/1152363da5c824b32dba6d8a2ef7f935b677e445/SKILL.md)

**3D Objects, Structures, and Scenes**　[Three.js animation system](https://github.com/mrdoob/three.js/blob/1d3772857eb8970ce24b3757980c5e9d46c0d6ff/src/animation/AnimationMixer.js) · [Three.js perspective camera](https://threejs.org/docs/pages/PerspectiveCamera.html) · [Blender rendering manual](https://docs.blender.org/manual/en/4.5/render/index.html)

**Characters, Rigs, and Facial Performance**　[Three.js animation system](https://github.com/mrdoob/three.js/blob/1d3772857eb8970ce24b3757980c5e9d46c0d6ff/src/animation/AnimationMixer.js) · [Spine skeletal animation runtimes](https://github.com/EsotericSoftware/spine-runtimes)

**Particles, Flocks, and Environmental Emitters**　[three.quarks particle system](https://github.com/Alchemist0823/three.quarks/blob/9d0445c5949c7da570f412ad7007efecd0357886/packages/three.quarks/src/ParticleSystem.ts) · [algorithmic-art Skill](https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/algorithmic-art/SKILL.md)

**Physics, Deformation, and Volumetric Simulation**　[Matter.js engine updates and time stepping](https://github.com/liabru/matter-js/blob/b8ee71cd7f9b49f53639ddaedd6254f1929bcbe5/src/core/Engine.js) · [Blender physics simulation manual](https://docs.blender.org/manual/en/4.5/physics/index.html)

**Procedural Textures, Surfaces, and Print**　[algorithmic-art Skill](https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/algorithmic-art/SKILL.md) · [p5.riso color separation examples](https://github.com/antiboredom/p5.riso/blob/a033edb2080bd937e16c3a4f0bbc81930c33da36/examples/Animation/sketch.js) · [Blender procedural texture nodes](https://docs.blender.org/manual/en/4.5/render/shader_nodes/textures/index.html)

**Lighting, Shadows, and Lens Effects**　[Three.js post-processing project](https://github.com/pmndrs/postprocessing) · [Blender rendering manual](https://docs.blender.org/manual/en/4.5/render/index.html)

**Color, Image Styles, and Signal Distortion**　[PixiJS Filters](https://github.com/pixijs/filters/blob/e9d1ca987864f121680bb0d7e9612c05b37748de/README.md) · [OpenColorIO color management](https://github.com/AcademySoftwareFoundation/OpenColorIO) · [FFmpeg filter documentation](https://github.com/FFmpeg/FFmpeg/blob/b8da6e3cba7ed9033edcec8387ec56efecb3e8e2/doc/filters.texi)

**Tracking, Keying, and Live-Action Compositing**　[OpenCV video tracking](https://github.com/opencv/opencv/blob/4a401fd4aa7200166868da4a7e84566a04daa238/modules/video/include/opencv2/video/tracking.hpp) · [OpenCV geometric transformations](https://github.com/opencv/opencv/blob/4a401fd4aa7200166868da4a7e84566a04daa238/modules/imgproc/include/opencv2/imgproc.hpp) · [W3C compositing and blending](https://www.w3.org/TR/compositing-1/)

**Audio-Driven Visuals**　[Meyda audio features](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/docs/audio-features.md) · [librosa beat tracking](https://librosa.org/doc/0.11.0/generated/librosa.beat.beat_track.html) · [Remotion captions skill](https://github.com/remotion-dev/skills/blob/a3f4098a2afd0e13f6a6f8c8760e275f75457ea9/skills/remotion-captions/SKILL.md) · [motion-graphics Skill](https://github.com/igorls/motion-graphics/blob/c5cf0b711e6b3f4209d739d2ffca13d710cd40c4/skills/motion-graphics/SKILL.md)

[Six production workflows](references/methods.en.html) · [GitHub projects and skills](references/github.en.html) · [Douyin sample audit and conflicts](references/research.en.html) · [Catalogue expansion and acceptance criteria](references/expansion.en.html)
