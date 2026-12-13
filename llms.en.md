# Motion Atlas · Making Video with Code

LLM edition · English · [HTML](index.en.html) · [简体中文](llms.zh.md)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/001.mp4) · [HTML](index.en.html#entry-001)

- **In this clip**　The swallows cross the lake during the hold. The location tag accelerates back out along its entrance path.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 001 --output out`
- **Reference scene**　A mountain ridge reflects in the lake at dusk. A location label slides in from the left across the dark bank, then slides out after a flock of swallows passes.
- **Uses or shot design**　An object enters from the edge and slows to a stop. Often used for lower thirds and information straps.
- **Visual intent**　The wide mountain-and-lake view establishes dusk. The label settles over the dark lower bank, leaving viewers free to look back up at the lake once they have read the place name.
- **Implementation**　Interpolate the position between the two endpoints. Set separate easing curves for the entrance and exit.
- **Timing and parameters**　Leave the frame clear for 0.3 seconds, then slide the label in from the left over 0.4 seconds, slowing through the final quarter of the distance. Try a 1.3–1.8 second hold depending on the length of the place name. The exit can be as short as 0.25 seconds.
- **Troubleshooting**　If the label seems to hit a wall, begin decelerating earlier and leave at least half a character's width between its resting position and the left edge. At normal speed there should be time to read the name. On its final visible frame the trailing edge should still be moving left.
- **Playback check**　Hold long enough for viewers to read the label. Its trailing edge should remain visible until it passes out of frame.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Slide In and Slide Out. Reference scene: A mountain ridge reflects in the lake at dusk. A location label slides in from the left across the dark bank, then slides out after a flock of swallows passes.
Implementation: Interpolate the position between the two endpoints. Set separate easing curves for the entrance and exit.
Timing: Leave the frame clear for 0.3 seconds, then slide the label in from the left over 0.4 seconds, slowing through the final quarter of the distance. Try a 1.3–1.8 second hold depending on the length of the place name. The exit can be as short as 0.25 seconds.
Review: Hold long enough for viewers to read the label. Its trailing edge should remain visible until it passes out of frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-002"></a>

## 002 Pop-In Scale

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Playful / Sudden / Focused
- **Use cases**　Opening / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 108 frames · silent · [MP4](media/002.mp4) · [HTML](index.en.html#entry-002)

- **In this clip**　The wheat emblem overshoots once. Paper and ink then move together as the camera eases toward the bag.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 002 --output out`
- **Reference scene**　A baguette pokes out of a brown paper bag in slanting light on a windowsill. A vermilion wheat-ear stamp pops larger on the bag, then settles.
- **Uses or shot design**　An element grows from small to large, briefly overshoots its final scale, then settles.
- **Visual intent**　The round stamp appears printed in the middle of the bread bag. The design attracts attention first, and its small lettering becomes readable as the stamp settles.
- **Implementation**　Express the damped spring or piecewise scale curve as a function of frame number. Keep the anchor point fixed.
- **Timing and parameters**　Start at 70% of final size, overshoot to 108% in 0.16 seconds, then settle back to 100% over 0.18 seconds. Scale about the center of the stamp and keep the paper grain stationary.
- **Troubleshooting**　If the stamp bounces repeatedly like a floating button, remove the second bounce and reduce the overshoot. Watch the distance from its edge to a fold in the bag. It should stay fixed once the stamp settles.
- **Playback check**　The final size holds steady, and the overshoot keeps the small lettering inside the frame.

**Adaptable production prompt**

~~~text
Create a 108-frame shot at 24 fps (1280 × 720) using Pop-In Scale. Reference scene: A baguette pokes out of a brown paper bag in slanting light on a windowsill. A vermilion wheat-ear stamp pops larger on the bag, then settles.
Implementation: Express the damped spring or piecewise scale curve as a function of frame number. Keep the anchor point fixed.
Timing: Start at 70% of final size, overshoot to 108% in 0.16 seconds, then settle back to 100% over 0.18 seconds. Scale about the center of the stamp and keep the paper grain stationary.
Review: The final size holds steady, and the overshoot keeps the small lettering inside the frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-003"></a>

## 003 Anticipation and Launch

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Sudden / Fast
- **Use cases**　Character performance / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 110 frames · silent · [MP4](media/003.mp4) · [HTML](index.en.html#entry-003)

- **In this clip**　The fox crouches, stretches in flight and tucks its feet to land. Loose leaves follow a beat later.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 003 --output out`
- **Reference scene**　Morning light filters through the firs. A red fox fixes its gaze on the bushes to the right, rocks back on its haunches and springs across the grass.
- **Uses or shot design**　The subject draws back slightly in the opposite direction, then accelerates toward its target.
- **Visual intent**　The fox points its eyes and muzzle toward the bushes on the right, then rocks back on its haunches. This makes the long forward leap the accented beat.
- **Implementation**　Set three key poses for anticipation, push-off and braking, and give each its own duration.
- **Timing and parameters**　Have the fox draw back about a quarter of its body length over 0.3 seconds. Once its hind feet push off, it should pass its original position within 0.15 seconds. Hold the low pose for about 2 frames before launch so the anticipation reads.
- **Troubleshooting**　If the fox looks as though it slides backward, pin the hind feet at their contact points before lowering the shoulders and back. Play just the anticipation. The viewer should already expect a leap to the right.
- **Playback check**　The anticipation move is smaller than the main action, and viewers can tell which way the subject will go.

**Adaptable production prompt**

~~~text
Create a 110-frame shot at 24 fps (1280 × 720) using Anticipation and Launch. Reference scene: Morning light filters through the firs. A red fox fixes its gaze on the bushes to the right, rocks back on its haunches and springs across the grass.
Implementation: Set three key poses for anticipation, push-off and braking, and give each its own duration.
Timing: Have the fox draw back about a quarter of its body length over 0.3 seconds. Once its hind feet push off, it should pass its original position within 0.15 seconds. Hold the low pose for about 2 frames before launch so the anticipation reads.
Review: The anticipation move is smaller than the main action, and viewers can tell which way the subject will go. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-004"></a>

## 004 Arcing Flight

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Smooth / Playful
- **Use cases**　Opening / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/004.mp4) · [HTML](index.en.html#entry-004)

- **In this clip**　The nose follows the tangent to the flight path. The lip of the post box hides it on arrival.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 004 --output out`
- **Reference scene**　A paper airplane leaves a wooden table, arcs over the city rooftops and comes to rest at the opening of a coral-colored mailbox.
- **Uses or shot design**　An element follows a curved path around a foreground object or into a target.
- **Visual intent**　The plane leaves the table corner and clears the roofs. At the top of the arc its silhouette has open sky behind it, and the viewer can already pick out the mailbox as its destination.
- **Implementation**　Evaluate a Bézier curve for position and use its tangent for heading. Sample by arc length for constant speed.
- **Timing and parameters**　Place the apex about 55% of the way along the path. Near the apex, leave roughly one plane length of clearance above the roof. Ease through the last 20% of the distance, pitching the nose down with the tangent.
- **Troubleshooting**　If the trajectory kinks at the apex, lengthen the tangent handles on both sides and reduce the change in heading between consecutive frames. Follow the nose through the turn. It should turn smoothly and approach the mailbox without drifting sideways.
- **Playback check**　Orientation changes continuously around bends, and the element does not accelerate abruptly at the endpoint.

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Arcing Flight. Reference scene: A paper airplane leaves a wooden table, arcs over the city rooftops and comes to rest at the opening of a coral-colored mailbox.
Implementation: Evaluate a Bézier curve for position and use its tangent for heading. Sample by arc length for constant speed.
Timing: Place the apex about 55% of the way along the path. Near the apex, leave roughly one plane length of clearance above the roof. Ease through the last 20% of the distance, pitching the nose down with the tangent.
Review: Orientation changes continuously around bends, and the element does not accelerate abruptly at the endpoint. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-005"></a>

## 005 Staggered Motion

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/005.mp4) · [HTML](index.en.html#entry-005)

- **In this clip**　Each card narrows as it turns. Staggered rows of arms lift fragments of the sunset into alignment.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 005 --output out`
- **Reference scene**　Spectators lift placards row by row, their arms carrying a wave through the stands until the cards form a seascape at sunset.
- **Uses or shot design**　Similar objects respond in sequence or progressively outward from the center.
- **Visual intent**　The cards flip in a wave from left to right. Only when the final column settles do the scattered patches of color resolve into a sunset.
- **Implementation**　Offset each object's local start frame by its index or its distance from the center.
- **Timing and parameters**　Try a 0.22-second flip for each column, with adjacent columns starting 0.06–0.09 seconds apart. Hold the complete picture for about 0.6 seconds. If you add columns, shorten the gap between starts first.
- **Troubleshooting**　If several columns seem to flash at once, increase the gap between adjacent start frames. At thumbnail size, the direction of the wave should read before the outline of the sunset.
- **Playback check**　Even with more objects, the last one still has time to settle.

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Staggered Motion. Reference scene: Spectators lift placards row by row, their arms carrying a wave through the stands until the cards form a seascape at sunset.
Implementation: Offset each object's local start frame by its index or its distance from the center.
Timing: Try a 0.22-second flip for each column, with adjacent columns starting 0.06–0.09 seconds apart. Hold the complete picture for about 0.6 seconds. If you add columns, shorten the gap between starts first.
Review: Even with more objects, the last one still has time to settle. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-006"></a>

## 006 Squash and Stretch

- **Family**　Object Motion and Performance Timing
- **Effect type**　Physics
- **Perceptual effect**　Playful / Rhythmic
- **Use cases**　Character performance / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 108 frames · silent · [MP4](media/006.mp4) · [HTML](index.en.html#entry-006)

- **In this clip**　Squash and stretch preserve the silhouette’s area. The cast shadow tightens on contact and the leaf keeps bouncing.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 006 --output out`
- **Reference scene**　Window light falls across the kitchen tiles. A fresh orange with its leaf attached drops onto a stone countertop, squashes, rebounds, and settles after a second contact.
- **Uses or shot design**　A shape flattens under load and stretches as it leaves the ground, giving it a sense of weight.
- **Visual intent**　The countertop provides a fixed contact line. The orange's downward motion turns into a squash that spreads it sideways, then it rebounds to a nearly round shape.
- **Implementation**　Scale along both axes about the contact point. The changes can approximately preserve area.
- **Timing and parameters**　Make the shape flattest 1–2 frames after contact. Compress its height to about 80% while widening it to about 125%. Restore the original proportions about 0.15 seconds after takeoff.
- **Troubleshooting**　If the orange seems to sink into the counter, move the squash pivot to the bottom and raise the silhouette on both sides as it flattens. Step through contact: the lowest point should touch the counter, with a gap appearing only on rebound.
- **Playback check**　The contact edge stays against the supporting surface. Products that need accurate representation retain their true proportions.

**Adaptable production prompt**

~~~text
Create a 108-frame shot at 24 fps (1280 × 720) using Squash and Stretch. Reference scene: Window light falls across the kitchen tiles. A fresh orange with its leaf attached drops onto a stone countertop, squashes, rebounds, and settles after a second contact.
Implementation: Scale along both axes about the contact point. The changes can approximately preserve area.
Timing: Make the shape flattest 1–2 frames after contact. Compress its height to about 80% while widening it to about 125%. Restore the original proportions about 0.15 seconds after takeoff.
Review: The contact edge stays against the supporting surface. Products that need accurate representation retain their true proportions. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-007"></a>

## 007 Follow-Through and Overlapping Action

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Lifelike / Smooth
- **Use cases**　Character performance / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/007.mp4) · [HTML](index.en.html#entry-007)

- **In this clip**　A sudden stop travels down the ribbon from its attachment to its free end.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 007 --output out`
- **Reference scene**　A mint-green scooter brakes beside the seaside railing. The red-and-white ribbon at its tail settles from the attachment point out to the tip.
- **Uses or shot design**　The main subject stops first, with the tail or attachments settling a little later.
- **Visual intent**　The scooter stops first. The ribbon catches up progressively from its root to its tip, with the loosest movement at the free end.
- **Implementation**　For each node in the chain, sample the driving trajectory at an earlier time. Increase the delay toward the tip.
- **Timing and parameters**　Take the frame where the wheels stop as time zero. Let the ribbon root follow the scooter, the middle lag by about 2 frames, and the tip by about 4–6 frames. Start by halving the amplitude on each successive swing.
- **Troubleshooting**　If the ribbon swings like a rigid wiper blade, reduce the swing at its root and put the widest arc in the final third. On the frame where the wheels stop, the ribbon tip should still be moving forward.
- **Playback check**　Motion at the tip dies away gradually, and the attachment point stays connected.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Follow-Through and Overlapping Action. Reference scene: A mint-green scooter brakes beside the seaside railing. The red-and-white ribbon at its tail settles from the attachment point out to the tip.
Implementation: For each node in the chain, sample the driving trajectory at an earlier time. Increase the delay toward the tip.
Timing: Take the frame where the wheels stop as time zero. Let the ribbon root follow the scooter, the middle lag by about 2 frames, and the tip by about 4–6 frames. Start by halving the amplitude on each successive swing.
Review: Motion at the tip dies away gradually, and the attachment point stays connected. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-008"></a>

## 008 Idle Breathing and Sway

- **Family**　Object Motion and Performance Timing
- **Effect type**　Motion
- **Perceptual effect**　Calm / Lifelike
- **Use cases**　Narrative shot / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/008.mp4) · [HTML](index.en.html#entry-008)

- **In this clip**　The lantern pivots about the hook. The flame and the pool of light in the grass brighten together.
- **Source**　[kinetic.js](studio/kinetic.js) · `python3 studio/make.py 008 --output out`
- **Reference scene**　A copper kerosene lantern hangs from a pine branch in the blue night. It sways slowly as the flame and its pool of light on the grass brighten and dim together.
- **Uses or shot design**　Add subtle cyclic motion to an otherwise still interface, ornament, or character.
- **Visual intent**　The lantern's hanging point stays fixed on the pine branch. The body sways gently and the flame brightens and dims slowly, with the surrounding trees visible throughout.
- **Implementation**　Drive scale or angle with a sine wave, fitting a whole number of cycles to the shot.
- **Timing and parameters**　For a 4-second loop, try one full swing, about 3° to either side of the suspension point. Vary the halo radius by about 5%, with its peak near the turnaround on one side.
- **Troubleshooting**　If the glow flashes like an alarm, reduce the brightness swing and broaden its peak. Play two loops back to back. The hanging point should stay on the branch and the brightness should carry smoothly across the seam.
- **Playback check**　Position and velocity meet at the loop point while the body text stays stationary.

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Idle Breathing and Sway. Reference scene: A copper kerosene lantern hangs from a pine branch in the blue night. It sways slowly as the flame and its pool of light on the grass brighten and dim together.
Implementation: Drive scale or angle with a sine wave, fitting a whole number of cycles to the shot.
Timing: For a 4-second loop, try one full swing, about 3° to either side of the suspension point. Vary the halo radius by about 5%, with its peak near the turnaround on one side.
Review: Position and velocity meet at the loop point while the body text stays stationary. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-009"></a>

## 009 Typewriter Reveal

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Opening / Captions / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/009.mp4) · [HTML](index.en.html#entry-009)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/010.mp4) · [HTML](index.en.html#entry-010)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/011.mp4) · [HTML](index.en.html#entry-011)

- **In this clip**　A gilded nib follows a resampled path. Downstrokes widen, then the pen returns to dot the i and underline the name.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 011 --output out`
- **Reference scene**　A coastal postcard opens on a wooden table. Blue-black ink traces the connected letters of Mira, dots the i and draws a long underline.
- **Uses or shot design**　A pen tip follows the original stroke order to complete a signature or inscription.
- **Visual intent**　Mira's name appears to flow from the pen in one continuous gesture. The connected letters form first. The dot over the i and the underline finish the signature.
- **Implementation**　Supply the stroke centerlines and their drawing order. Reveal the ink with a path clip and let pen pressure control stroke width.
- **Timing and parameters**　As a starting point, spend about 70% of the writing time on the letters, moving more slowly through turns than along straight strokes. Give the dot about 2 frames to land, then draw the underline from left to right in about 0.25 seconds.
- **Troubleshooting**　If ink appears beside the pen before it reaches a neighboring stroke, clip the two stroke segments separately and narrow the reveal. In slow motion, the second stroke at a crossing should appear only when the pen tip reaches it.
- **Playback check**　The turns follow the actual writing order, and thick strokes never reveal a neighboring stroke prematurely.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Animated Handwritten Signature. Reference scene: A coastal postcard opens on a wooden table. Blue-black ink traces the connected letters of Mira, dots the i and draws a long underline.
Implementation: Supply the stroke centerlines and their drawing order. Reveal the ink with a path clip and let pen pressure control stroke width.
Timing: As a starting point, spend about 70% of the writing time on the letters, moving more slowly through turns than along straight strokes. Give the dot about 2 frames to land, then draw the underline from left to right in about 0.25 seconds.
Review: The turns follow the actual writing order, and thick strokes never reveal a neighboring stroke prematurely. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-012"></a>

## 012 Outline-to-Fill Reveal

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Showy / Rhythmic / Focused
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 113 frames · silent · [MP4](media/012.mp4) · [HTML](index.en.html#entry-012)

- **In this clip**　Gold fills the hollow letters from below while concentric sound waves move behind the counters.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 012 --output out`
- **Reference scene**　On a poster for a late-night show, the four hollow letters of ECHO stand in front of concentric sound waves. After the accented beat, bright gold fills the strokes from the bottom up.
- **Uses or shot design**　Letter outlines appear first and fill on the accented beat.
- **Visual intent**　The ECHO letters first glow like fine metal wire. On the accented beat, gold fills the strokes, while the opening in the O still shows the dark background.
- **Implementation**　Draw the outline and fill on separate layers. Animate stroke progress and fill opacity frame by frame.
- **Timing and parameters**　Draw the outer contour in 0.5 seconds and hold the hollow shape for about 0.2 seconds. After the accented beat, bring the fill up over 3–5 frames, then immediately dim the outline.
- **Troubleshooting**　If the solid letters merge into a gold block, narrow the outline and glow, and confine the brightening to the strokes. At phone-preview size, the hole in the O and the opening in the C should both remain clear.
- **Playback check**　Narrow counters inside letters stay recognizable at the final delivery size.

**Adaptable production prompt**

~~~text
Create a 113-frame shot at 24 fps (1280 × 720) using Outline-to-Fill Reveal. Reference scene: On a poster for a late-night show, the four hollow letters of ECHO stand in front of concentric sound waves. After the accented beat, bright gold fills the strokes from the bottom up.
Implementation: Draw the outline and fill on separate layers. Animate stroke progress and fill opacity frame by frame.
Timing: Draw the outer contour in 0.5 seconds and hold the hollow shape for about 0.2 seconds. After the accented beat, bring the fill up over 3–5 frames, then immediately dim the outline.
Review: Narrow counters inside letters stay recognizable at the final delivery size. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-013"></a>

## 013 Closing Letter Spacing

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Opening / Ending
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 110 frames · silent · [MP4](media/013.mp4) · [HTML](index.en.html#entry-013)

- **In this clip**　Each letter closes its own gap. The coral flowers open as the type draws together.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 013 --output out`
- **Reference scene**　Five scattered black letterpress characters converge along the same baseline on a spring issue cover. A cluster of coral-red blossoms opens below the type area.
- **Uses or shot design**　Widely spaced letters draw together and lock into the finished title.
- **Visual intent**　The widely spaced letters of BLOOM draw together into the cover title. The central letter stays pinned in place while the letters on either side move toward it.
- **Implementation**　Save the final layout first. Give each letter an offset based on its distance from the center, then animate that offset to zero.
- **Timing and parameters**　Start the outer B and M about 0.7 character widths beyond their final positions. Offset the letters near the center by about half that distance. Settle them all within 0.5 seconds, slowing near the end.
- **Troubleshooting**　If the title shifts again just after the letters come together, set the final frame with the intended kerning, then work backward to each starting position. The middle O must stay fixed relative to the cover's centerline.
- **Playback check**　The final kerning matches the approved title.

**Adaptable production prompt**

~~~text
Create a 110-frame shot at 24 fps (1280 × 720) using Closing Letter Spacing. Reference scene: Five scattered black letterpress characters converge along the same baseline on a spring issue cover. A cluster of coral-red blossoms opens below the type area.
Implementation: Save the final layout first. Give each letter an offset based on its distance from the center, then animate that offset to zero.
Timing: Start the outer B and M about 0.7 character widths beyond their final positions. Offset the letters near the center by about half that distance. Settle them all within 0.5 seconds, slowing near the end.
Review: The final kerning matches the approved title. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-014"></a>

## 014 Rolling Type

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Retro / Rhythmic
- **Use cases**　Data explanation / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/014.mp4) · [HTML](index.en.html#entry-014)

- **In this clip**　The reels brake at different times, with the colon and reflected light held in place.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 014 --output out`
- **Reference scene**　Under a station canopy, a mechanical time display rolls from 04:18 to 06:42. The orange colon stays fixed as the digit wheels settle one after another.
- **Uses or shot design**　A column of characters rolls vertically until the selected digit or word stops within the window.
- **Visual intent**　Each hour and minute position has its own mechanical wheel. They settle into an aligned 06:42, with the colon providing a stationary reference.
- **Implementation**　Clip repeated columns of characters to fixed windows and interpolate each vertical offset to an exact cell boundary.
- **Timing and parameters**　Align the digits on cells of equal height. Let the minutes units wheel roll through more cells than the hours tens wheel. Stagger the stops by 0.08–0.12 seconds, then hold the reading for 0.6 seconds.
- **Troubleshooting**　If part of a neighboring digit still shows above or below the stopped display, snap the final offset to an integer multiple of the cell height and tighten the crop. Freeze the result and check that 0, 6, 4 and 2 share a baseline.
- **Playback check**　At rest, no edge of an adjacent cell shows and the digit positions have consistent widths.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Rolling Type. Reference scene: Under a station canopy, a mechanical time display rolls from 04:18 to 06:42. The orange colon stays fixed as the digit wheels settle one after another.
Implementation: Clip repeated columns of characters to fixed windows and interpolate each vertical offset to an exact cell boundary.
Timing: Align the digits on cells of equal height. Let the minutes units wheel roll through more cells than the hours tens wheel. Stagger the stops by 0.08–0.12 seconds, then hold the reading for 0.6 seconds.
Review: At rest, no edge of an adjacent cell shows and the digit positions have consistent widths. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-015"></a>

## 015 Footage Inside Letterforms

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Spatial depth / Showy
- **Use cases**　Opening / Transition
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/015.mp4) · [HTML](index.en.html#entry-015)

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
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/016.mp4) · [HTML](index.en.html#entry-016)

- **In this clip**　The copper baseline stays fixed while weight, width and slant change in separate phases.
- **Source**　[letter.js](studio/letter.js) · `python3 studio/make.py 016 --output out`
- **Reference scene**　On a typesetting table, the skeleton of WAVE expands sideways. Its strokes grow heavier and lean right while their feet stay on a brass-colored baseline.
- **Uses or shot design**　Vary a typeface's width, weight, or slant continuously to emphasize a change of tone.
- **Visual intent**　The narrow letters of WAVE gradually widen, gain weight and lean forward. The baseline and composing table stay fixed, so the change in weight is easy to see.
- **Implementation**　Choose a font with the required variation axes. Interpolate the axis values frame by frame while keeping the baseline fixed.
- **Timing and parameters**　Try a variation lasting about 0.8 seconds. Increase width in the first half, then bring weight and slant to their targets in the second half. Hold each end for about 0.3 seconds so the letterforms can be compared.
- **Troubleshooting**　If a letter's enclosed space closes up during the transition, reduce the final weight, then fine-tune the width axis. On the heaviest frame, check the opening inside the A, the inner angles of the W and the shared baseline.
- **Playback check**　Extreme weights preserve the counters, and neighboring text stays in place.

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Glyph Morph. Reference scene: On a typesetting table, the skeleton of WAVE expands sideways. Its strokes grow heavier and lean right while their feet stay on a brass-colored baseline.
Implementation: Choose a font with the required variation axes. Interpolate the axis values frame by frame while keeping the baseline fixed.
Timing: Try a variation lasting about 0.8 seconds. Increase width in the first half, then bring weight and slant to their targets in the second half. Hold each end for about 0.3 seconds so the letterforms can be compared.
Review: Extreme weights preserve the counters, and neighboring text stays in place. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-017"></a>

## 017 Word-by-Word Highlighting

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Focused / Rhythmic
- **Use cases**　Captions / Talking heads and interviews
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/017.mp4) · [HTML](index.en.html#entry-017)
- **English captions**　[WebVTT](media/captions/017.en.vtt)

- **In this clip**　A word-sized highlight uses the voice timing. The speaker’s pauses clear it without removing the line.
- **Source**　[caption.js](studio/caption.js) · `python3 studio/make.py 017 --output out`
- **Reference scene**　In a podcast studio on a rainy night, a speaker wears headphones beside the microphone. Each word lights up as it is spoken.
- **Uses or shot design**　The word being spoken changes color while the surrounding words remain visible for context.
- **Visual intent**　The complete subtitle line establishes where to read. The highlight follows the speaker from “The rain has stopped” to “set off,” with a breath at the comma.
- **Implementation**　Find the active word in a table of word-level start and end times. Lay out the whole line first, then change the active word's style.
- **Timing and parameters**　Mark the actual onset of each spoken word and change color over 1–2 frames around that onset. During the pause at the comma, keep the previous group highlighted or return to the base color. Switch when the speaker starts “we.”
- **Troubleshooting**　If the highlight leads the speaker's mouth, align the timing to a clearly articulated word onset and then check each word. The full sentence should read with the sound off. With the sound on, each highlight should coincide with the lip movement.
- **Playback check**　The highlights follow both fast delivery and pauses. Sentence-level SRT files need additional word timing.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Word-by-Word Highlighting. Reference scene: In a podcast studio on a rainy night, a speaker wears headphones beside the microphone. Each word lights up as it is spoken.
Implementation: Find the active word in a table of word-level start and end times. Lay out the whole line first, then change the active word's style.
Timing: Mark the actual onset of each spoken word and change color over 1–2 frames around that onset. During the pause at the comma, keep the previous group highlighted or return to the base color. Switch when the speaker starts “we.”
Review: The highlights follow both fast delivery and pauses. Sentence-level SRT files need additional word timing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-018"></a>

## 018 Karaoke Color Sweep

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Rhythmic / Smooth / Focused
- **Use cases**　Captions / Music synchronization
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/018.mp4) · [HTML](index.en.html#entry-018)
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
- **Media**　1280 × 720 · 24 fps · 168 frames · audio · [MP4](media/019.mp4) · [HTML](index.en.html#entry-019)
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
- **Media**　1280 × 720 · 24 fps · 118 frames · silent · [MP4](media/020.mp4) · [HTML](index.en.html#entry-020)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/021.mp4) · [HTML](index.en.html#entry-021)

- **In this clip**　A ring stays centered on the little pulley. The label trails the moving gear but remains inside the shot.
- **Source**　[caption.js](studio/caption.js) · `python3 studio/make.py 021 --output out`
- **Reference scene**　A bicycle glides past a workshop tool wall. The leader tip stays on the rear derailleur's pulley wheel while the label follows with a slight delay.
- **Uses or shot design**　A text bubble or arrow follows a moving person or component.
- **Visual intent**　The leader tip stays on the derailleur below the rear wheel. The label follows more slowly beside it, so viewers can read the text and still identify the part.
- **Implementation**　Supply tracked points or manual keyframes. Lay out the labels to avoid collisions and connect the leader lines to their anchors.
- **Timing and parameters**　Keep the leader tip on the part frame by frame, and smooth the label box's follow motion over about 0.12 seconds. When the vehicle body hides the part, retract the tip. Reconnect it once the same part reappears.
- **Troubleshooting**　If the line wanders between the rim and the gears, track a feature fixed to the derailleur housing. Follow only the tip as the bicycle passes the workbench. It should stay on the same part of the housing.
- **Playback check**　Before and after occlusion the leader points to the same subject. Label jitter should stay smaller than the movement it is tracking.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Tracked Callout and Leader Line. Reference scene: A bicycle glides past a workshop tool wall. The leader tip stays on the rear derailleur's pulley wheel while the label follows with a slight delay.
Implementation: Supply tracked points or manual keyframes. Lay out the labels to avoid collisions and connect the leader lines to their anchors.
Timing: Keep the leader tip on the part frame by frame, and smooth the label box's follow motion over about 0.12 seconds. When the vehicle body hides the part, retract the tip. Reconnect it once the same part reappears.
Review: Before and after occlusion the leader points to the same subject. Label jitter should stay smaller than the movement it is tracking. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-022"></a>

## 022 Circles and Highlighter Strokes

- **Family**　Captions, Callouts, and Pointers
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Handmade
- **Use cases**　Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/022.mp4) · [HTML](index.en.html#entry-022)

- **In this clip**　A chisel tip highlights the date. A red pen then follows an open loop around B12 and lifts off the card.
- **Source**　[caption.js](studio/caption.js) · `python3 studio/make.py 022 --output out`
- **Reference scene**　On a wooden table, a highlight sweeps across the check-in date on a camping reservation. A red pen then circles campsite B12.
- **Uses or shot design**　A drawn circle, underline, or transparent marker sweeps over a key field.
- **Visual intent**　The reservation directs the eye to the check-in date first, then to B12. The highlighter sits beneath the lettering, and a rim of white paper separates the campsite number from the red circle.
- **Implementation**　Construct the path from the target bounds. Reveal the brushstroke up to its current length and draw the body text on a separate layer.
- **Timing and parameters**　Sweep across the entire date in 0.3 seconds, pause for about 0.2 seconds, then circle B12 in 0.35 seconds. Start with about half a stroke width of clearance between the red circle and the digits.
- **Troubleshooting**　If the ink turns the digit 1 into a block, put the highlight under the type and enlarge the red circle. Zoom out to the whole page and check that the date and B12 still read in that order.
- **Playback check**　The order of highlights follows the narration and the marks leave the numbers legible.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Circles and Highlighter Strokes. Reference scene: On a wooden table, a highlight sweeps across the check-in date on a camping reservation. A red pen then circles campsite B12.
Implementation: Construct the path from the target bounds. Reveal the brushstroke up to its current length and draw the body text on a separate layer.
Timing: Sweep across the entire date in 0.3 seconds, pause for about 0.2 seconds, then circle B12 in 0.35 seconds. Start with about half a stroke width of clearance between the red circle and the digits.
Review: The order of highlights follows the narration and the marks leave the numbers legible. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-023"></a>

## 023 Draw-On Linework

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Opening / Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/023.mp4) · [HTML](index.en.html#entry-023)

- **In this clip**　Separate strokes build the rocks, tower, lantern room and small window. The beam switches on after the final stroke.
- **Source**　[traces.js](studio/traces.js) · `python3 studio/make.py 023 --output out`
- **Reference scene**　On a lighthouse blueprint, a white stroke runs from the rocks up the tower, around the balcony and into the lantern room. The last stroke closes the outline of a small window.
- **Uses or shot design**　A line extends gradually as though it were being drawn.
- **Visual intent**　The white line first establishes the lighthouse's tall silhouette on the rocks. The lantern room, doors and windows then identify its function. At every point, one advancing stroke is easy to follow.
- **Implementation**　Measure the total path length and reveal the path from its start using dashoffset or path trimming.
- **Timing and parameters**　Allow about half the time for the tower's silhouette, a quarter for the lantern room and the rest for the doors and windows. Start a new path after each pen lift and draw the fine window divisions a little faster.
- **Troubleshooting**　If a stray diagonal joins the roof to the door, separate their paths and disable drawing during the pen lift. Partway through, the tower should already be recognizable before the windowpanes are filled in.
- **Playback check**　The path segments follow a plausible stroke order, without a stray connecting line at closure.

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Draw-On Linework. Reference scene: On a lighthouse blueprint, a white stroke runs from the rocks up the tower, around the balcony and into the lantern room. The last stroke closes the outline of a small window.
Implementation: Measure the total path length and reveal the path from its start using dashoffset or path trimming.
Timing: Allow about half the time for the tower's silhouette, a quarter for the lantern room and the rest for the doors and windows. Start a new path after each pen lift and draw the fine window divisions a little faster.
Review: The path segments follow a plausible stroke order, without a stray connecting line at closure. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-024"></a>

## 024 Motion Path and Auto-Orientation

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Motion
- **Perceptual effect**　Smooth / Lifelike
- **Use cases**　Tutorial / Map tour
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/024.mp4) · [HTML](index.en.html#entry-024)

- **In this clip**　Arc length controls travel along the hairpins. The frame and handlebars turn separately as the bike slows into a bend.
- **Source**　[traces.js](studio/traces.js) · `python3 studio/make.py 024 --output out`
- **Reference scene**　On a contour map of a valley, a yellow road bike climbs a series of hairpin bends. The handlebars and front wheel turn with each bend.
- **Uses or shot design**　An arrow or small vehicle follows a curved route.
- **Visual intent**　The yellow bike stays on the valley road, its front wheel steering into each bend. Its route remains legible even where it crosses a dark mountain shadow.
- **Implementation**　Sample points by arc length and derive heading from the tangent through a sample on either side.
- **Timing and parameters**　Use equal-distance samples. Estimate heading from two points roughly half a bike length ahead of and behind the bike's center. Ease off before the hairpin and regain speed on the way out.
- **Troubleshooting**　If the bike suddenly turns 180°, unwrap its heading angles and shorten the tangent-sampling interval at tight bends. Freeze on the tightest turn. The bike's center should be on the road and its front wheel should point toward the exit.
- **Playback check**　The icon stays upright through tight bends and its center remains on the actual route.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Motion Path and Auto-Orientation. Reference scene: On a contour map of a valley, a yellow road bike climbs a series of hairpin bends. The handlebars and front wheel turn with each bend.
Implementation: Sample points by arc length and derive heading from the tangent through a sample on either side.
Timing: Use equal-distance samples. Estimate heading from two points roughly half a bike length ahead of and behind the bike's center. Ease off before the hairpin and regain speed on the way out.
Review: The icon stays upright through tight bends and its center remains on the actual route. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-025"></a>

## 025 Contour Morphing

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Smooth / Handmade
- **Use cases**　Opening / Transition
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/025.mp4) · [HTML](index.en.html#entry-025)

- **In this clip**　Each petal and notch maps to a star edge. The central opening stays cut through both paper and foil.
- **Source**　[traces.js](studio/traces.js) · `python3 studio/make.py 025 --output out`
- **Reference scene**　On a cutting mat, a five-petaled vermilion paper flower draws in around a fixed center. Five points gradually replace the curved petals while the central cutout remains visible.
- **Uses or shot design**　One closed silhouette changes continuously into another.
- **Visual intent**　The petals draw into star points while the paper and the center of the motif stay fixed. Viewers can follow an individual petal as it becomes a point.
- **Implementation**　Resample both outer contours and align their winding direction and starting points. Pair the holes contour by contour.
- **Timing and parameters**　Pair each petal tip with a star point, then match the notches. Complete the contraction in about 0.7 seconds. Keep the petal shoulders rounded through the first half and pull them into distinct points in the second.
- **Troubleshooting**　If the intermediate contours knot up, check both paths' winding directions and starting points, then rematch the neighboring notches. At 50% progress the outer edge should still form a single unbroken silhouette.
- **Playback check**　Intermediate shapes preserve the holes and avoid self-intersection.

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Contour Morphing. Reference scene: On a cutting mat, a five-petaled vermilion paper flower draws in around a fixed center. Five points gradually replace the curved petals while the central cutout remains visible.
Implementation: Resample both outer contours and align their winding direction and starting points. Pair the holes contour by contour.
Timing: Pair each petal tip with a star point, then match the notches. Complete the contraction in about 0.7 seconds. Keep the petal shoulders rounded through the first half and pull them into distinct points in the second.
Review: Intermediate shapes preserve the holes and avoid self-intersection. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-026"></a>

## 026 Shape Splitting and Merging

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Smooth / Dreamlike
- **Use cases**　Transition / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/026.mp4) · [HTML](index.en.html#entry-026)

- **In this clip**　A continuous field defines the ink surface. Its normals reflect the window as the necks form, separate and retract.
- **Source**　[traces.js](studio/traces.js) · `python3 studio/make.py 026 --output out`
- **Reference scene**　Under a magnifier on a print bench, a drop of indigo ink stretches into two narrow necks, breaks into three beads, and merges again along the wet tracks.
- **Uses or shot design**　One shape splits into several units, or several units merge in reverse.
- **Visual intent**　A drop of blue ink narrows to a neck and breaks into three beads. After a one-beat hold, the beads merge along the original line of travel. All three should remain countable as they split and reunite.
- **Implementation**　Specify which subcontours correspond, or reconstruct the isocontour from a distance field with multiple centers.
- **Timing and parameters**　Stretch the ink drop over 0.35 seconds, then pinch the connecting necks over 2–3 frames. Leave about half a small drop's diameter between neighboring drops. Hold the three drops for 0.3 seconds before merging them back inward.
- **Troubleshooting**　If tiny blue specks appear at separation, increase sampling precision, smooth the neck contours and spend less time in the nearly pinched-off state. Count frame by frame. There should be exactly three drops for several consecutive frames after the split.
- **Playback check**　Splitting leaves no stray specks, and the number of parts matches the design.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Shape Splitting and Merging. Reference scene: Under a magnifier on a print bench, a drop of indigo ink stretches into two narrow necks, breaks into three beads, and merges again along the wet tracks.
Implementation: Specify which subcontours correspond, or reconstruct the isocontour from a distance field with multiple centers.
Timing: Stretch the ink drop over 0.35 seconds, then pinch the connecting necks over 2–3 frames. Leave about half a small drop's diameter between neighboring drops. Hold the three drops for 0.3 seconds before merging them back inward.
Review: Splitting leaves no stray specks, and the number of parts matches the design. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-027"></a>

## 027 Rope and Cord Sway

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Physics
- **Perceptual effect**　Shaky / Lifelike
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/027.mp4) · [HTML](index.en.html#entry-027)

- **In this clip**　The reflected pulse reverses sign. Colored strands follow the rope and the wall shadow lags behind it.
- **Source**　[traces.js](studio/traces.js) · `python3 studio/make.py 027 --output out`
- **Reference scene**　Two brass wall hooks hold a braided cord in a practice room. A single arch-shaped wave travels left to right, inverts on reaching the fixed right end, and fades.
- **Uses or shot design**　A thin line transmits a wave like a length of rope.
- **Visual intent**　A crest travels from the left wall hook to the right and weakens after reflecting from the endpoint. The two hooks provide stationary references for the cord's motion.
- **Implementation**　Apply phase-shifted normal displacement along the path's arc length and taper it at both ends.
- **Timing and parameters**　Let the first crest travel the length of the rope in about 0.7 seconds. Try half the incident amplitude for the first reflection. Within one rope thickness of either end, taper the displacement to zero.
- **Troubleshooting**　If the entire rope seems to bob up and down, delay the crest's arrival according to distance from the left end. Keep an eye on the two fixed ends and the midpoint. The midpoint should receive two distinct pulses, first outbound and then reflected.
- **Playback check**　The fixed endpoint stays steady, and local displacement does not make the line width pulse.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Rope and Cord Sway. Reference scene: Two brass wall hooks hold a braided cord in a practice room. A single arch-shaped wave travels left to right, inverts on reaching the fixed right end, and fades.
Implementation: Apply phase-shifted normal displacement along the path's arc length and taper it at both ends.
Timing: Let the first crest travel the length of the rope in about 0.7 seconds. Try half the incident amplitude for the first reflection. Within one rope thickness of either end, taper the displacement to zero.
Review: The fixed endpoint stays steady, and local displacement does not make the line width pulse. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-028"></a>

## 028 Evenly Spaced Repeats and Arrays

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Rhythmic / Layered reveal / Handmade
- **Use cases**　Opening / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/028.mp4) · [HTML](index.en.html#entry-028)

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
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/029.mp4) · [HTML](index.en.html#entry-029)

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
- **Media**　1280 × 720 · 24 fps · 122 frames · silent · [MP4](media/030.mp4) · [HTML](index.en.html#entry-030)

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
- **Media**　1280 × 720 · 24 fps · 108 frames · silent · [MP4](media/031.mp4) · [HTML](index.en.html#entry-031)

- **In this clip**　The reveal starts at twelve o’clock. Each sector brings out peel, seeds, membranes and small highlights.
- **Source**　[masks.js](studio/masks.js) · `python3 studio/make.py 031 --output out`
- **Reference scene**　On a botanical print, a citrus cross section is revealed clockwise from twelve o'clock. Membranes and translucent juice sacs appear segment by segment.
- **Uses or shot design**　A circular area opens by angle, which can also indicate progress.
- **Visual intent**　The citrus segments fill in clockwise from twelve o'clock to form a complete cross section. The center and rind stay concentric, and the last segment completes the disc.
- **Implementation**　Compare each pixel's polar angle about the center with the current sweep angle, accounting for angle wraparound.
- **Timing and parameters**　Try a 360° sweep in about 0.8 seconds. Move slightly slower through the first and last 30° or so and keep the middle at constant speed. Align the zero angle with the boundary of the first segment, then hold the whole plate for 0.4 seconds.
- **Troubleshooting**　If a thin dark seam remains at twelve o'clock, use the same angle normalization throughout and display the full circle on the final frame. Watch the center of the fruit on playback. The first and last segments should share one edge.
- **Playback check**　The sweep starts on the correct line and opens from zero to a full ring without a seam.

**Adaptable production prompt**

~~~text
Create a 108-frame shot at 24 fps (1280 × 720) using Radial Scan and Sector Reveal. Reference scene: On a botanical print, a citrus cross section is revealed clockwise from twelve o'clock. Membranes and translucent juice sacs appear segment by segment.
Implementation: Compare each pixel's polar angle about the center with the current sweep angle, accounting for angle wraparound.
Timing: Try a 360° sweep in about 0.8 seconds. Move slightly slower through the first and last 30° or so and keep the middle at constant speed. Align the zero angle with the boundary of the first segment, then hold the whole plate for 0.4 seconds.
Review: The sweep starts on the correct line and opens from zero to a full ring without a seam. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-032"></a>

## 032 Spotlight Window and Magnifier

- **Family**　Masks and Local Reveals
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Focused / High contrast
- **Use cases**　Product showcase / Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/032.mp4) · [HTML](index.en.html#entry-032)

- **In this clip**　The loupe magnifies a crop of the same frame, keeping the screw slot aligned with the moving brass mechanism.
- **Source**　[masks.js](studio/masks.js) · `python3 studio/make.py 032 --output out`
- **Reference scene**　A watchmaker's loupe moves from the gear train to a slotted screw. The area of the movement directly beneath the glass appears magnified as the loupe moves.
- **Uses or shot design**　Darken the surroundings while illuminating or magnifying the important region.
- **Visual intent**　When the loupe stops over the screw, the watch movement is still recognizable outside the lens. Inside it, the screw slot and the surfaces of the gear teeth are clear.
- **Implementation**　Draw an inverse mask. Sample a high-resolution region of the original image separately, using the anchor point.
- **Timing and parameters**　Start with 1.6–2× magnification inside the lens and dim the area outside to about 60% brightness. Move from the gear to the screw in about 0.4 seconds, then hold on the center of the screw slot for about 0.6 seconds.
- **Troubleshooting**　If the magnified detail is offset from the part beneath it, drive the sampling center and the circular lens center from the same source-image coordinates. Pass the lens center over a screw. The slot should enlarge while its center stays in place.
- **Playback check**　The magnified window shows the exact area indicated by the leader.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Spotlight Window and Magnifier. Reference scene: A watchmaker's loupe moves from the gear train to a slotted screw. The area of the movement directly beneath the glass appears magnified as the loupe moves.
Implementation: Draw an inverse mask. Sample a high-resolution region of the original image separately, using the anchor point.
Timing: Start with 1.6–2× magnification inside the lens and dim the area outside to about 60% brightness. Move from the gear to the screw in about 0.4 seconds, then hold on the center of the screw slot for about 0.6 seconds.
Review: The magnified window shows the exact area indicated by the leader. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-033"></a>

## 033 Before-and-After Slider

- **Family**　Masks and Local Reveals
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Product showcase / Tutorial / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 122 frames · silent · [MP4](media/033.mp4) · [HTML](index.en.html#entry-033)

- **In this clip**　Two channel grades share one image. The handle moves over matching edges on the sofa, cushions and window.
- **Source**　[masks.js](studio/masks.js) · `python3 studio/make.py 033 --output out`
- **Reference scene**　A vertical slider moves back and forth across a living room. The sofa, cushions, and window frame stay aligned as the window light changes from cool cyan to warm amber.
- **Uses or shot design**　A divider shows two states of the same composition side by side.
- **Visual intent**　The divider moves across the same sofa and window frame, revealing the warm and cool grades on matching parts of each object. The slider marks the boundary between the two versions.
- **Implementation**　Register the two images, clip the upper layer at the slider position and draw the ruler in sync.
- **Timing and parameters**　Sweep from 15% to 85% of the frame width, taking about 0.8 seconds to cross the sofa. Pause for 0.4 seconds, then sweep back. Leave a sliver of the other version visible at both extremes for comparison.
- **Troubleshooting**　If a line jumps as the slider crosses the window frame, match the crops and scale using the window corners. As the divider passes a window bar, the straight line should stay continuous while the color temperature changes.
- **Playback check**　Align background features so viewers can attribute the difference to the change being shown.

**Adaptable production prompt**

~~~text
Create a 122-frame shot at 24 fps (1280 × 720) using Before-and-After Slider. Reference scene: A vertical slider moves back and forth across a living room. The sofa, cushions, and window frame stay aligned as the window light changes from cool cyan to warm amber.
Implementation: Register the two images, clip the upper layer at the slider position and draw the ruler in sync.
Timing: Sweep from 15% to 85% of the frame width, taking about 0.8 seconds to cross the sofa. Pause for 0.4 seconds, then sweep back. Leave a sliver of the other version visible at both extremes for comparison.
Review: Align background features so viewers can attribute the difference to the change being shown. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-034"></a>

## 034 Textured Dissolve

- **Family**　Masks and Local Reveals
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Showy / Dreamlike
- **Use cases**　Transition / Ending
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/034.mp4) · [HTML](index.en.html#entry-034)

- **In this clip**　A fixed noise field erodes the metallic wing veins. Hot edges and flying sparks follow the moving boundary.
- **Source**　[masks.js](studio/masks.js) · `python3 studio/make.py 034 --output out`
- **Reference scene**　A copper-foil moth on charcoal paper erodes diagonally. Fine amber particles travel along the wing veins as they break apart.
- **Uses or shot design**　A granular pattern progressively eats away the shape and can leave a narrow rim of afterglow.
- **Visual intent**　The copper-foil moth starts breaking up at one corner. Amber light travels along the vanishing edge while the intact wing veins stay still.
- **Implementation**　Compare a fixed spatial noise field with a time-varying threshold. Shade the narrow threshold band separately.
- **Timing and parameters**　Set the coarse erosion features to about one tenth of the wingspan, then add a little fine grain. Try about 0.9 seconds overall. Confine the bright edge to a narrow 3%–5% band around the current progress threshold.
- **Troubleshooting**　If the afterglow covers the entire moth, narrow the bright band and immediately dim areas that have disappeared. Watch one wingtip: the bright line should pass it just once, with no isolated flecks on the final frame.
- **Playback check**　The same texture erodes continuously over time, leaving no stray pixels at the end.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Textured Dissolve. Reference scene: A copper-foil moth on charcoal paper erodes diagonally. Fine amber particles travel along the wing veins as they break apart.
Implementation: Compare a fixed spatial noise field with a time-varying threshold. Shade the narrow threshold band separately.
Timing: Set the coarse erosion features to about one tenth of the wingspan, then add a little fine grain. Try about 0.9 seconds overall. Confine the bright edge to a narrow 3%–5% band around the current progress threshold.
Review: The same texture erodes continuously over time, leaving no stray pixels at the end. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-035"></a>

## 035 Card-to-Detail Expansion

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Product showcase / Tutorial / Map tour
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/035.mp4) · [HTML](index.en.html#entry-035)

- **In this clip**　The same lake image expands from the selected row into a wider crop before the route details arrive.
- **Source**　[interfaces.js](studio/interfaces.js) · `python3 studio/make.py 035 --output out`
- **Reference scene**　In a hiking-route list, the Pine Forest Loop card expands upward. Its mountain-lake thumbnail slides into the detail-page header in one continuous move, revealing the distance and route description.
- **Uses or shot design**　A list card opens into the detail area while shared elements move continuously between the two layouts.
- **Visual intent**　The same thumbnail for the Pine Forest Loop moves from its list row to the detail-page header so viewers can identify the route they opened.
- **Implementation**　Record the initial and final bounds. Apply the inverse position and scale differences, then interpolate those compensating transforms back to identity.
- **Timing and parameters**　Move the card frame toward its detail-view position over about 0.35 seconds. Keep the image cropped at its original aspect ratio throughout. Once the frame is about 70% of the way there, reveal the body text over 0.15 seconds.
- **Troubleshooting**　If the heading and trees grow wider, animate frame size, photo crop, and body text independently. Follow a single tree from the thumbnail to the header. Its framing should change while its proportions stay constant.
- **Playback check**　The thumbnail and detail view refer to the same item, and the body text keeps its horizontal proportions.

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Card-to-Detail Expansion. Reference scene: In a hiking-route list, the Pine Forest Loop card expands upward. Its mountain-lake thumbnail slides into the detail-page header in one continuous move, revealing the distance and route description.
Implementation: Record the initial and final bounds. Apply the inverse position and scale differences, then interpolate those compensating transforms back to identity.
Timing: Move the card frame toward its detail-view position over about 0.35 seconds. Keep the image cropped at its original aspect ratio throughout. Once the frame is about 70% of the way there, reveal the body text over 0.15 seconds.
Review: The thumbnail and detail view refer to the same item, and the body text keeps its horizontal proportions. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-036"></a>

## 036 Animated List Reordering

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/036.mp4) · [HTML](index.en.html#entry-036)

- **In this clip**　Each race number stays with its name. Two rows make room for 08, then 25 enters the ranking.
- **Source**　[interfaces.js](studio/interfaces.js) · `python3 studio/make.py 036 --output out`
- **Reference scene**　On a white cross-country timing board, green number 08 climbs past two runners from third place to first. Number 25 enters from the bottom.
- **Uses or shot design**　Existing items change places as new ones enter and old ones leave.
- **Visual intent**　Watch green number 08 pass two competitors and reach first place before number 25 enters from below. Each number stays attached to its row throughout.
- **Implementation**　Match the old and new layouts by stable data ID. Handle added, retained and removed items separately.
- **Timing and parameters**　Move number 08 up over 0.45 seconds while the other two rows make room. Bring in number 25 once a gap of about half a row has opened at the bottom. Keep each number and color attached to the same item through the swap.
- **Troubleshooting**　If the ranking becomes hard to follow as two rows pass, draw the green row in front and reduce the contrast of the unchanged rows. Pause midway and at the end. Green number 08 should keep the same name and result in both frames.
- **Playback check**　Items with the same name or rank keep their individual identities.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Animated List Reordering. Reference scene: On a white cross-country timing board, green number 08 climbs past two runners from third place to first. Number 25 enters from the bottom.
Implementation: Match the old and new layouts by stable data ID. Handle added, retained and removed items separately.
Timing: Move number 08 up over 0.45 seconds while the other two rows make room. Bring in number 25 once a gap of about half a row has opened at the bottom. Keep each number and color attached to the same item through the swap.
Review: Items with the same name or rank keep their individual identities. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-037"></a>

## 037 Cursor Click Feedback

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Playful
- **Use cases**　Product showcase / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/037.mp4) · [HTML](index.en.html#entry-037)

- **In this clip**　The press changes the icon, level and playback state on one frame. The playhead keeps moving.
- **Source**　[interfaces.js](studio/interfaces.js) · `python3 studio/make.py 037 --output out`
- **Reference scene**　In an audio editor, the pointer reaches the speaker button. A press sends out a ripple as the icon changes to mute and the audio preview falls silent.
- **Uses or shot design**　The pointer reaches a control. Pressing it creates a ripple or a change of state.
- **Visual intent**　The pointer settles on the speaker first. A single press triggers the ripple, and the muted icon remains as the final state.
- **Implementation**　Bind the pointer path, press frame and state change to the same event.
- **Timing and parameters**　Pause for about 0.12 seconds before clicking, then change state on the press frame. Over about 0.25 seconds, expand the ripple from the button center to a radius of about 70% of the button width and let it fade out.
- **Troubleshooting**　If the click seems to land beside the button, move the actual hit anchor to the arrow tip and originate the ripple at those coordinates. In slow motion, the tip should sit exactly at the center of the first expanding ring.
- **Playback check**　At the click, the pointer is inside the hit area and the feedback events occur in the intended order.

**Adaptable production prompt**

~~~text
Create a 115-frame shot at 24 fps (1280 × 720) using Cursor Click Feedback. Reference scene: In an audio editor, the pointer reaches the speaker button. A press sends out a ripple as the icon changes to mute and the audio preview falls silent.
Implementation: Bind the pointer path, press frame and state change to the same event.
Timing: Pause for about 0.12 seconds before clicking, then change state on the press frame. Over about 0.25 seconds, expand the ripple from the button center to a radius of about 70% of the button width and let it fade out.
Review: At the click, the pointer is inside the hit area and the feedback events occur in the intended order. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-038"></a>

## 038 Scroll and Snap

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/038.mp4) · [HTML](index.en.html#entry-038)

- **In this clip**　A fixed chapter bar frames the scrolling page. The focus scale and lens drawing settle with their heading.
- **Source**　[interfaces.js](studio/interfaces.js) · `python3 studio/make.py 038 --output out`
- **Reference scene**　A camera manual scrolls beneath a fixed contents bar. “Focus Distance” settles at the top of the page, with the near/far focusing diagram and its fields in place.
- **Uses or shot design**　A long page scrolls to a target field or page boundary.
- **Visual intent**　The manual scrolls beneath the fixed contents bar until “Focus Distance” comes to rest immediately below it. The reader can tell exactly which section is open.
- **Implementation**　Translate the content within its container, align the endpoint to the anchor and clip to the viewport.
- **Timing and parameters**　Scroll continuously through roughly the first 70% of the distance and decelerate over the final 30%. Offset the snap anchor by the table-of-contents height plus half a line of breathing room. Once settled, allow 0.8 seconds to read the heading and value.
- **Troubleshooting**　If the contents bar hides the target heading, include its height in the final scroll offset. Watch the bar and then the intended reading point. The bar should stay put, and the entire “Focusing distance” heading should be visible.
- **Playback check**　The target field is readable at the scroll endpoint, and fixed navigation stays still.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Scroll and Snap. Reference scene: A camera manual scrolls beneath a fixed contents bar. “Focus Distance” settles at the top of the page, with the near/far focusing diagram and its fields in place.
Implementation: Translate the content within its container, align the endpoint to the anchor and clip to the viewport.
Timing: Scroll continuously through roughly the first 70% of the distance and decelerate over the final 30%. Offset the snap anchor by the table-of-contents height plus half a line of breathing room. Once settled, allow 0.8 seconds to read the heading and value.
Review: The target field is readable at the scroll endpoint, and fixed navigation stays still. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-039"></a>

## 039 Tab and Toggle Transitions

- **Family**　Interface Interaction and Layout Changes
- **Effect type**　Information and interface
- **Perceptual effect**　Playful / Smooth
- **Use cases**　Product showcase / Data explanation / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/039.mp4) · [HTML](index.en.html#entry-039)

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
- **Media**　1280 × 720 · 24 fps · 127 frames · silent · [MP4](media/040.mp4) · [HTML](index.en.html#entry-040)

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
- **Media**　1280 × 720 · 24 fps · 122 frames · silent · [MP4](media/041.mp4) · [HTML](index.en.html#entry-041)

- **In this clip**　The ticket assembles in reading order, ending with the seat count and purchase button.
- **Source**　[interfaces.js](studio/interfaces.js) · `python3 studio/make.py 041 --output out`
- **Reference scene**　On a coastal backdrop, a ferry booking page opens the route, lists departures and available seats, then enables the booking button.
- **Uses or shot design**　Background, structure, and content appear in sequence, establishing the visual hierarchy.
- **Visual intent**　The ferry page guides the eye from the route and departure to the booking button and remaining seats, matching the order in which a passenger books a trip.
- **Implementation**　Sequence the reveals by dependency. Bring in the parent container first and stagger child items by group.
- **Timing and parameters**　Settle the white panel in 0.2 seconds, then stagger the route and departure listings by about 0.12 seconds. Show the corresponding button after its departure appears and bring in the remaining-ticket count last.
- **Troubleshooting**　If all the labels seem to jump at once, group them by ferry route and departure, and move only the incoming group. Freeze when the booking button appears. Its route and departure should already be readable.
- **Playback check**　The main action is legible first, and secondary elements leave it in focus.

**Adaptable production prompt**

~~~text
Create a 122-frame shot at 24 fps (1280 × 720) using Progressive Interface Assembly. Reference scene: On a coastal backdrop, a ferry booking page opens the route, lists departures and available seats, then enables the booking button.
Implementation: Sequence the reveals by dependency. Bring in the parent container first and stagger child items by group.
Timing: Settle the white panel in 0.2 seconds, then stagger the route and departure listings by about 0.12 seconds. Show the corresponding button after its departure appears and bring in the remaining-ticket count last.
Review: The main action is legible first, and secondary elements leave it in focus. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-042"></a>

## 042 Side-by-Side Split Screen

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　High contrast / Rhythmic
- **Use cases**　Tutorial / Action highlight / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/042.mp4) · [HTML](index.en.html#entry-042)

- **In this clip**　Each kayaker has an independent stroke cycle. Paddle depth determines which blade and splash appear in front.
- **Source**　[montage.js](studio/montage.js) · `python3 studio/make.py 042 --output out`
- **Reference scene**　Two kayakers paddle in the same direction, one in a turquoise fjord and the other on a golden mountain lake. The left and right views retain their separate paddle rhythms.
- **Uses or shot design**　Show two sources simultaneously, side by side or stacked, for comparison.
- **Visual intent**　The two kayaks travel in the same direction. Similar hull sizes on screen and matching horizon levels make it easy to compare when each paddler's blade enters the water.
- **Implementation**　Calculate cover or contain sizing separately for each window. Align the comparison by time or by a shared action peak.
- **Timing and parameters**　Align a clear paddle entry from each clip to the same reference frame, then show about one complete stroke cycle in each. Try leaving a quarter of each window's width ahead of the bow.
- **Troubleshooting**　If one kayak appears much faster, check its on-screen hull size and the movement of the background before adjusting the crop. At each paddle entry, the blade tip, paddler's arm and water surface should all be visible.
- **Playback check**　The subjects appear at comparable sizes, and cropping preserves what is being compared.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Side-by-Side Split Screen. Reference scene: Two kayakers paddle in the same direction, one in a turquoise fjord and the other on a golden mountain lake. The left and right views retain their separate paddle rhythms.
Implementation: Calculate cover or contain sizing separately for each window. Align the comparison by time or by a shared action peak.
Timing: Align a clear paddle entry from each clip to the same reference frame, then show about one complete stroke cycle in each. Try leaving a quarter of each window's width ahead of the bow.
Review: The subjects appear at comparable sizes, and cropping preserves what is being compared. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-043"></a>

## 043 Picture-in-Picture

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Spatial depth / Focused
- **Use cases**　Tutorial / Talking heads and interviews / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/043.mp4) · [HTML](index.en.html#entry-043)

- **In this clip**　Two synchronized views retain the original hand motion. A larger inset separates the potter’s face from the wheel.
- **Source**　[montage.js](studio/montage.js) · `python3 studio/make.py 043 --output out`
- **Reference scene**　An overhead view keeps both hands and the wet clay in frame. An inset at the right shows the potter’s face in sync.
- **Uses or shot design**　Keep the main view on screen while a small window carries the speaker or a detail.
- **Visual intent**　The potter's hands and clay fill the main view. The presenter’s eyes and mouth remain clear in the upper-right inset so viewers can look between the facial reaction and the hand movement.
- **Implementation**　Scale and position the inset independently. Use keyframes to keep it clear of subtitles and controls.
- **Timing and parameters**　Start with an inset about 25% of the frame width and an edge margin of about 3% of the frame width. Synchronize the explanation with the hand movements, then check the moments when the hands are farthest apart and highest in the frame.
- **Troubleshooting**　If the inset covers the shaping action, move it to another corner and crop more tightly around the speaker's face. On the frame where the thumb presses into the clay, both the fingertip and the speaker's mouth should be visible.
- **Playback check**　Faces or gestures in the inset remain recognizable.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Picture-in-Picture. Reference scene: An overhead view keeps both hands and the wet clay in frame. An inset at the right shows the potter’s face in sync.
Implementation: Scale and position the inset independently. Use keyframes to keep it clear of subtitles and controls.
Timing: Start with an inset about 25% of the frame width and an edge margin of about 3% of the frame width. Synchronize the explanation with the hand movements, then check the moments when the hands are farthest apart and highest in the frame.
Review: Faces or gestures in the inset remain recognizable. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-044"></a>

## 044 Grid Montage

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Rhythmic / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 122 frames · silent · [MP4](media/044.mp4) · [HTML](index.en.html#entry-044)

- **In this clip**　Four moving crops reveal the market in different directions while the thin dividing lines stay put.
- **Source**　[montage.js](studio/montage.js) · `python3 studio/make.py 044 --output out`
- **Reference scene**　A morning market opens across four shots. Bread, citrus, bouquets, and fresh fish appear one after another in a four-panel grid, then remain on screen together.
- **Uses or shot design**　Several sources enter a grid in sequence to create parallel rhythms.
- **Visual intent**　Give each market panel one recognizable subject. Bread, citrus, bouquets, and fish fill the four panels in sequence, revealing the complete market only at the end.
- **Implementation**　Calculate cells by row and column. Set each clip's source in point separately from the frame when its cell appears.
- **Timing and parameters**　Add a cell about every 0.25 seconds, cueing each clip at the onset of a small action. Hold all four cells together for about 0.7 seconds. Keep the fastest cell's action peak clear of the peaks in the other three.
- **Troubleshooting**　If the completed grid reads as a jumble of colors, reframe each cell so its main subject spans about half the cell width. At phone size, each of the four kinds of merchandise should still be recognizable.
- **Playback check**　Each cell has an identifiable subject and the adjoining edges have no gaps.

**Adaptable production prompt**

~~~text
Create a 122-frame shot at 24 fps (1280 × 720) using Grid Montage. Reference scene: A morning market opens across four shots. Bread, citrus, bouquets, and fresh fish appear one after another in a four-panel grid, then remain on screen together.
Implementation: Calculate cells by row and column. Set each clip's source in point separately from the frame when its cell appears.
Timing: Add a cell about every 0.25 seconds, cueing each clip at the onset of a small action. Hold all four cells together for about 0.7 seconds. Keep the fastest cell's action peak clear of the peaks in the other three.
Review: Each cell has an identifiable subject and the adjoining edges have no gaps. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-045"></a>

## 045 Primary and Secondary View Handoff

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Transition / Talking heads and interviews / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/045.mp4) · [HTML](index.en.html#entry-045)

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
- **Media**　1280 × 720 · 24 fps · 149 frames · silent · [MP4](media/046.mp4) · [HTML](index.en.html#entry-046)

- **In this clip**　Four scenes snap to the pitch of the film perforations. Trains keep moving inside their frames.
- **Source**　[montage.js](studio/montage.js) · `python3 studio/make.py 046 --output out`
- **Reference scene**　A perforated filmstrip slides sideways, stopping in sequence on a station platform, the suburbs, a railway in a river valley, and snowy mountains as the train leaves the city for the highlands.
- **Uses or shot design**　Arrange shots in one long strip to be read continuously along its length.
- **Visual intent**　The sprocket holes tie the platform and the mountain views into one strip. Its sideways movement establishes the journey's order, and each stop gives the viewer time to look into the frame.
- **Implementation**　Build a long offscreen canvas and move a viewport along it by cell index.
- **Timing and parameters**　Move sideways by one cell pitch in about 0.22 seconds. Hold each cell for about 0.55 seconds and the final mountain view for about 0.25 seconds longer. The horizontal step equals the frame width plus the border between frames.
- **Troubleshooting**　If the film moves like a constant-speed ticker, confine movement to the transitions and lock each frame's center during the viewing hold. Watch the sprocket holes. They should stay still for the whole hold.
- **Playback check**　Each frame holds long enough to read, and travel follows the reading direction.

**Adaptable production prompt**

~~~text
Create a 149-frame shot at 24 fps (1280 × 720) using Filmstrip and Comic Panels. Reference scene: A perforated filmstrip slides sideways, stopping in sequence on a station platform, the suburbs, a railway in a river valley, and snowy mountains as the train leaves the city for the highlands.
Implementation: Build a long offscreen canvas and move a viewport along it by cell index.
Timing: Move sideways by one cell pitch in about 0.22 seconds. Hold each cell for about 0.55 seconds and the final mountain view for about 0.25 seconds longer. The horizontal step equals the frame width plus the border between frames.
Review: Each frame holds long enough to read, and travel follows the reading direction. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-047"></a>

## 047 Cross-Panel Handoff

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Motion
- **Perceptual effect**　Smooth / Layered reveal
- **Use cases**　Transition / Tutorial / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/047.mp4) · [HTML](index.en.html#entry-047)

- **In this clip**　One continuous coordinate carries the parcel past three stations. Rollers and the inspection beam follow its passage.
- **Source**　[montage.js](studio/montage.js) · `python3 studio/make.py 047 --output out`
- **Reference scene**　An orange-labeled box travels along a conveyor through packing, inspection, and loading stations. Its speed and size stay constant as it crosses panel boundaries.
- **Uses or shot design**　One object exits one side of a panel and continues into the adjoining panel.
- **Visual intent**　The viewer follows the same orange sticker through all three workstations. A panel edge marks a change of location while the conveyor keeps moving continuously.
- **Implementation**　Define the trajectory on one shared canvas. Clip it into panels and synchronize the exit and entry frames.
- **Timing and parameters**　Try a speed of about one window width per second. Match the conveyor height across adjacent panels. Use the same corner of the parcel to determine the consecutive frames on which it leaves one panel and enters the next.
- **Troubleshooting**　If a second parcel seems to appear at a seam, clip both panels from the same full-canvas parcel position. In slow motion, the leading edge should enter the new panel before the trailing edge leaves the old one, with width and travel speed continuous.
- **Playback check**　Speed, size, and direction remain continuous across the seam.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Cross-Panel Handoff. Reference scene: An orange-labeled box travels along a conveyor through packing, inspection, and loading stations. Its speed and size stay constant as it crosses panel boundaries.
Implementation: Define the trajectory on one shared canvas. Clip it into panels and synchronize the exit and entry frames.
Timing: Try a speed of about one window width per second. Match the conveyor height across adjacent panels. Use the same corner of the parcel to determine the consecutive frames on which it leaves one panel and enters the next.
Review: Speed, size, and direction remain continuous across the seam. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-048"></a>

## 048 Growing Bars and Bar Chart Race

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Data explanation
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/048.mp4) · [HTML](index.en.html#entry-048)

- **In this clip**　Book spines form bars on one baseline. Lengths and counts share a value, with ranks exchanged at the crossover.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 048 --output out`
- **Reference scene**　Three shelves in a fictional library show cumulative book loans from a shared zero baseline. Popular science draws level with literature and then overtakes it. Viewers can check the ranking against the axis.
- **Uses or shot design**　Values determine bar lengths, and labels exchange rank when the values cross.
- **Visual intent**　The three lending bars share a zero baseline and scale. Viewers first see two lengths become equal, then see the corresponding shelves exchange rank.
- **Implementation**　Map values on a common scale and preserve identity with entity IDs. Interpolate rank separately.
- **Timing and parameters**　Start a rank change of about 0.35 seconds when two values cross. Let the bar lengths continue to track the book counts through the move. Each shelf name and color travels with its own bar.
- **Troubleshooting**　If a shorter bar inexplicably moves above a longer one, rank the bars using their interpolated values at the same instant. Preserve the previous order at a tie. Just after the crossing, the two endpoints should be nearly level.
- **Playback check**　Use the correct baseline and units, and explicitly handle ties, negative values, and missing observations.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Growing Bars and Bar Chart Race. Reference scene: Three shelves in a fictional library show cumulative book loans from a shared zero baseline. Popular science draws level with literature and then overtakes it. Viewers can check the ranking against the axis.
Implementation: Map values on a common scale and preserve identity with entity IDs. Interpolate rank separately.
Timing: Start a rank change of about 0.35 seconds when two values cross. Let the bar lengths continue to track the book counts through the move. Each shelf name and color travels with its own bar.
Review: Use the correct baseline and units, and explicitly handle ties, negative values, and missing observations. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-049"></a>

## 049 Progressive Line Chart

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Focused
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/049.mp4) · [HTML](index.en.html#entry-049)

- **In this clip**　A time cursor crosses a hatched gap between 10:30 and 14:00. The line resumes at the next observation.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 049 --output out`
- **Reference scene**　The coastal tide record extends to the right with spacing proportional to elapsed hours. The plot stays blank from 10:30 to 14:00, and the line resumes at the afternoon observation.
- **Uses or shot design**　A curve advances on the actual time scale, showing the current value at its endpoint.
- **Visual intent**　Grow the tide trace toward later times and leave a visible gap around midday. Viewers should be able to distinguish a tide change from a missing instrument reading.
- **Implementation**　Filter by timestamp and interpolate the current endpoint as needed. Leave a break wherever data is missing.
- **Timing and parameters**　Advance the horizontal axis according to the actual time intervals. Interpolate the endpoint only between adjacent valid observations. Across a gap, keep the time indicator moving and resume the line at the next measured point.
- **Troubleshooting**　If the gap resembles a sharp drop, remove the two segments leading to zero and mark missing data at the gap edges. Pause at midday: the time axis should be continuous while the trace has a blank interval.
- **Playback check**　Unequal time intervals remain visible, and missing values never appear as observations.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Progressive Line Chart. Reference scene: The coastal tide record extends to the right with spacing proportional to elapsed hours. The plot stays blank from 10:30 to 14:00, and the line resumes at the afternoon observation.
Implementation: Filter by timestamp and interpolate the current endpoint as needed. Leave a break wherever data is missing.
Timing: Advance the horizontal axis according to the actual time intervals. Interpolate the endpoint only between adjacent valid observations. Across a gap, keep the time indicator moving and resume the line at the next measured point.
Review: Unequal time intervals remain visible, and missing values never appear as observations. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-050"></a>

## 050 Counters and Gauges

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Focused / Smooth
- **Use cases**　Product showcase / Data explanation / Action highlight
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 127 frames · silent · [MP4](media/050.mp4) · [HTML](index.en.html#entry-050)

- **In this clip**　The needle, numerical readout, peak mark and history curve all sample the same power trace.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 050 --output out`
- **Reference scene**　A power meter's needle and central wattage display follow the same pedaling power curve, reaching 330 W before falling back to 184 W.
- **Uses or shot design**　Digits roll or a needle sweeps to a target value.
- **Visual intent**　The same wattage drives the needle as it rises and falls. The digits give an exact reading, while the needle shows when the rider is working hardest.
- **Implementation**　Establish the units and range first. Format the displayed number and drive the needle from the same raw value.
- **Timing and parameters**　Set the actual power range and scale markings, then place one rise, peak and fall on a common timeline. If easing is needed, drive both needle and digits from the same value, smoothed over about 0.12 seconds.
- **Troubleshooting**　If the number starts falling while the needle still climbs, remove the needle's independent spring or align its sample times. Freeze at the peak and again halfway through the fall. At both points the wattage on the dial should agree with the digits.
- **Playback check**　Rounding, percentages, and final values agree with the source table.

**Adaptable production prompt**

~~~text
Create a 127-frame shot at 24 fps (1280 × 720) using Counters and Gauges. Reference scene: A power meter's needle and central wattage display follow the same pedaling power curve, reaching 330 W before falling back to 184 W.
Implementation: Establish the units and range first. Format the displayed number and drive the needle from the same raw value.
Timing: Set the actual power range and scale markings, then place one rise, peak and fall on a common timeline. If easing is needed, drive both needle and digits from the same value, smoothed over about 0.12 seconds.
Review: Rounding, percentages, and final values agree with the source table. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-051"></a>

## 051 Scatterplot Rearrangement

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Smooth / Focused
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/051.mp4) · [HTML](index.en.html#entry-051)

- **In this clip**　The identification ring stays with B08 as the bird samples move onto the scale and settles at 302 mm.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 051 --output out`
- **Reference scene**　Twelve bird specimens move from their collection locations onto a wing-length scale. The selection ring and egret specimen B08 arrive together at 302 mm.
- **Uses or shot design**　Remap the same sample population from one dimension to another.
- **Visual intent**　The same ring follows the egret from its collection point to its place in the wing-length ordering. Viewers can see that the same birds have simply been rearranged.
- **Implementation**　Pair start and end positions by record ID, interpolate the positions and retain the selection highlight.
- **Timing and parameters**　Hold the initial arrangement for about 0.4 seconds, then move the points to their new positions over about 0.7 seconds. Stagger crowded crossings slightly. Sample the same trajectory for the selection ring and the egret.
- **Troubleshooting**　If the eye follows the wrong bird at a crossing, dim the other points and leave a little space around the egret. Step through the crossing and check that the marker stays paired with the same specimen ID on both sides.
- **Playback check**　Points retain their identities, and observations entering or leaving the set are marked.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Scatterplot Rearrangement. Reference scene: Twelve bird specimens move from their collection locations onto a wing-length scale. The selection ring and egret specimen B08 arrive together at 302 mm.
Implementation: Pair start and end positions by record ID, interpolate the positions and retain the selection highlight.
Timing: Hold the initial arrangement for about 0.4 seconds, then move the points to their new positions over about 0.7 seconds. Stagger crowded crossings slightly. Sample the same trajectory for the selection ring and the egret.
Review: Points retain their identities, and observations entering or leaving the set are marked. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-052"></a>

## 052 Network Propagation

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Rhythmic
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/052.mp4) · [HTML](index.en.html#entry-052)

- **In this clip**　Each envelope follows its own route. A branch forwards the notice only after receiving it.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 052 --output out`
- **Reference scene**　An interlibrary transfer notice reaches the North and South branches first. After receipt, each branch forwards it to two local libraries.
- **Uses or shot design**　Nodes and edges light in sequence to reveal a route or the order in which a signal spreads.
- **Visual intent**　The main library sends the notice first. Each branch forwards it to the next level only after receiving it. A stationary network layout makes the sender and recipient of each transfer clear.
- **Implementation**　Lay out nodes in advance and reveal edges and nodes from an event list. Cache a force-directed layout before playback.
- **Timing and parameters**　Let the first tier of lines reach the branch libraries in about 0.3 seconds. Once those nodes light up, wait about 0.12 seconds before starting the second tier. Dim traversed lines and leave unreached nodes as outlines.
- **Troubleshooting**　If the whole network lights up at once and the sequence gets lost, start each outgoing edge on the frame when the notice reaches its parent node. Freeze halfway. It should be possible to distinguish branches that have received the notice, those receiving it and those still waiting.
- **Playback check**　Edges connect the correct entities, and the layout remains steady enough to follow.

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Network Propagation. Reference scene: An interlibrary transfer notice reaches the North and South branches first. After receipt, each branch forwards it to two local libraries.
Implementation: Lay out nodes in advance and reveal edges and nodes from an event list. Cache a force-directed layout before playback.
Timing: Let the first tier of lines reach the branch libraries in about 0.3 seconds. Once those nodes light up, wait about 0.12 seconds before starting the second tier. Dim traversed lines and leave unreached nodes as outlines.
Review: Edges connect the correct entities, and the layout remains steady enough to follow. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-053"></a>

## 053 Process and Mechanism Animation

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Focused
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 139 frames · silent · [MP4](media/053.mp4) · [HTML](index.en.html#entry-053)

- **In this clip**　The flow slows inside layers of gravel. Water starts to rise in the glass tank only after it reaches the inlet.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 053 --output out`
- **Reference scene**　Rainwater runs down a sloping roof into a sand-and-gravel filter. Only after it passes through the filter bed and outlet pipe does the level in the tank on the right start to rise.
- **Uses or shot design**　Completion of one step triggers the next, making the causal relationship visible.
- **Visual intent**　Rain gathers on the roof, passes through the filter, and reaches the tank. Its route connects the three components, with the filter bed as the visual focus.
- **Implementation**　Represent the steps as a directed graph. Trigger each node and connecting animation when its prerequisites are met.
- **Timing and parameters**　Slow the leading edge of the water by about one third at the filter inlet. Begin raising the tank level only after the water emerges from the bottom. Keep inactive pipe sections dim.
- **Troubleshooting**　If the tank starts filling too early, trigger its water level from the event when water leaves the filter. Follow the first flow from the roof through the sand and gravel, then out of the same outlet into the tank.
- **Playback check**　At each step in the narration, emphasize only the corresponding change on screen.

**Adaptable production prompt**

~~~text
Create a 139-frame shot at 24 fps (1280 × 720) using Process and Mechanism Animation. Reference scene: Rainwater runs down a sloping roof into a sand-and-gravel filter. Only after it passes through the filter bed and outlet pipe does the level in the tank on the right start to rise.
Implementation: Represent the steps as a directed graph. Trigger each node and connecting animation when its prerequisites are met.
Timing: Slow the leading edge of the water by about one third at the filter inlet. Begin raising the tank level only after the water emerges from the bottom. Keep inactive pipe sections dim.
Review: At each step in the narration, emphasize only the corresponding change on screen. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-054"></a>

## 054 Equation and Geometry Derivations

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / High contrast
- **Use cases**　Data explanation / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/054.mp4) · [HTML](index.en.html#entry-054)

- **In this clip**　A copy rotates about a visible pin at the midpoint of the hypotenuse. The equation follows the completed rectangle.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 054 --output out`
- **Reference scene**　A vermilion right triangle keeps its base and height. A teal copy makes a half-turn about the midpoint of the hypotenuse and joins the original to form a rectangle. The area formula appears last.
- **Uses or shot design**　Matching terms move to their corresponding places in the equation, and new terms appear at the appropriate steps.
- **Visual intent**　Two congruent triangles meet along their hypotenuse to form a rectangle. Different colors distinguish the original and copy, showing why one triangle has half the rectangle's area.
- **Implementation**　Give mathematical terms or geometric points stable identifiers. Connect consecutive steps with transforms between matched elements.
- **Timing and parameters**　Allow about 0.4 seconds to read the base and height. Rotate the copy 180° around the midpoint of the hypotenuse, taking about 0.6 seconds. After the pieces meet, highlight the rectangle's edges and then show the area relationship.
- **Troubleshooting**　If the formula leaves the division by two unclear, retain the interior diagonal and give the triangles different fills. Pause on the assembled rectangle and identify both equal-area triangles, its base, and its height.
- **Playback check**　Verify symbol meanings, proportions, and correspondences one step at a time.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Equation and Geometry Derivations. Reference scene: A vermilion right triangle keeps its base and height. A teal copy makes a half-turn about the midpoint of the hypotenuse and joins the original to form a rectangle. The area formula appears last.
Implementation: Give mathematical terms or geometric points stable identifiers. Connect consecutive steps with transforms between matched elements.
Timing: Allow about 0.4 seconds to read the base and height. Rotate the copy 180° around the midpoint of the hypotenuse, taking about 0.6 seconds. After the pieces meet, highlight the rectangle's edges and then show the area relationship.
Review: Verify symbol meanings, proportions, and correspondences one step at a time. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-055"></a>

## 055 Distribution and Heatmap Changes

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Focused
- **Use cases**　Data explanation / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/055.mp4) · [HTML](index.en.html#entry-055)

- **In this clip**　Five samples use one 15 × 7 grid and one color key. A change in color always means a change in density.
- **Source**　[charts.js](studio/charts.js) · `python3 studio/make.py 055 --output out`
- **Reference scene**　Five timed observations track pedestrian traffic in a plaza over twenty minutes. A fixed color scale shows the hotspot shifting from the western entrance to the eastern stage.
- **Uses or shot design**　Changing color or density traces the migration of a hotspot over time.
- **Visual intent**　Keep the plaza fixed as warmer colors shift over time from the west entrance to the eastern stage. The legend should let viewers judge how the concentration changes.
- **Implementation**　Fix the color scale and the grid or bin boundaries. Update the display with the actual data for each time interval.
- **Timing and parameters**　Advance in steps at the original observation interval, initially holding each observation for about 0.35 seconds. Keep the same color range and grid. Separate successive discrete samples with a brief crossfade.
- **Troubleshooting**　If different areas take turns turning red regardless of their counts, check for per-frame normalization and apply one upper bound to the whole time span. Use the legend to compare the same shade in two frames. It must represent the same pedestrian count in both.
- **Playback check**　Color changes reflect the data, and the legend range stays fixed.

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Distribution and Heatmap Changes. Reference scene: Five timed observations track pedestrian traffic in a plaza over twenty minutes. A fixed color scale shows the hotspot shifting from the western entrance to the eastern stage.
Implementation: Fix the color scale and the grid or bin boundaries. Update the display with the actual data for each time interval.
Timing: Advance in steps at the original observation interval, initially holding each observation for about 0.35 seconds. Keep the same color range and grid. Separate successive discrete samples with a brief crossfade.
Review: Color changes reflect the data, and the legend range stays fixed. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-056"></a>

## 056 Route Draw-On

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Smooth
- **Use cases**　Map tour / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 139 frames · silent · [MP4](media/056.mp4) · [HTML](index.en.html#entry-056)

- **In this clip**　Arc length advances the route past four landmarks. Each place receives its label as the line arrives.
- **Source**　[cartography.js](studio/cartography.js) · `python3 studio/make.py 056 --output out`
- **Reference scene**　A white line advances along the coastal trail on a map of Fog Cape. Old Fishing Harbor, White Stone Steps, Wind Fir Slope and Fog Cape Lighthouse are marked in the order the route reaches them.
- **Uses or shot design**　The endpoint advances along a road or route, revealing places in order.
- **Visual intent**　The tip of the line guides the eye along the Fog Cape coast. Each of the four locations gains a name on arrival, while the base map keeps land and sea in view.
- **Implementation**　Project the route, then sample by cumulative distance and attach the labels to the waypoints.
- **Timing and parameters**　Advance at constant speed along the accumulated route distance. Prepare to reveal each label when the tip is half a marker diameter from the next stop. Pause for about 0.25 seconds on arrival. Where stops are close together, alternate the labels to make room.
- **Troubleshooting**　If a name lights up ahead of the route, trigger it when cumulative path distance reaches that waypoint. Pause on the first frame of any new label. The line tip should already be close to the corresponding marker.
- **Playback check**　Show each label when the endpoint reaches its location. At the international date line the route should continue on the correct side.

**Adaptable production prompt**

~~~text
Create a 139-frame shot at 24 fps (1280 × 720) using Route Draw-On. Reference scene: A white line advances along the coastal trail on a map of Fog Cape. Old Fishing Harbor, White Stone Steps, Wind Fir Slope and Fog Cape Lighthouse are marked in the order the route reaches them.
Implementation: Project the route, then sample by cumulative distance and attach the labels to the waypoints.
Timing: Advance at constant speed along the accumulated route distance. Prepare to reveal each label when the tip is half a marker diameter from the next stop. Pause for about 0.25 seconds on arrival. Where stops are close together, alternate the labels to make room.
Review: Show each label when the endpoint reaches its location. At the international date line the route should continue on the correct side. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-057"></a>

## 057 Choropleth Map

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Layered reveal
- **Use cases**　Data explanation / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/057.mp4) · [HTML](index.en.html#entry-057)

- **In this clip**　Five fixed rainfall bands cover all three years. Hatching consistently marks the missing southwest region.
- **Source**　[cartography.js](studio/cartography.js) · `python3 studio/make.py 057 --output out`
- **Reference scene**　A map of a fictional watershed shows three years of rainfall using the same set of intervals in millimeters. Gray hatching marks the unmeasured area in the southwest in all three years.
- **Uses or shot design**　Regional colors update with the selected indicator or year.
- **Visual intent**　Use one color scale to compare rainfall across years. Gray hatching consistently means missing data in the southwest, and boundaries stay in place as the year changes.
- **Implementation**　Join data to boundaries by administrative area ID. Keep the class breaks and legend fixed.
- **Timing and parameters**　Allow about 0.7 seconds to read each year's map. When switching years, update the year and data together, then transition the fill colors over about 0.15 seconds. Keep class boundaries, the legend and the no-data pattern fixed.
- **Troubleshooting**　If missing data looks like the lowest rainfall class, increase the difference in brightness or texture between the hatching and that class. Cover the year labels and compare two frames. Each class should still match its legend entry, and the no-data pattern should remain distinct.
- **Playback check**　Distinguish a region with no reported data from one with a reported value of zero.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Choropleth Map. Reference scene: A map of a fictional watershed shows three years of rainfall using the same set of intervals in millimeters. Gray hatching marks the unmeasured area in the southwest in all three years.
Implementation: Join data to boundaries by administrative area ID. Keep the class breaks and legend fixed.
Timing: Allow about 0.7 seconds to read each year's map. When switching years, update the year and data together, then transition the fill colors over about 0.15 seconds. Keep class boundaries, the legend and the no-data pattern fixed.
Review: Distinguish a region with no reported data from one with a reported value of zero. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-058"></a>

## 058 Marker Clustering and Expansion

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Focused
- **Use cases**　Data explanation / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/058.mp4) · [HTML](index.en.html#entry-058)

- **In this clip**　Three clusters separate into groups of four, five and three. Numbers appear after the markers spread out.
- **Source**　[cartography.js](studio/cartography.js) · `python3 studio/make.py 058 --output out`
- **Reference scene**　Three count bubbles on a wetland birdwatching map represent 4, 5 and 3 stations. They expand in turn to reveal all twelve individually numbered stations.
- **Uses or shot design**　Individual points merge into counts at a wider zoom and spread apart again when the map moves closer.
- **Visual intent**　Each count bubble breaks out into the observation stations in its region. Station IDs spread from their parent cluster to their final sites, showing where all twelve came from.
- **Implementation**　Precompute the hierarchical clusters and their parent–child relationships. Interpolate centroids and counts.
- **Timing and parameters**　Expand from the parent cluster's center to the constituent station coordinates over about 0.45 seconds. Show the IDs when the move is about 70% complete. Fade the parent bubble before the viewer reads the final station numbers.
- **Troubleshooting**　If the expansion looks as though it adds stations, give members of each cluster the same starting position and time. Delay IDs that would overlap. Count the stations coming from each bubble and check that the total equals its original label.
- **Playback check**　The total count is conserved through clustering, and markers stay at their correct locations.

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Marker Clustering and Expansion. Reference scene: Three count bubbles on a wetland birdwatching map represent 4, 5 and 3 stations. They expand in turn to reveal all twelve individually numbered stations.
Implementation: Precompute the hierarchical clusters and their parent–child relationships. Interpolate centroids and counts.
Timing: Expand from the parent cluster's center to the constituent station coordinates over about 0.45 seconds. Show the IDs when the move is about 70% complete. Fade the parent bubble before the viewer reads the final station numbers.
Review: The total count is conserved through clustering, and markers stay at their correct locations. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-059"></a>

## 059 Map Flyover and Follow

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Map tour / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 139 frames · silent · [MP4](media/059.mp4) · [HTML](index.en.html#entry-059)

- **In this clip**　A moving viewpoint follows the tangent of the ship’s course. Nearby buoys travel faster than the distant coastline.
- **Source**　[cartography.js](studio/cartography.js) · `python3 studio/make.py 059 --output out`
- **Reference scene**　From low overhead, the map moves beneath a mail boat and turns with its heading. The bow holds its forward-facing position low in frame as buoys and sandbars pass on either side.
- **Uses or shot design**　Move, tilt, or raise the camera along a route to establish location.
- **Visual intent**　Leave the channel visible ahead of the mail boat while the coastline passes on either side. Through turns, the bow and direction of travel should remain easy to identify.
- **Implementation**　Specify center, zoom, bearing and pitch with geographic keyframes. Cache the required map data in advance.
- **Timing and parameters**　Place the boat about 10% of the frame height below the horizontal centerline, leaving open water ahead. Interpolate turns along the shortest angular path. Try about 0.25 seconds of smoothing on map bearing and slow before reaching shore.
- **Troubleshooting**　If a small turn makes the whole map spin, unwrap heading angles across 0° before interpolating. Follow the boat's bow and check that the channel ahead stays visible through the bend and the place name is readable on arrival.
- **Playback check**　Crossing a heading of zero degrees should not make the camera swing the long way around. Place names should be legible when it stops.

**Adaptable production prompt**

~~~text
Create a 139-frame shot at 24 fps (1280 × 720) using Map Flyover and Follow. Reference scene: From low overhead, the map moves beneath a mail boat and turns with its heading. The bow holds its forward-facing position low in frame as buoys and sandbars pass on either side.
Implementation: Specify center, zoom, bearing and pitch with geographic keyframes. Cache the required map data in advance.
Timing: Place the boat about 10% of the frame height below the horizontal centerline, leaving open water ahead. Interpolate turns along the shortest angular path. Try about 0.25 seconds of smoothing on map bearing and slow before reaching shore.
Review: Crossing a heading of zero degrees should not make the camera swing the long way around. Place names should be legible when it stops. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-060"></a>

## 060 Territorial and Boundary Changes

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Information and interface
- **Perceptual effect**　High contrast / Layered reveal
- **Use cases**　Data explanation / Map tour / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 139 frames · silent · [MP4](media/060.mp4) · [HTML](index.en.html#entry-060)

- **In this clip**　Each year highlights the newly protected salt pans while retaining the boundaries of the earlier reserve.
- **Source**　[cartography.js](studio/cartography.js) · `python3 studio/make.py 060 --output out`
- **Reference scene**　A saltworks conservation archive switches between records for 1994, 2008 and 2022. Previously protected areas stay light, while newly included salt ponds darken one by one.
- **Uses or shot design**　Boundaries expand, change, or contract as historical time advances.
- **Visual intent**　Three archival years show the known protected-area boundaries. Pale existing boundaries contrast with the salt pans newly included in each year.
- **Implementation**　Use dated boundaries as input. Where topology changes, reveal the affected regions separately or crossfade.
- **Timing and parameters**　Hold each year for about 0.7 seconds. At a change, fade in the difference between the old and new boundaries over about 0.2 seconds, then fade the old lines one beat later. Change the year with the source record. Assign the new year only to the documented boundary.
- **Troubleshooting**　If the boundary seems to expand continuously from day to day, stop extrapolating its vertices between frames. Switch at the documented dates and briefly retain the old outline. Pause at each year and check the drawn area against that year's record.
- **Playback check**　Dates and sources are traceable. Distinguish interpolated outlines from actual historical measurements.

**Adaptable production prompt**

~~~text
Create a 139-frame shot at 24 fps (1280 × 720) using Territorial and Boundary Changes. Reference scene: A saltworks conservation archive switches between records for 1994, 2008 and 2022. Previously protected areas stay light, while newly included salt ponds darken one by one.
Implementation: Use dated boundaries as input. Where topology changes, reveal the affected regions separately or crossfade.
Timing: Hold each year for about 0.7 seconds. At a change, fade in the difference between the old and new boundaries over about 0.2 seconds, then fade the old lines one beat later. Change the year with the source record. Assign the new year only to the documented boundary.
Review: Dates and sources are traceable. Distinguish interpolated outlines from actual historical measurements. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-061"></a>

## 061 Terrain Layers and Contours

- **Family**　Maps, Routes, and Geographic Storytelling
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Data explanation / Tutorial / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/061.mp4) · [HTML](index.en.html#entry-061)

- **In this clip**　Six contours lift in stages. Shading distinguishes exposed rock faces from the recessed crater.
- **Source**　[cartography.js](studio/cartography.js) · `python3 studio/make.py 061 --output out`
- **Reference scene**　A volcanic island rises in layers from a blue-green seabed on a nautical chart, revealing the sides of the layers and an ochre-red crater.
- **Uses or shot design**　Reveal slices through the elevation surface and show contour lines by height.
- **Visual intent**　Stack six terrain layers from the dark green foot to the ocher summit. The visible sides show the thickness of the layers, while the contours seen from above describe the relief.
- **Implementation**　Generate contours or a mesh from an elevation raster. Slice and shade the terrain at the specified elevations.
- **Timing and parameters**　Add a layer at a fixed elevation increment every 0.18 seconds. Reveal each new contour once its layer settles on the one below. Use a slight downward camera angle and enough visible layer thickness to distinguish at least one light and one dark edge in the final video.
- **Troubleshooting**　If the mountain resembles six plates of equal width, recompute the contours from the cross section at each elevation. Preserve the close spacing between contours on steep slopes. Once the summit is visible, the legend should let viewers read all six levels from low to high.
- **Playback check**　Equal elevations use the same legend values, and the vertical exaggeration factor is explainable.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Terrain Layers and Contours. Reference scene: A volcanic island rises in layers from a blue-green seabed on a nautical chart, revealing the sides of the layers and an ochre-red crater.
Implementation: Generate contours or a mesh from an elevation raster. Slice and shade the terrain at the specified elevations.
Timing: Add a layer at a fixed elevation increment every 0.18 seconds. Reveal each new contour once its layer settles on the one below. Use a slight downward camera angle and enough visible layer thickness to distinguish at least one light and one dark edge in the final video.
Review: Equal elevations use the same legend values, and the vertical exaggeration factor is explainable. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-062"></a>

## 062 Cut-Paper Collage

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Spatial depth
- **Use cases**　Opening / Character performance / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/062.mp4) · [HTML](index.en.html#entry-062)

- **In this clip**　The crane changes wing pose every two frames. Cut-paper shadows grow longer as the folded wings lift.
- **Source**　[atelier.js](studio/atelier.js) · `python3 studio/make.py 062 --output out`
- **Reference scene**　A red-crowned crane glides over a reed bed made of layered paper. Its folded-paper wings and the foreground reed plumes each cast a shadow to one side.
- **Uses or shot design**　Move paper cutouts in separate layers. Torn edges and cast shadows reveal how the layers overlap.
- **Visual intent**　A crane flies in front of layered paper reeds. Red on its neck catches the eye first, and each turning paper wing casts a short shadow that moves with it.
- **Implementation**　Separate the silhouettes, paper grain and cast shadows. Update the cutout poses at a lower rate and draw captions independently.
- **Timing and parameters**　On a 24 fps timeline, change the wing pose every 2 frames. Let the grain rotate with the cutout, and offset the shadow consistently for the same light direction. Increase the shadow gap slightly as the wingtip rises.
- **Troubleshooting**　If the paper crane looks like a plastic decal, narrow the highlights, retain the cut edges, and keep a soft shadow close to the paper. Freeze halfway through a wingbeat. The grain should follow the wing, and the joint at its root should remain visible.
- **Playback check**　The object edges retain the appearance of paper, and the typography stays steady.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Cut-Paper Collage. Reference scene: A red-crowned crane glides over a reed bed made of layered paper. Its folded-paper wings and the foreground reed plumes each cast a shadow to one side.
Implementation: Separate the silhouettes, paper grain and cast shadows. Update the cutout poses at a lower rate and draw captions independently.
Timing: On a 24 fps timeline, change the wing pose every 2 frames. Let the grain rotate with the cutout, and offset the shadow consistently for the same light direction. Increase the shadow gap slightly as the wingtip rises.
Review: The object edges retain the appearance of paper, and the typography stays steady. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-063"></a>

## 063 Watercolor Wash

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Calm
- **Use cases**　Opening / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/063.mp4) · [HTML](index.en.html#entry-063)

- **In this clip**　The stems appear first. Irregular wet edges, washes and veins build three irises one petal at a time.
- **Source**　[atelier.js](studio/atelier.js) · `python3 studio/make.py 063 --output out`
- **Reference scene**　Gray-green stems and leaves appear first on a paper painting of irises. Wet indigo edges and golden centers develop in sequence on three blossoms.
- **Uses or shot design**　Build from pale to dark as pigment spreads locally, leaving some paper white.
- **Visual intent**　An ochre wash first establishes the branching stems. Indigo bleeds into petals on the wet paper, and strips of bare paper between them separate the iris from the pale background.
- **Implementation**　Fix the strokes and random seed. Build up translucent color over time and use a controlled mask to limit bleeding.
- **Timing and parameters**　Take about 0.35 seconds to paint a petal with the broad brush, then allow its edge to bleed outward over about 0.25 seconds. Initially leave about a brush-tip width of bare paper between neighboring petals. Narrow the gap in selected places.
- **Troubleshooting**　If the two colors mix into a uniform gray mass, reduce their overlap and the opacity of each wash. Reserve white paper between petals. The flower head should read at a small size, and a close view should show pigment bleeding into a fixed paper texture.
- **Playback check**　The highlights retain the paper's own color, and the pigment pattern stays coherent from frame to frame.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Watercolor Wash. Reference scene: Gray-green stems and leaves appear first on a paper painting of irises. Wet indigo edges and golden centers develop in sequence on three blossoms.
Implementation: Fix the strokes and random seed. Build up translucent color over time and use a controlled mask to limit bleeding.
Timing: Take about 0.35 seconds to paint a petal with the broad brush, then allow its edge to bleed outward over about 0.25 seconds. Initially leave about a brush-tip width of bare paper between neighboring petals. Narrow the gap in selected places.
Review: The highlights retain the paper's own color, and the pigment pattern stays coherent from frame to frame. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-064"></a>

## 064 Ink Wash and Dry Brush

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Opening / Ending / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/064.mp4) · [HTML](index.en.html#entry-064)

- **In this clip**　Pressure changes along the bamboo stems. Split brush tips leave streaks of paper among the darker leaves.
- **Source**　[atelier.js](studio/atelier.js) · `python3 studio/make.py 064 --output out`
- **Reference scene**　Three bamboo stems take shape one joint at a time on bare, unsized xuan paper. Sweeps made with the side of the brush form dark leaves, streaked with the white paper showing through the dry ink.
- **Uses or shot design**　Ink marks grow in the direction of the brushwork, varying in density with broken strokes and dry-brush streaks.
- **Visual intent**　The bamboo joints appear before the leaves. The broad base of each stroke carries the ink, and the leaf tapers as the brush lifts. Dry-brush streaks follow the stroke and convey its speed.
- **Implementation**　Drive stroke width and ink load from pen pressure. Modulate coverage with a fixed texture.
- **Timing and parameters**　Finish one bamboo internode, then pause for about 2 frames. Draw each leaf from base to tip in a single 0.1–0.2 second stroke. Gradually release pressure over the last third of the stroke to leave a fine point.
- **Troubleshooting**　If the leaves look like black capsules, increase the width difference between the base and tip of each stroke. Elongate the dry-brush streaks in the direction of travel. Step through the finish. The taper should follow the brush tip, and the finished leaf tip should stay still.
- **Playback check**　The dry-brush gaps follow the strokes, and the unpainted paper remains part of the composition.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Ink Wash and Dry Brush. Reference scene: Three bamboo stems take shape one joint at a time on bare, unsized xuan paper. Sweeps made with the side of the brush form dark leaves, streaked with the white paper showing through the dry ink.
Implementation: Drive stroke width and ink load from pen pressure. Modulate coverage with a fixed texture.
Timing: Finish one bamboo internode, then pause for about 2 frames. Draw each leaf from base to tip in a single 0.1–0.2 second stroke. Gradually release pressure over the last third of the stroke to leave a fine point.
Review: The dry-brush gaps follow the strokes, and the unpainted paper remains part of the composition. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-065"></a>

## 065 Engraved Hatching

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Handmade / Layered reveal
- **Use cases**　Opening / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/065.mp4) · [HTML](index.en.html#entry-065)

- **In this clip**　Carved belly lines, short scales, fin rays and tail marks reveal the paper in separate passes.
- **Source**　[atelier.js](studio/atelier.js) · `python3 studio/make.py 065 --output out`
- **Reference scene**　On a woodblock, a mackerel's black outline fills in section by section with scale marks, fin rays, and patterns along the tail. The belly retains the bright paper.
- **Uses or shot design**　Carve light lines into broad areas of black in sequence, using the direction of the hatching to describe volume.
- **Visual intent**　The mackerel first reads as a black silhouette. Pale cuts reveal the belly contour, scales and tail fin in turn. The direction of the hatching gives the fish its volume.
- **Implementation**　Generate families of lines following the surface. Set their spacing by luminance and use a mask to reveal the engraved marks.
- **Timing and parameters**　Show the belly contour alone for about 0.3 seconds, then reveal scales by region. Try spacing the lines on the light side about half as far apart as those on the dark side. Let the tail lines converge along the fin rays and leave one solid black area at the finish.
- **Troubleshooting**　If the scales become gray noise at a smaller size, reduce the line count and widen the main belly contour. In a full-frame view, the dark back and light belly should still read separately, and the direction of the tail fin should be clear.
- **Playback check**　The light and shadow structure remains clear when the image is reduced.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Engraved Hatching. Reference scene: On a woodblock, a mackerel's black outline fills in section by section with scale marks, fin rays, and patterns along the tail. The belly retains the bright paper.
Implementation: Generate families of lines following the surface. Set their spacing by luminance and use a mask to reveal the engraved marks.
Timing: Show the belly contour alone for about 0.3 seconds, then reveal scales by region. Try spacing the lines on the light side about half as far apart as those on the dark side. Let the tail lines converge along the fin rays and leave one solid black area at the finish.
Review: The light and shadow structure remains clear when the image is reduced. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-066"></a>

## 066 Pixel Art Sprites

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Playful / Rhythmic
- **Use cases**　Character performance / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/066.mp4) · [HTML](index.en.html#entry-066)

- **In this clip**　Four pixel poses drive the fox. The firs, moon and bridge scroll in distinct whole-pixel steps.
- **Source**　[atelier.js](studio/atelier.js) · `python3 studio/make.py 066 --output out`
- **Reference scene**　A red fox cycles through four poses as it crosses a brick bridge. The distant moon and firs and the foreground grass slide past in separate parallax layers, moving in whole pixels.
- **Uses or shot design**　Switch between discrete character poses while retaining a pixel-grid silhouette.
- **Visual intent**　The fox walks over the night-forest tiles in a four-pose cycle. Each planted foot provides a clear point of support and the pixel silhouette stays crisp.
- **Implementation**　Read cells from a sprite sheet according to the action state. Use integer coordinates and nearest-neighbor scaling.
- **Timing and parameters**　Hold each leg pose for 3 frames. Derive the displacement per cycle from the pixel distance between foot contact and liftoff. Enlarge the final image by an integer factor using nearest-neighbor sampling and keep the soles on the same row of ground tiles.
- **Troubleshooting**　If the paws skid, measure how far the supporting paw moves backward between its two poses, then use that distance to adjust the character's forward step. Watch one ground tile. The paw on it should hold briefly in place.
- **Playback check**　The walk loop maintains foot contact, and the enlarged sprite edges remain crisp.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Pixel Art Sprites. Reference scene: A red fox cycles through four poses as it crosses a brick bridge. The distant moon and firs and the foreground grass slide past in separate parallax layers, moving in whole pixels.
Implementation: Read cells from a sprite sheet according to the action state. Use integer coordinates and nearest-neighbor scaling.
Timing: Hold each leg pose for 3 frames. Derive the displacement per cycle from the pixel distance between foot contact and liftoff. Enlarge the final image by an integer factor using nearest-neighbor sampling and keep the soles on the same row of ground tiles.
Review: The walk loop maintains foot contact, and the enlarged sprite edges remain crisp. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-067"></a>

## 067 Frame-by-Frame Cel Animation and Smear Frames

- **Family**　Frame-by-Frame Drawing and 2D Styles
- **Effect type**　Characters
- **Perceptual effect**　Fast / Sudden / Handmade
- **Use cases**　Character performance / Action highlight
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/067.mp4) · [HTML](index.en.html#entry-067)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/068.mp4) · [HTML](index.en.html#entry-068)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/069.mp4) · [HTML](index.en.html#entry-069)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/070.mp4) · [HTML](index.en.html#entry-070)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/071.mp4) · [HTML](index.en.html#entry-071)

- **In this clip**　The train’s leading and trailing edges determine when the station can give way to the headland behind the carriage.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 071 --output out`
- **Reference scene**　A train's side passes close to the camera in front of the station-hall glass. Once the rear of the train clears the view, the window looks out on a headland.
- **Uses or shot design**　Cut when a foreground object fills the frame so the movement appears continuous.
- **Visual intent**　The train side sweeps across the viewer's sightline like a curtain. The scene changes once the platform is hidden, and the continuing movement uncovers the coastal lighthouse.
- **Implementation**　Find the frames with the greatest occlusion, then switch the background behind a local mask.
- **Timing and parameters**　Step through the footage to find where the same dark side wall fills the frame. Switch backgrounds during the 1–2 frames of deepest occlusion. Compare the horizontal travel of the window frame or wall texture on either side of the cut.
- **Troubleshooting**　If a sliver of lighthouse appears too early beside the train, move the cut later or fill the gap in the foreground mask. Check all four corners frame by frame. There should be complete occlusion between the old platform disappearing and the new shore appearing.
- **Playback check**　Match the foreground object's direction and speed on either side of the cut.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Foreground Occlusion Cut. Reference scene: A train's side passes close to the camera in front of the station-hall glass. Once the rear of the train clears the view, the window looks out on a headland.
Implementation: Find the frames with the greatest occlusion, then switch the background behind a local mask.
Timing: Step through the footage to find where the same dark side wall fills the frame. Switch backgrounds during the 1–2 frames of deepest occlusion. Compare the horizontal travel of the window frame or wall texture on either side of the cut.
Review: Match the foreground object's direction and speed on either side of the cut. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-072"></a>

## 072 Page Turn and Folding Curtain

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Handmade / Spatial depth
- **Use cases**　Transition / Tutorial / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/072.mp4) · [HTML](index.en.html#entry-072)

- **In this clip**　Each column of the ginkgo page follows the curling sheet. The reverse print and cast shadow bend with it.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 072 --output out`
- **Reference scene**　The binding and paper stack stay on the table. The ginkgo illustration curls up, catching light on the back of the sheet and uncovering an illustration of a stream fish on the next page.
- **Uses or shot design**　A page or curtain folds up to show its reverse side and reveal the next page.
- **Visual intent**　The ginkgo page curls from one corner. Its crease, reverse side and cast shadow show the paper's thickness as the fish illustration emerges underneath.
- **Implementation**　Drive the mesh, texture, shadow and revealed region from a single fold parameter.
- **Timing and parameters**　Lift the page corner over about 0.2 seconds and push it past the spine over 0.55 seconds. Make the shadow widest around the midpoint of the turn. Once the page lies flat, draw back the contact shadow over about 0.1 seconds.
- **Troubleshooting**　If the reverse side looks like a detached gray sheet, drive the crease, reverse-side crop and cast shadow from the same bend position. Freeze halfway through the turn. The shadow on the next page should follow the curled sheet's projected outline.
- **Playback check**　Halfway through the turn, the reverse face, fold line, and cast shadow agree spatially.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Page Turn and Folding Curtain. Reference scene: The binding and paper stack stay on the table. The ginkgo illustration curls up, catching light on the back of the sheet and uncovering an illustration of a stream fish on the next page.
Implementation: Drive the mesh, texture, shadow and revealed region from a single fold parameter.
Timing: Lift the page corner over about 0.2 seconds and push it past the spine over 0.55 seconds. Make the shadow widest around the midpoint of the turn. Once the page lies flat, draw back the contact shadow over about 0.1 seconds.
Review: Halfway through the turn, the reverse face, fold line, and cast shadow agree spatially. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-073"></a>

## 073 Shape Match Cut

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Sudden / High contrast
- **Use cases**　Transition / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/073.mp4) · [HTML](index.en.html#entry-073)

- **In this clip**　Record and clock share a center and radius at the hard cut. The pickup arm points in the direction of the clock hand.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 073 --output out`
- **Reference scene**　A record spins under a shaft of slanting light. A hard cut matches its circular rim to the face of a station clock.
- **Uses or shot design**　A similar subject in the second shot picks up a shape or action established in the first.
- **Visual intent**　A hard cut carries the rim of the vinyl record into the rim of a clock. The eye holds on the same circle for an instant before recognizing the hands.
- **Implementation**　Record the center, scale, orientation and speed at the edit point. Align both sides before making the cut.
- **Timing and parameters**　Choose a cut where the record and the clock are each fully visible. Match their centers and diameters, then allow about 0.4 seconds for the hands to reveal the clock. The record label and the dial numerals give the viewer a second visual clue.
- **Troubleshooting**　If the cut looks like a sudden camera shift, superimpose the adjoining frames and match the circle centers and outer diameters. Toggle between frames. The rim should stay almost fixed while its contents clearly change.
- **Playback check**　Viewers should immediately find the matching subject in the second shot.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Shape Match Cut. Reference scene: A record spins under a shaft of slanting light. A hard cut matches its circular rim to the face of a station clock.
Implementation: Record the center, scale, orientation and speed at the edit point. Align both sides before making the cut.
Timing: Choose a cut where the record and the clock are each fully visible. Match their centers and diameters, then allow about 0.4 seconds for the hands to reveal the clock. The record label and the dial numerals give the viewer a second visual clue.
Review: Viewers should immediately find the matching subject in the second shot. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-074"></a>

## 074 Whip-Pan Transition

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Fast / Sudden / Showy
- **Use cases**　Transition / Action highlight / Music synchronization
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/074.mp4) · [HTML](index.en.html#entry-074)

- **In this clip**　Multiple camera samples stretch the bus and roofs in the direction of the pan. The motion settles on the lighthouse.
- **Source**　[cuts.js](studio/cuts.js) · `python3 studio/make.py 074 --output out`
- **Reference scene**　The camera whips right from a street corner with a bus, stretching the eaves into horizontal streaks. Blur moving in the same direction carries the cut to a headland. The surf resolves as the camera slows.
- **Uses or shot design**　Blur from a fast horizontal whip-pan carries the cut into a new scene moving in the same direction.
- **Visual intent**　A rightward whip pan turns the street and bus into horizontal bands of color. The coastal shot decelerates out of the same movement and settles on a clear horizon.
- **Implementation**　Match the two shots' peak speed and direction, then cut where motion blur is strongest.
- **Timing and parameters**　Accelerate for about 0.18 seconds. Cut within the peak-speed section where both shots move in the same direction and their pixel displacements per frame are closest. Decelerate the incoming shot over about 0.25 seconds.
- **Troubleshooting**　If the whip seems to reverse, check the actual screen direction on both sides of the cut, then match the blur length. At normal speed the sequence should feel like one rightward whip, ending on a steady horizon.
- **Playback check**　The subject in the second shot resolves as the pan stops, and the horizon never jumps in the opposite direction.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Whip-Pan Transition. Reference scene: The camera whips right from a street corner with a bus, stretching the eaves into horizontal streaks. Blur moving in the same direction carries the cut to a headland. The surf resolves as the camera slows.
Implementation: Match the two shots' peak speed and direction, then cut where motion blur is strongest.
Timing: Accelerate for about 0.18 seconds. Cut within the peak-speed section where both shots move in the same direction and their pixel displacements per frame are closest. Decelerate the incoming shot over about 0.25 seconds.
Review: The subject in the second shot resolves as the pan stops, and the horizon never jumps in the opposite direction. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-075"></a>

## 075 Push-Through Transition

- **Family**　Shot Transitions
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Spatial depth / High impact / Smooth
- **Use cases**　Opening / Transition / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/075.mp4) · [HTML](index.en.html#entry-075)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/076.mp4) · [HTML](index.en.html#entry-076)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/077.mp4) · [HTML](index.en.html#entry-077)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/078.mp4) · [HTML](index.en.html#entry-078)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/079.mp4) · [HTML](index.en.html#entry-079)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/080.mp4) · [HTML](index.en.html#entry-080)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/081.mp4) · [HTML](index.en.html#entry-081)

- **In this clip**　Six pottery profiles share a base and turntable. Hard cuts interrupt the shape while highlights follow the clay.
- **Source**　[timing.js](studio/timing.js) · `python3 studio/make.py 081 --output out`
- **Reference scene**　From one fixed camera position in a pottery workshop, five hard cuts turn a low lump of clay into a vase, first building up the belly, then narrowing the neck and turning out a thin rim.
- **Uses or shot design**　Use successive cuts at one location to remove waiting or repeated actions.
- **Visual intent**　The potter's wheel stays fixed in the composition. Five cuts advance the vase's silhouette, so viewers can see the clay being drawn taller and the waist being narrowed.
- **Implementation**　Use events or silent intervals to propose cut points, then refine them against the action and meaning.
- **Timing and parameters**　Lock the turntable center and the bottle base. Cut on frames where the hands obscure the changing shape or where the gestures match closely. Try holding about 0.3 seconds after each change of shape, with about 0.5 seconds extra for the finished piece.
- **Troubleshooting**　If the vase seems to jump to a different wheel, reframe the shots on either side of the cut around the wheel's axis. Then adjust the cut to connect the hand gestures. Squint through the five cuts. The base should stay fixed as the vase changes shape.
- **Playback check**　The edited sentence keeps its meaning, with no unintended jump in the subject's size or position.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Jump Cuts and Time Compression. Reference scene: From one fixed camera position in a pottery workshop, five hard cuts turn a low lump of clay into a vase, first building up the belly, then narrowing the neck and turning out a thin rim.
Implementation: Use events or silent intervals to propose cut points, then refine them against the action and meaning.
Timing: Lock the turntable center and the bottle base. Cut on frames where the hands obscure the changing shape or where the gestures match closely. Try holding about 0.3 seconds after each change of shape, with about 0.5 seconds extra for the finished piece.
Review: The edited sentence keeps its meaning, with no unintended jump in the subject's size or position. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-082"></a>

## 082 Seamless Loop

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Smooth / Calm
- **Use cases**　Ending / Atmospheric background / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/082.mp4) · [HTML](index.en.html#entry-082)

- **In this clip**　Six cabins stay upright. The wheel, lights and reflected water complete whole cycles across the loop.
- **Source**　[timing.js](studio/timing.js) · `python3 studio/make.py 082 --output out`
- **Reference scene**　A Ferris wheel at a seaside amusement park turns once through the dusk. Its six gondolas stay vertical and distant lights gently brighten and dim.
- **Uses or shot design**　Match the end of the action naturally to its beginning for a repeating background.
- **Visual intent**　The six gondolas orbit the axle repeatedly. Both the wheel rim and each gondola continue moving across the join, making the loop's starting point hard to spot.
- **Implementation**　Evaluate the periodic function using the frame index modulo the loop length. Output a half-open interval and check both position and its first derivative, velocity.
- **Timing and parameters**　For a 4-second loop at 24 fps, use 96 frames and advance by 360°/96 per frame. The last frame sits one increment short of a complete revolution. Fit the gondolas' additional sway to a whole number of cycles as well.
- **Troubleshooting**　If the loop feels as if it taps the brakes at the join, check for a final frame that duplicates the first. Compare the shadow and swing phase as well. Follow the same gondola for three loops and check that its spacing from frame to frame stays even.
- **Playback check**　Watch three cycles. The join should introduce neither a single-frame hold nor a flash.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Seamless Loop. Reference scene: A Ferris wheel at a seaside amusement park turns once through the dusk. Its six gondolas stay vertical and distant lights gently brighten and dim.
Implementation: Evaluate the periodic function using the frame index modulo the loop length. Output a half-open interval and check both position and its first derivative, velocity.
Timing: For a 4-second loop at 24 fps, use 96 frames and advance by 360°/96 per frame. The last frame sits one increment short of a complete revolution. Fit the gondolas' additional sway to a whole number of cycles as well.
Review: Watch three cycles. The join should introduce neither a single-frame hold nor a flash. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-083"></a>

## 083 Split Edits (J-Cut and L-Cut)

- **Family**　Time Remapping and Editing Rhythm
- **Effect type**　Other effects
- **Perceptual effect**　Smooth / Rhythmic
- **Use cases**　Transition / Talking heads and interviews / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/083.mp4) · [HTML](index.en.html#entry-083)

- **In this clip**　The picture cuts at frames 42 and 81. The original bell sound bridges the greenhouse, clock and coast.
- **Source**　[timing.js](studio/timing.js) · `python3 studio/make.py 083 --output out`
- **Reference scene**　A clock chimes while the greenhouse is still on screen. The picture cuts to the clock face, then to the shore, where the last strike continues to decay.
- **Uses or shot design**　Let sound from the next scene arrive before its picture, or carry the previous scene's sound into the next shot.
- **Visual intent**　The chime prepares the viewer to see the clock before the greenhouse shot ends. Its resonance continues after the cut to the shore, linking three locations with one complete striking sequence.
- **Implementation**　Set the audio and video in and out points separately. Leave enough ambient sound for a crossfade.
- **Timing and parameters**　Try starting the first bell strike about 0.35 seconds before the clock face appears. After the cut to the shore, retain about 0.6 seconds of its natural decay. Overlap the ambient tracks briefly while keeping the attack of the bell clear.
- **Troubleshooting**　If the change of scene sounds like a second strike, carry one continuous chime track across both picture cuts and adjust only the underlying ambience. With eyes closed, it should sound like one complete striking sequence. With eyes open, the early entrance and the lingering tail should each be easy to locate.
- **Playback check**　The sound source is identifiable, and the edit introduces no clicks or clipped words.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Split Edits (J-Cut and L-Cut). Reference scene: A clock chimes while the greenhouse is still on screen. The picture cuts to the clock face, then to the shore, where the last strike continues to decay.
Implementation: Set the audio and video in and out points separately. Leave enough ambient sound for a crossfade.
Timing: Try starting the first bell strike about 0.35 seconds before the clock face appears. After the cut to the shore, retain about 0.6 seconds of its natural decay. Overlap the ambient tracks briefly while keeping the attack of the bell clear.
Review: The sound source is identifiable, and the edit introduces no clicks or clipped words. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-084"></a>

## 084 Dolly In and Out

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Opening / Product showcase / Narrative shot
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/084.mp4) · [HTML](index.en.html#entry-084)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/085.mp4) · [HTML](index.en.html#entry-085)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/086.mp4) · [HTML](index.en.html#entry-086)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/087.mp4) · [HTML](index.en.html#entry-087)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/088.mp4) · [HTML](index.en.html#entry-088)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/089.mp4) · [HTML](index.en.html#entry-089)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/090.mp4) · [HTML](index.en.html#entry-090)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/091.mp4) · [HTML](index.en.html#entry-091)

- **In this clip**　The camera rises beside the mountain tram. Bridge piers pass faster than the village and lake below.
- **Source**　[solids.js](studio/solids.js) · `python3 studio/make.py 091 --output out`
- **Reference scene**　A red mountain tram runs along the hillside. The camera tracks beside it, then cranes above the guardrail to reveal a distant village on the valley floor.
- **Uses or shot design**　Track alongside the subject, or rise above a foreground obstruction to reveal the scene.
- **Visual intent**　The red tram establishes the travel direction. Only when the camera rises above the railing does the village appear beyond the tram, motivating the reveal.
- **Implementation**　Give the camera and its look-at point separate paths. Leave lead room and limit acceleration.
- **Timing and parameters**　Track the tram for 0.7 seconds, leaving about 1/3 of the frame width ahead of it. Rise smoothly over the next 1.5 seconds. Once the railing drops below the windows, hold another half second to take in the village.
- **Troubleshooting**　If the tram seems pinned to the center of the screen, let its front travel right by about 5% of the frame width at the start of the tracking move. During the rise, check that the railing does not cut across the tram windows for too long.
- **Playback check**　Leave lead room in the direction of travel, and stop the camera without residual drift.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Pan, Tracking Shot, and Crane Move. Reference scene: A red mountain tram runs along the hillside. The camera tracks beside it, then cranes above the guardrail to reveal a distant village on the valley floor.
Implementation: Give the camera and its look-at point separate paths. Leave lead room and limit acceleration.
Timing: Track the tram for 0.7 seconds, leaving about 1/3 of the frame width ahead of it. Rise smoothly over the next 1.5 seconds. Once the railing drops below the windows, hold another half second to take in the village.
Review: Leave lead room in the direction of travel, and stop the camera without residual drift. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-092"></a>

## 092 Turntable Presentation

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Motion
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/092.mp4) · [HTML](index.en.html#entry-092)

- **In this clip**　A depth buffer handles the radio’s case, grille, handle and controls. Brief holds show both front and back.
- **Source**　[solids.js](studio/solids.js) · `python3 studio/make.py 092 --output out`
- **Reference scene**　A portable walnut radio rotates on a short-pile turntable. Its woven speaker grille, tuning scale, brass handle, and rear panel come into view in turn.
- **Uses or shot design**　Rotate an object about a fixed axis to reveal its surfaces in sequence.
- **Visual intent**　The rotating portable radio reveals its speaker, body thickness and back cover in turn. Highlights from a fixed light source help the viewer read its corners and materials.
- **Implementation**　Fix the object's center and the light source. Rotate the model about its own axis while keeping its scale constant.
- **Timing and parameters**　Hold the front view for 8 frames to read the markings. Turn slowly through 45° toward the front three-quarter view, then accelerate past the narrow side. Hold for at least 0.5 seconds when the back panel faces the camera.
- **Troubleshooting**　If the radio wobbles off-center, run the vertical axis through the geometric center of its base and lock the camera. As the front turns away and the back comes into view, the base center should stay over the same mark.
- **Playback check**　The model turns on its intended axis without orbiting an offset point in the scene. Hold on important surfaces.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Turntable Presentation. Reference scene: A portable walnut radio rotates on a short-pile turntable. Its woven speaker grille, tuning scale, brass handle, and rear panel come into view in turn.
Implementation: Fix the object's center and the light source. Rotate the model about its own axis while keeping its scale constant.
Timing: Hold the front view for 8 frames to read the markings. Turn slowly through 45° toward the front three-quarter view, then accelerate past the narrow side. Hold for at least 0.5 seconds when the back panel faces the camera.
Review: The model turns on its intended axis without orbiting an offset point in the scene. Hold on important surfaces. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-093"></a>

## 093 Exploded View

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Product showcase / Tutorial
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/093.mp4) · [HTML](index.en.html#entry-093)

- **In this clip**　The cap, plunger, tapered spring and base separate along one axis and settle back in reverse order.
- **Source**　[solids.js](studio/solids.js) · `python3 studio/make.py 093 --output out`
- **Reference scene**　A ruby-red industrial push button separates along its assembly axis to reveal the cap, plunger, conical spring and base. The parts then return to their original arrangement.
- **Uses or shot design**　Separate parts along their assembly directions, then return them in the original sequence.
- **Visual intent**　Align the button cap, plunger, spring and base along one clear assembly axis. The spaces between the parts let viewers see how the button springs back after a press.
- **Implementation**　Load the separate parts, pivots and assembly order. Store each part's original local transform.
- **Timing and parameters**　Fix the base in place. Move the cap first, followed by the plunger and then the spring at 3-frame intervals. At full separation, leave at least half a spring-coil diameter between adjacent parts. Hold for 0.7 seconds, then reassemble in reverse order.
- **Troubleshooting**　If the parts seem to drift apart at random, limit sideways movement and place the spring's lower end on the centerline of its socket in the base. Before reassembly, a line through each part should pass through its matching mounting point.
- **Playback check**　Base the motion on the actual structure. Reassembled parts should align without intersecting.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Exploded View. Reference scene: A ruby-red industrial push button separates along its assembly axis to reveal the cap, plunger, conical spring and base. The parts then return to their original arrangement.
Implementation: Load the separate parts, pivots and assembly order. Store each part's original local transform.
Timing: Fix the base in place. Move the cap first, followed by the plunger and then the spring at 3-frame intervals. At full separation, leave at least half a spring-coil diameter between adjacent parts. Hold for 0.7 seconds, then reassemble in reverse order.
Review: Base the motion on the actual structure. Reassembled parts should align without intersecting. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-094"></a>

## 094 Cutaway and Cross Section

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Product showcase / Tutorial / Map tour
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/094.mp4) · [HTML](index.en.html#entry-094)

- **In this clip**　The cut plane exposes changing rock boundaries and a continuous gold vein beneath the terrain mesh.
- **Source**　[solids.js](studio/solids.js) · `python3 studio/make.py 094 --output out`
- **Reference scene**　A cut advances from the far edge of a geological specimen. Beneath the opened ridge, folded sedimentary layers and a gold-colored mineral vein running from top to bottom are revealed.
- **Uses or shot design**　Pass a clipping plane through a solid to reveal its interior outlines or structure.
- **Visual intent**　Use the mountain's outline to establish scale. Reveal the sedimentary layers on the cut face, then the mineral vein crossing them, so viewers can distinguish the exposed interior from the original slope.
- **Implementation**　Use a clipping plane to discard fragments on one side. Generate a cap over the exposed cross section if needed.
- **Timing and parameters**　Advance the cutting plane through 60% of the mountain's thickness over about 2 seconds. At the first complete cross section of the ore vein, reduce speed by about half and hold for 0.5 seconds to read the strata.
- **Troubleshooting**　If half the mountain looks as though it has been erased, cap the cut surface and give it a distinct brightness. Pause at the ore vein. The strata should run continuously to the cut edge with no gaps showing through.
- **Playback check**　Keep the cut direction steady and assign a cross-section material that agrees with the internal structure.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Cutaway and Cross Section. Reference scene: A cut advances from the far edge of a geological specimen. Beneath the opened ridge, folded sedimentary layers and a gold-colored mineral vein running from top to bottom are revealed.
Implementation: Use a clipping plane to discard fragments on one side. Generate a cap over the exposed cross section if needed.
Timing: Advance the cutting plane through 60% of the mountain's thickness over about 2 seconds. At the first complete cross section of the ore vein, reduce speed by about half and hold for 0.5 seconds to read the strata.
Review: Keep the cut direction steady and assign a cross-section material that agrees with the internal structure. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-095"></a>

## 095 Wireframe-to-Solid Reveal

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Showy / Layered reveal
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/095.mp4) · [HTML](index.en.html#entry-095)

- **In this clip**　A single rotating profile defines the wire grid, rim and glazed vessel as the reveal travels up its surface.
- **Source**　[solids.js](studio/solids.js) · `python3 studio/make.py 095 --output out`
- **Reference scene**　A horizontal sweep of light transforms the bottle's wireframe grid into peacock-blue glaze. The reflection on the shoulder and the thickness of the lip become visible.
- **Uses or shot design**　Structural lines progressively resolve into a complete, shadeable model.
- **Visual intent**　As the scan line crosses the vase, glazed ceramic gradually replaces the corresponding wireframe. The outlines of the shoulder and lip stay continuous across the transition.
- **Implementation**　Render wireframe and solid passes from the same geometry and switch between them using a spatial threshold.
- **Timing and parameters**　Show the full wireframe for 0.4 seconds. Move a horizontal scan line along the entire bottle height over 1.6 seconds, using a transition band 3%–5% of the bottle height. Leave the final interval for reflections on the glaze.
- **Troubleshooting**　If the effect resembles a dissolve between two different bottles, use the same vertices and camera for the wireframe and shaded surface. Freeze with the scan line halfway across the shoulder. The left and right outlines should join exactly above and below the line.
- **Playback check**　The two passes share coordinates and do not flicker from depth conflicts.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Wireframe-to-Solid Reveal. Reference scene: A horizontal sweep of light transforms the bottle's wireframe grid into peacock-blue glaze. The reflection on the shoulder and the thickness of the lip become visible.
Implementation: Render wireframe and solid passes from the same geometry and switch between them using a spatial threshold.
Timing: Show the full wireframe for 0.4 seconds. Move a horizontal scan line along the entire bottle height over 1.6 seconds, using a transition band 3%–5% of the bottle height. Leave the final interval for reflections on the glaze.
Review: The two passes share coordinates and do not flicker from depth conflicts. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-096"></a>

## 096 Assembly from Instanced Elements

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Layered reveal
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/096.mp4) · [HTML](index.en.html#entry-096)

- **In this clip**　Wedges of seating descend ring by ring. Lighting separates the treads from their risers and keeps three aisles clear.
- **Source**　[solids.js](studio/solids.js) · `python3 studio/make.py 096 --output out`
- **Reference scene**　Wedge-shaped seating sections settle into a semicircular theater, tier by tier from the inner ring outward. Together they form an open-air auditorium with three stairways.
- **Uses or shot design**　Assemble a building, set of blocks, or equipment modules in order.
- **Visual intent**　Each lower row settles into place as a support for the one above. From the stage, the seating rises in tiers toward the back, with the center aisle providing a fixed direction reference.
- **Implementation**　Generate positions and delays from instance IDs and submit the mesh transforms in batches.
- **Timing and parameters**　Start each module half a seat height above its destination and let it settle in 5 frames. Start adjacent modules in the same row 1 frame apart. Start the first module of the upper row once the row below has settled.
- **Troubleshooting**　If the whole seating area seems to flash into existence, increase the time between rows and reduce the bounce as each section lands. Pause anywhere during assembly. The highest installed row should have continuous support all the way down.
- **Playback check**　The hierarchy and load-bearing relationships make sense, with no parts floating without support.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Assembly from Instanced Elements. Reference scene: Wedge-shaped seating sections settle into a semicircular theater, tier by tier from the inner ring outward. Together they form an open-air auditorium with three stairways.
Implementation: Generate positions and delays from instance IDs and submit the mesh transforms in batches.
Timing: Start each module half a seat height above its destination and let it settle in 5 frames. Start adjacent modules in the same row 1 frame apart. Start the first module of the upper row once the row below has settled.
Review: The hierarchy and load-bearing relationships make sense, with no parts floating without support. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-097"></a>

## 097 Point Cloud to Surface

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Showy / Layered reveal / Spatial depth
- **Use cases**　Data explanation / Tutorial / Map tour
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/097.mp4) · [HTML](index.en.html#entry-097)

- **In this clip**　The point cloud and triangles share one terrain grid. The advancing scan fills successive rows using surface normals.
- **Source**　[solids.js](studio/solids.js) · `python3 studio/make.py 097 --output out`
- **Reference scene**　Bright points scattered across a survey table assemble into triangular faces on a shared sampling grid of a mountain ridge. The shaded and illuminated slopes appear behind the advancing scan front.
- **Uses or shot design**　Scan points gradually reveal solid terrain or the surface of an object.
- **Visual intent**　Let the measured points first describe the ridgeline, then fill in triangular faces on that same sampling grid. Viewers can follow the summit as it changes from a set of points to a surface.
- **Implementation**　Put the sample points and target surface in the same coordinate system. Use a moving scan plane to control visibility.
- **Timing and parameters**　Show the points alone for about 0.6 seconds. Add one row of faces every 2 frames, working from the nearest row to the farthest. Keep the measurement points visible for 4 frames after adding the faces, then dim them.
- **Troubleshooting**　If a large triangle suddenly bridges a valley and flattens the ridge, connect only adjacent grid samples and lock the measurement positions. Compare the same peak at the start and end. It should stay on its original survey point.
- **Playback check**　Surface and point samples agree spatially. Keep the limits of sparse data visible.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Point Cloud to Surface. Reference scene: Bright points scattered across a survey table assemble into triangular faces on a shared sampling grid of a mountain ridge. The shaded and illuminated slopes appear behind the advancing scan front.
Implementation: Put the sample points and target surface in the same coordinate system. Use a moving scan plane to control visibility.
Timing: Show the points alone for about 0.6 seconds. Add one row of faces every 2 frames, working from the nearest row to the farthest. Keep the measurement points visible for 4 frames after adding the faces, then dim them.
Review: Surface and point samples agree spatially. Keep the limits of sparse data visible. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-098"></a>

## 098 Skeletal Joint Animation

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Lifelike / Rhythmic
- **Use cases**　Tutorial / Character performance
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/098.mp4) · [HTML](index.en.html#entry-098)

- **In this clip**　Shoulder, elbow and wrist curves are offset by a few frames. The tip of the baton finishes the rebound.
- **Source**　[acting.js](studio/acting.js) · `python3 studio/make.py 098 --output out`
- **Reference scene**　In side light, a conductor lifts the shoulder and elbow first. The forearm and wrist follow in sequence to drive a slender white baton, with the score in the foreground.
- **Uses or shot design**　Movement passes down the hierarchy from upper arm to forearm to hand.
- **Visual intent**　Let shoulder, elbow, and wrist act in sequence to draw the conductor's baton through an arc. The tip should mark the beat distinctly as the joints follow through.
- **Implementation**　Bind skinning weights to the mesh, interpolate each joint's local rotation and compute world-space poses along the hierarchy.
- **Timing and parameters**　On the preparatory beat, raise the upper arm first. The forearm follows 2 frames later, and the wrist another 1 frame later. Accelerate into the downbeat over about 4 frames. Give the baton tip 2 frames of rebound after it hits the beat.
- **Troubleshooting**　If the baton handle slides in the palm, bind the grip point in the hand bone's local coordinates and put the rotation pivots at the shoulder, elbow and wrist. In slow motion, the tip should trace an arc while the handle stays seated in the hand.
- **Playback check**　Elbows and knees bend in the intended direction, and the shape retains its volume at the joints.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Skeletal Joint Animation. Reference scene: In side light, a conductor lifts the shoulder and elbow first. The forearm and wrist follow in sequence to drive a slender white baton, with the score in the foreground.
Implementation: Bind skinning weights to the mesh, interpolate each joint's local rotation and compute world-space poses along the hierarchy.
Timing: On the preparatory beat, raise the upper arm first. The forearm follows 2 frames later, and the wrist another 1 frame later. Accelerate into the downbeat over about 4 frames. Give the baton tip 2 frames of rebound after it hits the beat.
Review: Elbows and knees bend in the intended direction, and the shape retains its volume at the joints. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-099"></a>

## 099 Walk and Run Cycles with Foot Plants

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Rhythmic / Lifelike
- **Use cases**　Character performance / Action highlight
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/099.mp4) · [HTML](index.en.html#entry-099)

- **In this clip**　A planted shoe holds a fixed position on the platform. The knee bends to connect it to the moving hip.
- **Source**　[acting.js](studio/acting.js) · `python3 studio/make.py 099 --output out`
- **Reference scene**　A worker crosses the marked floor of an old station platform. The swinging foot clears the supporting leg, and each heel in turn plants and holds its spot on the ground.
- **Uses or shot design**　The body advances while the support foot stays briefly fixed on the ground.
- **Visual intent**　Let the soles plant alternately on the marked floor. As each supporting foot holds steady, the hips pass over it so the contact conveys body weight.
- **Implementation**　Build the cycle from contact, down, passing and up poses. Lock the planted foot during the stance phase.
- **Timing and parameters**　Try a complete left–right gait cycle of 24 frames. Keep each foot planted for about 13–15 frames during stance and roll from heel to toe before push-off.
- **Troubleshooting**　If the walker seems to slide on a treadmill, recalculate the root's speed from the actual distance covered in one cycle. Align the floor markings and overlay several midstance frames. The contact points under the shoe should nearly coincide.
- **Playback check**　The soles maintain traction, and cadence matches forward speed.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Walk and Run Cycles with Foot Plants. Reference scene: A worker crosses the marked floor of an old station platform. The swinging foot clears the supporting leg, and each heel in turn plants and holds its spot on the ground.
Implementation: Build the cycle from contact, down, passing and up poses. Lock the planted foot during the stance phase.
Timing: Try a complete left–right gait cycle of 24 frames. Keep each foot planted for about 13–15 frames during stance and roll from heel to toe before push-off.
Review: The soles maintain traction, and cadence matches forward speed. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-100"></a>

## 100 Inverse Kinematics Reach and Grasp

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Smooth / Focused
- **Use cases**　Product showcase / Tutorial / Character performance
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/100.mp4) · [HTML](index.en.html#entry-100)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/101.mp4) · [HTML](index.en.html#entry-101)
- **English captions**　[WebVTT](media/captions/101.en.vtt)

- **In this clip**　Three syllable onsets cue closures, opening, spreading and rounding. The mouth relaxes between sounds.
- **Source**　[acting.js](studio/acting.js) · `python3 studio/make.py 101 --output out`
- **Reference scene**　In close-up, a speaker articulates three separate syllables: a closed-lip stop followed by release, spread lips, and rounded lips. The mouth returns naturally toward rest during pauses.
- **Uses or shot design**　Mouth shapes change with phonemes or visemes, as in digital presenters and dubbed animation.
- **Visual intent**　Give each syllable a visibly distinct mouth shape: start “ba” with closed lips that release, spread the lips sideways for “yi,” and round them for “wu.” Viewers should be able to tell the syllables apart from the face alone.
- **Implementation**　Use a time-aligned phoneme track, map phonemes to viseme weights and smooth the transitions between adjacent mouth shapes.
- **Timing and parameters**　Use the original syllable onsets. Close the lips 1–2 frames before bā and open them on the release. Hold the spread shape for yī and the rounded shape for wū through the steady part of each vowel.
- **Troubleshooting**　If every syllable produces the same open mouth, adjust mouth width, opening height, and lip rounding separately. With sound muted, “yi” should be the widest mouth shape and “wu” the narrowest. Restore sound and check when the lips part for “ba.”
- **Playback check**　The lips meet on closed-lip sounds and return to an appropriate resting pose in silence.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Lip Sync. Reference scene: In close-up, a speaker articulates three separate syllables: a closed-lip stop followed by release, spread lips, and rounded lips. The mouth returns naturally toward rest during pauses.
Implementation: Use a time-aligned phoneme track, map phonemes to viseme weights and smooth the transitions between adjacent mouth shapes.
Timing: Use the original syllable onsets. Close the lips 1–2 frames before bā and open them on the release. Hold the spread shape for yī and the rounded shape for wū through the steady part of each vowel.
Review: The lips meet on closed-lip sounds and return to an appropriate resting pose in silence. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-102"></a>

## 102 Facial Blending and Eye Gaze

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　Lifelike / Playful
- **Use cases**　Character performance / Narrative shot
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/102.mp4) · [HTML](index.en.html#entry-102)

- **In this clip**　The eyes follow the butterfly first. The brows rise three frames later, followed by the corners of the mouth.
- **Source**　[acting.js](studio/acting.js) · `python3 studio/make.py 102 --output out`
- **Reference scene**　A golden butterfly flies from beside the character to the upper right. The eyes follow first, with a raised brow and the lift of a mouth corner following slightly later.
- **Uses or shot design**　The eyes find the target first. The brows, eyelids, and corners of the mouth follow.
- **Visual intent**　Have the pupils find the butterfly in the upper right first. The eyebrows lift and a slight smile follows, making the character look as though they have just spotted something.
- **Implementation**　Drive gaze, blinks and facial blend shapes independently. Limit the sum of overlapping weights.
- **Timing and parameters**　Once the butterfly enters the field of view, turn both eyes toward it over 2–3 frames. Raise the brows 3 frames later, lift the mouth corners over another 6–8 frames and hold the final gaze for half a second.
- **Troubleshooting**　If the gaze seems to pass beyond the butterfly, aim from the center of each eye at the same target and limit pupil travel within the lids. Pause to check that both lines of sight converge on the butterfly.
- **Playback check**　The changing expression preserves the character's identity, and both eyes share a point of focus.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Facial Blending and Eye Gaze. Reference scene: A golden butterfly flies from beside the character to the upper right. The eyes follow first, with a raised brow and the lift of a mouth corner following slightly later.
Implementation: Drive gaze, blinks and facial blend shapes independently. Limit the sum of overlapping weights.
Timing: Once the butterfly enters the field of view, turn both eyes toward it over 2–3 frames. Raise the brows 3 frames later, lift the mouth corners over another 6–8 frames and hold the final gaze for half a second.
Review: The changing expression preserves the character's identity, and both eyes share a point of focus. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-103"></a>

## 103 Motion Capture and Retargeting

- **Family**　Characters, Rigs, and Facial Performance
- **Effect type**　Characters
- **Perceptual effect**　High contrast / Rhythmic
- **Use cases**　Tutorial / Character performance
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/103.mp4) · [HTML](index.en.html#entry-103)

- **In this clip**　One sequence of joint angles drives both figures. The two sets of arm lengths produce different paths at the hands.
- **Source**　[acting.js](studio/acting.js) · `python3 studio/make.py 103 --output out`
- **Reference scene**　The same shoulder and elbow curves drive a teal reference skeleton and a long-armed puppet. Their different proportions produce separate hand trajectories.
- **Uses or shot design**　Transfer a live performer's motion to a character with different proportions.
- **Visual intent**　Show the reference skeleton and the long-armed puppet side by side performing the same arm lift and turn. Their shared action beats let viewers see how proportions affect the hand paths.
- **Implementation**　Map the joints from the pose data. Correct rest poses and scale, then lock contact points.
- **Timing and parameters**　Show both rest poses for 8 frames. Transfer the local shoulder and elbow angles on the same time curve while retaining each skeleton’s bone lengths. Hold the raised arm for 4 frames for comparison.
- **Troubleshooting**　If the puppet's shoulder twists behind its back, calibrate the rest pose and the joints' local axes before transferring rotations. Overlay the elbow angles. Both elbows should bend in the same direction and reach their peaks on the same frame.
- **Playback check**　The ground height is correct, and differences in bone length between source and target do not make the limbs drift.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Motion Capture and Retargeting. Reference scene: The same shoulder and elbow curves drive a teal reference skeleton and a long-armed puppet. Their different proportions produce separate hand trajectories.
Implementation: Map the joints from the pose data. Correct rest poses and scale, then lock contact points.
Timing: Show both rest poses for 8 frames. Transfer the local shoulder and elbow angles on the same time curve while retaining each skeleton’s bone lengths. Hold the raised arm for 4 frames for comparison.
Review: The ground height is correct, and differences in bone length between source and target do not make the limbs drift. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-104"></a>

## 104 Directional Emission and Sparks

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Showy / Fast / Sudden
- **Use cases**　Product showcase / Action highlight
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/104.mp4) · [HTML](index.en.html#entry-104)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/105.mp4) · [HTML](index.en.html#entry-105)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/106.mp4) · [HTML](index.en.html#entry-106)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/107.mp4) · [HTML](index.en.html#entry-107)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/108.mp4) · [HTML](index.en.html#entry-108)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/109.mp4) · [HTML](index.en.html#entry-109)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/110.mp4) · [HTML](index.en.html#entry-110)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/111.mp4) · [HTML](index.en.html#entry-111)

- **In this clip**　Contact angles constrain successive dominoes. The moving camera shows how the fallen tiles rest on one another.
- **Source**　[dynamics.js](studio/dynamics.js) · `python3 studio/make.py 111 --output out`
- **Reference scene**　A wooden ball rolls onto a long table. Dominoes fall from the near end to the far end and finish resting against their neighbors.
- **Uses or shot design**　A ball strikes blocks, transmitting motion from one contact to the next.
- **Visual intent**　Clearly show the wooden ball contacting the first domino. Each subsequent fall should be traceable to the preceding collision, establishing the direction of the chain reaction.
- **Implementation**　Match collision geometry, masses and restitution to the scene scale. Use a fixed time step and cache poses.
- **Timing and parameters**　Space the dominoes about 0.5–0.7 domino heights apart. Give the wooden ball about 0.5 seconds to roll in before the first falls. Start with 4 physics substeps per frame during contact.
- **Troubleshooting**　If a domino falls early or its neighbor passes through it, reduce the simulation step and check the collision shapes. Advance through any pair in the middle frame by frame: contact must precede the second domino's rotation.
- **Playback check**　Contact shows no obvious interpenetration. Rendering the shot in separate sections reproduces the same collision sequence.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Rigid-Body Collisions and Chain Reactions. Reference scene: A wooden ball rolls onto a long table. Dominoes fall from the near end to the far end and finish resting against their neighbors.
Implementation: Match collision geometry, masses and restitution to the scene scale. Use a fixed time step and cache poses.
Timing: Space the dominoes about 0.5–0.7 domino heights apart. Give the wooden ball about 0.5 seconds to roll in before the first falls. Start with 4 physics substeps per frame during contact.
Review: Contact shows no obvious interpenetration. Rendering the shot in separate sections reproduces the same collision sequence. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-112"></a>

## 112 Springs and Suspended Objects

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Shaky / Rhythmic
- **Use cases**　Product showcase / Tutorial
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/112.mp4) · [HTML](index.en.html#entry-112)

- **In this clip**　A damped oscillator drives the spring spacing, brass weight and pointer against one red reference line.
- **Source**　[dynamics.js](studio/dynamics.js) · `python3 studio/make.py 112 --output out`
- **Reference scene**　A brass weight drops beside a ruler and crosses a red reference line several times. The changes in coil spacing diminish with the oscillation amplitude.
- **Uses or shot design**　A displaced, suspended object oscillates vertically with gradually diminishing amplitude.
- **Visual intent**　The released weight crosses a fixed scale mark. Its first reversal has the largest amplitude, and it finally settles at that mark, showing the spring's equilibrium position.
- **Implementation**　For a simple oscillation, evaluate an analytical damped curve. For a system with multiple joints, solve its constraints and cache the result.
- **Timing and parameters**　Start with a 0.75-second round trip. On the same side, the next peak should be about 50–65% of the previous one. Show at least two crossings of the reference line so the damping reads.
- **Troubleshooting**　If the weight always stops on the same side, check the spring force's direction and the equilibrium length. Mark successive peaks on the same side of the scale. They should approach zero while the period stays roughly constant.
- **Playback check**　The attachment point stays fixed and the oscillation decays according to the chosen damping.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Springs and Suspended Objects. Reference scene: A brass weight drops beside a ruler and crosses a red reference line several times. The changes in coil spacing diminish with the oscillation amplitude.
Implementation: For a simple oscillation, evaluate an analytical damped curve. For a system with multiple joints, solve its constraints and cache the result.
Timing: Start with a 0.75-second round trip. On the same side, the next peak should be about 50–65% of the previous one. Show at least two crossings of the reference line so the damping reads.
Review: The attachment point stays fixed and the oscillation decays according to the chosen damping. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-113"></a>

## 113 Cloth, Flags, and Hair

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Lifelike / Smooth
- **Use cases**　Product showcase / Character performance / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/113.mp4) · [HTML](index.en.html#entry-113)

- **In this clip**　A traveling delay carries wind from the fixed edge to the free one. Cloth and checks share the same shaded mesh.
- **Source**　[dynamics.js](studio/dynamics.js) · `python3 studio/make.py 113 --output out`
- **Reference scene**　A checkered flag is fastened to a brass pole at a mountain camp. Crosswinds carry folds in waves toward the free edge, bending the checks with the cloth.
- **Uses or shot design**　Soft material folds under the combined effects of anchors, gravity, and wind.
- **Visual intent**　Keep the checks near the flagpole nearly straight and let folds develop toward the free edge. Viewers should be able to follow a single line in the pattern and see which way the wind wave travels.
- **Implementation**　Pin boundary points, define collision bodies and simulate mesh or strand positions in advance. Interpolate the cached frames.
- **Timing and parameters**　Pin the leftmost column of vertices. Let the main wave travel from pole to tip in about 0.45 seconds. Start with tip displacement at 10% of flag height and add a finer wave.
- **Troubleshooting**　If the flag swings like a sheet of rubber around the pole, reduce mesh stretch and increase the phase offset between columns. Step through the motion: checks near the pole should stay the same width, and crests should reach the tip in turn.
- **Playback check**　Attachment points stay in contact, the cloth clears the body, and the silhouette is continuous at the cut.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Cloth, Flags, and Hair. Reference scene: A checkered flag is fastened to a brass pole at a mountain camp. Crosswinds carry folds in waves toward the free edge, bending the checks with the cloth.
Implementation: Pin boundary points, define collision bodies and simulate mesh or strand positions in advance. Interpolate the cached frames.
Timing: Pin the leftmost column of vertices. Let the main wave travel from pole to tip in about 0.45 seconds. Start with tip displacement at 10% of flag height and add a finer wave.
Review: Attachment points stay in contact, the cloth clears the body, and the silhouette is continuous at the cut. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-114"></a>

## 114 Soft Bodies and Elastic Compression

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Shaky / Playful
- **Use cases**　Product showcase / Tutorial
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/114.mp4) · [HTML](index.en.html#entry-114)

- **In this clip**　The gel changes width and height together to approximate constant volume. Bubbles and reflections deform with it.
- **Source**　[dynamics.js](studio/dynamics.js) · `python3 studio/make.py 114 --output out`
- **Reference scene**　A bubble-filled emerald gel drops onto a glass plate. On contact it bulges sideways, and waves from the edges travel back toward the center.
- **Uses or shot design**　An elastic object deforms locally on contact with a plane, then rebounds.
- **Visual intent**　Flatten the gel's bottom edge against the glass before the sides bulge. As the gel rebounds, its top keeps swaying, showing weight transferring through the soft body.
- **Implementation**　Use a volume-constrained soft body or deformation cage. Save the deformed vertices.
- **Timing and parameters**　Within 2–3 frames after contact, compress the object to about 72% of its original height and spread it sideways to approximately conserve volume. Follow with two diminishing oscillations of roughly 0.35 seconds each.
- **Troubleshooting**　If the whole image seems to stretch sideways, fix the contact point and deform the bottom first, delaying the top. At maximum compression the gel must stay above the tabletop and retain full, rounded flanks.
- **Playback check**　The contact zone deforms first. The object's overall volume agrees with the chosen material.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Soft Bodies and Elastic Compression. Reference scene: A bubble-filled emerald gel drops onto a glass plate. On contact it bulges sideways, and waves from the edges travel back toward the center.
Implementation: Use a volume-constrained soft body or deformation cage. Save the deformed vertices.
Timing: Within 2–3 frames after contact, compress the object to about 72% of its original height and spread it sideways to approximately conserve volume. Follow with two diminishing oscillations of roughly 0.35 seconds each.
Review: The contact zone deforms first. The object's overall volume agrees with the chosen material. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-115"></a>

## 115 Liquids and Splashes

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Sudden / Lifelike
- **Use cases**　Product showcase / Action highlight / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/115.mp4) · [HTML](index.en.html#entry-115)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/116.mp4) · [HTML](index.en.html#entry-116)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · audio · [MP4](media/117.mp4) · [HTML](index.en.html#entry-117)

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
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/118.mp4) · [HTML](index.en.html#entry-118)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/119.mp4) · [HTML](index.en.html#entry-119)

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
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/120.mp4) · [HTML](index.en.html#entry-120)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/121.mp4) · [HTML](index.en.html#entry-121)

- **In this clip**　Alternate sectors reflect their polar angle. The rings slide independently while the glass borders meet at the seams.
- **Source**　[material.js](studio/material.js) · `python3 studio/make.py 121 --output out`
- **Reference scene**　Eight mirrored sectors combine peacock-green leaf veins, burgundy glass, and amber diamonds into a circular rosette. The patterns slide slowly within each sector and meet their reflected borders at the seams.
- **Uses or shot design**　Repeat, rotate, or mirror a design around a central point.
- **Visual intent**　Arrange eight mirrored petals around a fixed center. When a diamond reaches a sector boundary, it should share an outline with the neighboring sector, making the rosette read as one design.
- **Implementation**　Convert sample coordinates to radius and polar angle. Reduce the angle modulo a sector, mirror alternating sectors and resample.
- **Timing and parameters**　Use eight 45° sectors. Reverse the angular coordinate in alternating sectors. Move the petals radially about 15% of the disk radius in 2 seconds and taper displacement toward the center.
- **Troubleshooting**　If the seams open up during rotation, make adjoining sectors sample identical pattern coordinates at their shared edge. Pause when a leaf tip meets a seam. The two sides should make a complete, symmetrical point.
- **Playback check**　The center holds steady, with no visible lines at the sector boundaries.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Kaleidoscopes and Polar Patterns. Reference scene: Eight mirrored sectors combine peacock-green leaf veins, burgundy glass, and amber diamonds into a circular rosette. The patterns slide slowly within each sector and meet their reflected borders at the seams.
Implementation: Convert sample coordinates to radius and polar angle. Reduce the angle modulo a sector, mirror alternating sectors and resample.
Timing: Use eight 45° sectors. Reverse the angular coordinate in alternating sectors. Move the petals radially about 15% of the disk radius in 2 seconds and taper displacement toward the center.
Review: The center holds steady, with no visible lines at the sector boundaries. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-122"></a>

## 122 Material Blending and Replacement

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/122.mp4) · [HTML](index.en.html#entry-122)

- **In this clip**　Sphere normals place the reflected window, floor and light box. Their highlights tighten as wood gives way to silver.
- **Source**　[material.js](studio/material.js) · `python3 studio/make.py 122 --output out`
- **Reference scene**　A turned wooden sphere on a ceramic base gradually loses its grain. Reflections of a window grid and narrow lightbox sharpen on the same surface until it resembles cool silver.
- **Uses or shot design**　A single surface changes between finishes such as matte, gloss, wood, and metal.
- **Visual intent**　Keep the sphere's silhouette fixed. As the wood grain fades, reflected light should change from broad and soft to narrow and bright. The same light reveals the transition to metal.
- **Implementation**　Align UVs and lighting. Interpolate material parameters or blend two shaders through a mask.
- **Timing and parameters**　Over roughly 1.5 seconds, decrease roughness from 0.7 to 0.18, fade the wood grain and increase metalness. Hold for 0.6 seconds so the environment reflected in the sphere can be read.
- **Troubleshooting**　If only the color changes from brown to silver-gray, add a bright window and a dark wall to the environment and turn off autoexposure. On the final frame the window's shape should be visible in the sphere and its ground contact should match the first frame.
- **Playback check**　Changes come from the material properties. The model's silhouette and texture scale stay consistent throughout.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Material Blending and Replacement. Reference scene: A turned wooden sphere on a ceramic base gradually loses its grain. Reflections of a window grid and narrow lightbox sharpen on the same surface until it resembles cool silver.
Implementation: Align UVs and lighting. Interpolate material parameters or blend two shaders through a mask.
Timing: Over roughly 1.5 seconds, decrease roughness from 0.7 to 0.18, fade the wood grain and increase metalness. Hold for 0.6 seconds so the environment reflected in the sphere can be read.
Review: Changes come from the material properties. The model's silhouette and texture scale stay consistent throughout. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-123"></a>

## 123 Reaction–Diffusion Patterns

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Dreamlike / Layered reveal
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/123.mp4) · [HTML](index.en.html#entry-123)

- **In this clip**　A seeded reaction–diffusion pattern evolves in two alternating buffers. Local concentration changes light the ridges.
- **Source**　[material.js](studio/material.js) · `python3 studio/make.py 123 --output out`
- **Reference scene**　A glass Petri dish is seen from above in slanting light. Scattered jade-green spots lengthen, their edges split, and a connected maze grows from the original patches.
- **Uses or shot design**　Local spots gradually grow into stripes, branches, and mazes.
- **Visual intent**　Let seed spots in the dish form short streaks and then branch into a maze. Viewers should be able to follow an established colony-like line into a new branch.
- **Implementation**　Initialize two concentration fields, iterate reaction and diffusion, and cache the texture sequence offline.
- **Timing and parameters**　Fix the initial seed. For Gray–Scott, start with a feed rate of 0.035 and a kill rate of 0.062. Adjust iteration count for grid spacing so that a branch takes at least 6 frames to grow.
- **Troubleshooting**　If the result looks like a cross dissolve between two patterns, maintain and evolve the same concentration field for the entire shot. Track one seed frame by frame and check that branches extend from existing edges.
- **Playback check**　The same seed reproduces the pattern. The boundary handling and time step keep the numerical solution stable.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Reaction–Diffusion Patterns. Reference scene: A glass Petri dish is seen from above in slanting light. Scattered jade-green spots lengthen, their edges split, and a connected maze grows from the original patches.
Implementation: Initialize two concentration fields, iterate reaction and diffusion, and cache the texture sequence offline.
Timing: Fix the initial seed. For Gray–Scott, start with a feed rate of 0.035 and a kill rate of 0.062. Adjust iteration count for grid spacing so that a branch takes at least 6 frames to grow.
Review: The same seed reproduces the pattern. The boundary handling and time step keep the numerical solution stable. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-124"></a>

## 124 ASCII Art and Luminance Mosaics

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Showy / Retro / Layered reveal
- **Use cases**　Opening / Transition / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/124.mp4) · [HTML](index.en.html#entry-124)

- **In this clip**　Mean brightness within each cell chooses a glyph and weight. Cool and warm tones keep the moon’s terminator readable.
- **Source**　[material.js](studio/material.js) · `python3 studio/make.py 124 --output out`
- **Reference scene**　The half-lit moon hangs in a deep blue sky. Characters with different ink coverage appear along the conversion boundary while its craters and terminator remain recognizable.
- **Uses or shot design**　Individual characters or blocks are visible up close, while the original image remains recognizable from a distance.
- **Visual intent**　Use the ink coverage of monospaced glyphs to distinguish the lit lunar surface, crater shadows, and the dark side. The terminator should form one continuous arc across the conversion boundary.
- **Implementation**　Sample luminance in blocks. Choose monospaced glyphs or color cells with appropriate ink coverage and keep the grid stable.
- **Timing and parameters**　At 640 px wide, try 6 × 10 px character cells with 6–8 glyph densities selected by average cell luminance. Sweep across columns over about 1.5 seconds without moving the grid.
- **Troubleshooting**　If every crater becomes the same character, measure ink coverage with the actual font and rerank the glyphs. At thumbnail size the large craters and lunar limb should still correspond to the source.
- **Playback check**　Check both viewing scales: the silhouette reads from a distance, and the characters resolve up close.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using ASCII Art and Luminance Mosaics. Reference scene: The half-lit moon hangs in a deep blue sky. Characters with different ink coverage appear along the conversion boundary while its craters and terminator remain recognizable.
Implementation: Sample luminance in blocks. Choose monospaced glyphs or color cells with appropriate ink coverage and keep the grid stable.
Timing: At 640 px wide, try 6 × 10 px character cells with 6–8 glyph densities selected by average cell luminance. Sweep across columns over about 1.5 seconds without moving the grid.
Review: Check both viewing scales: the silhouette reads from a distance, and the characters resolve up close. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-125"></a>

## 125 Raking Light and Sweeping Highlights

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Focused / Smooth
- **Use cases**　Opening / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/125.mp4) · [HTML](index.en.html#entry-125)

- **In this clip**　Different responses on the brushed face, bevel and knurled rim split the strip light into successive highlights.
- **Source**　[optics.js](studio/optics.js) · `python3 studio/make.py 125 --output out`
- **Reference scene**　A brass level knob on a studio mixing console fills the foreground. A strip light sweeps in turn across the machining rings, bevel, and knurled teeth.
- **Uses or shot design**　A narrow band of light travels across the material, picking out curvature or relief.
- **Visual intent**　Use the stationary edge and slots of the brass knob as reference points. As the strip light's highlight crosses the concentric machining marks, they light up ring by ring and describe the curvature.
- **Implementation**　Move an area light or calculate a highlight band from the surface normal and view direction. Restrict it to the intended material.
- **Timing and parameters**　Sweep the strip light across in about 1.4 seconds. Start with a band 8–12% of the knob diameter, brightest at the center and falling off at both sides. Let the machined grooves modulate brightness only slightly.
- **Troubleshooting**　If the highlight looks like a white stripe laid over the knob, drive it from the surface normals and lower its peak until the dark groove lines are visible again. Across successive frames the grooves should stay fixed while only their brightness changes.
- **Playback check**　The highlight follows the surface, and lettering on flat areas remains legible.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Raking Light and Sweeping Highlights. Reference scene: A brass level knob on a studio mixing console fills the foreground. A strip light sweeps in turn across the machining rings, bevel, and knurled teeth.
Implementation: Move an area light or calculate a highlight band from the surface normal and view direction. Restrict it to the intended material.
Timing: Sweep the strip light across in about 1.4 seconds. Start with a band 8–12% of the knob diameter, brightest at the center and falling off at both sides. Let the machined grooves modulate brightness only slightly.
Review: The highlight follows the surface, and lettering on flat areas remains legible. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-126"></a>

## 126 Moving Cast Shadows and Contact Shadows

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Spatial depth / Lifelike
- **Use cases**　Product showcase / Tutorial / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/126.mp4) · [HTML](index.en.html#entry-126)

- **In this clip**　Light and ball positions determine the long shadow. As the ball rises the penumbra spreads and contact shading fades.
- **Source**　[optics.js](studio/optics.js) · `python3 studio/make.py 126 --output out`
- **Reference scene**　In a pale gallery a warm lamp on a swing arm moves past a terracotta sphere. A long shadow slides in the opposite direction across the tabletop. The contact shadow softens as the sphere rises and tightens as it descends.
- **Uses or shot design**　A cast shadow lies on the receiving surface and moves as the object's height or the light position changes.
- **Visual intent**　As the display lamp swings to one side, the sphere's cast shadow extends across the tabletop in the opposite direction. Raising the sphere softens the shadow edge, allowing viewers to distinguish the two movements.
- **Implementation**　Render a shadow map or project the shadow onto the support plane. Change softness with the object’s distance above the surface.
- **Timing and parameters**　Hold the ball at a fixed height and swing the light for about 0.7 seconds. Raise the ball by half a diameter and lower it again. Widen the penumbra with height and tighten the darkest contact shadow directly beneath the ball when it touches.
- **Troubleshooting**　If the sphere appears to drag a fixed ellipse, find the shadow center by intersecting the lamp-to-sphere ray with the tabletop, then add a narrow contact shadow. Step through the lamp's crossing of the centerline: its cast shadow should change sides too.
- **Playback check**　The contact shadow closes the gap when the object touches down, and the shadow direction stays consistent with the light.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Moving Cast Shadows and Contact Shadows. Reference scene: In a pale gallery a warm lamp on a swing arm moves past a terracotta sphere. A long shadow slides in the opposite direction across the tabletop. The contact shadow softens as the sphere rises and tightens as it descends.
Implementation: Render a shadow map or project the shadow onto the support plane. Change softness with the object’s distance above the surface.
Timing: Hold the ball at a fixed height and swing the light for about 0.7 seconds. Raise the ball by half a diameter and lower it again. Widen the penumbra with height and tighten the darkest contact shadow directly beneath the ball when it touches.
Review: The contact shadow closes the gap when the object touches down, and the shadow direction stays consistent with the light. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-127"></a>

## 127 Glow and Bloom

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Calm
- **Use cases**　Opening / Product showcase / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/127.mp4) · [HTML](index.en.html#entry-127)

- **In this clip**　Separate circuits light the beacon, tower and waves. Brick reflections sit underneath halos and bright tube cores.
- **Source**　[optics.js](studio/optics.js) · `python3 studio/make.py 127 --output out`
- **Reference scene**　A lighthouse-shaped neon sign lights up on a brick wall in a night harbor. The yellow-green lamp, red tower, and cyan waves light in succession. Reflected light spreads across mortar lines and fixed tube mounts.
- **Uses or shot design**　Bright image regions bloom outward, as on illuminated signs and glowing lines.
- **Visual intent**　Show the narrow cores of the lighthouse sign's tubes first. As they brighten, let soft light spread onto the nearby brickwork so viewers can read both the tubes' shape and their distance from the wall.
- **Implementation**　Threshold bright regions, blur them and add the result back. Control the extraction threshold and blur radius independently.
- **Timing and parameters**　Bring the light up over about 0.5 seconds and extract highlights from its bright core. At 640 px wide, try soft layers with radii around 3 and 12 px. Let the outer halo recede first as the light dims.
- **Troubleshooting**　If the whole wall looks fogged over, feed only the tube cores into the glow pass and reduce the outer glow. At peak brightness the core outlines should still be traceable and mortar lines on the distant dark wall should remain visible.
- **Playback check**　Dark subjects retain their contrast, and small lettering remains readable.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Glow and Bloom. Reference scene: A lighthouse-shaped neon sign lights up on a brick wall in a night harbor. The yellow-green lamp, red tower, and cyan waves light in succession. Reflected light spreads across mortar lines and fixed tube mounts.
Implementation: Threshold bright regions, blur them and add the result back. Control the extraction threshold and blur radius independently.
Timing: Bring the light up over about 0.5 seconds and extract highlights from its bright core. At 640 px wide, try soft layers with radii around 3 and 12 px. Let the outer halo recede first as the light dims.
Review: Dark subjects retain their contrast, and small lettering remains readable. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-128"></a>

## 128 Lens Flare and Light Leaks

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Lifelike
- **Use cases**　Transition / Atmospheric background / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/128.mp4) · [HTML](index.en.html#entry-128)

- **In this clip**　The tower blocks the sun. Five groups of flare elements on the optical axis fade and return with the visible solar area.
- **Source**　[optics.js](studio/optics.js) · `python3 studio/make.py 128 --output out`
- **Reference scene**　The camera tracks along a cliffside path as a nearby lookout tower moves in front of the setting sun. Amber and teal hexagonal flare ghosts fade on both sides of the image center, returning once the sun reappears.
- **Uses or shot design**　A light near the lens can produce flare ghosts, a soft wash across the frame, or a burned edge.
- **Visual intent**　Keep the setting sun, image center, and hexagonal flare ghosts on a straight line that moves with the camera. When the tower blocks the sun, the ghosts should lose their light source.
- **Implementation**　Drive the flare elements from the projected light position. Attenuate them under occlusion and control peak brightness.
- **Timing and parameters**　Place ghosts on the line through the light and the frame center, using 2–3 distance multipliers. Drive intensity from the visible fraction of the sun’s disk. Start with 2–4 frames for the occlusion transition.
- **Troubleshooting**　If colored flare spots remain after the tower blocks the sun, attenuate all flare ghosts by the visible fraction of the sun. At full occlusion, only the tower's dark silhouette should remain. Bring the ghosts back when the sun reappears.
- **Playback check**　Flare ghosts respond consistently to the light source, and the subject remains visible for a meaningful part of the shot.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Lens Flare and Light Leaks. Reference scene: The camera tracks along a cliffside path as a nearby lookout tower moves in front of the setting sun. Amber and teal hexagonal flare ghosts fade on both sides of the image center, returning once the sun reappears.
Implementation: Drive the flare elements from the projected light position. Attenuate them under occlusion and control peak brightness.
Timing: Place ghosts on the line through the light and the frame center, using 2–3 distance multipliers. Drive intensity from the visible fraction of the sun’s disk. Start with 2–4 frames for the occlusion transition.
Review: Flare ghosts respond consistently to the light source, and the subject remains visible for a meaningful part of the shot. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-129"></a>

## 129 Motion Blur

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Fast / High contrast
- **Use cases**　Product showcase / Action highlight / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/129.mp4) · [HTML](index.en.html#entry-129)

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
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/130.mp4) · [HTML](index.en.html#entry-130)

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
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/131.mp4) · [HTML](index.en.html#entry-131)

- **In this clip**　Surface curvature bends the inverted village view inside the glass. Window reflections strengthen toward the rim.
- **Source**　[optics.js](studio/optics.js) · `python3 studio/make.py 131 --output out`
- **Reference scene**　A glass sphere moves slowly in front of a mountain village. Cabins and mountains remain sharp outside it. Inside it, roofs appear upside down and bend with the curvature, while a small window reflection lies on the glass surface.
- **Uses or shot design**　Water or glass bends the view of its surroundings, and reflected highlights change with the viewing angle.
- **Visual intent**　Make the inverted village recognizable through the glass sphere. The stationary roofline outside the sphere and the reflection at its rim show that the transparent object is moving.
- **Implementation**　Offset sampling coordinates using surface normals and the refractive index, or trace refracted rays. Include both scene color and depth.
- **Timing and parameters**　Move the sphere horizontally by one diameter in about 2 seconds. Start with a refractive index near 1.5. Increase the environmental reflection at the rim as the angle of incidence grows.
- **Troubleshooting**　If the sphere looks like a circular window pasted onto the photograph, compare one pointed roof outside the sphere, at its center, and near its edge. Inside it should be inverted and displaced by the curvature. Outside, the original image should stay still.
- **Playback check**　Edge sampling leaves no black holes, and the amount of distortion is consistent with the material's thickness.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Reflection and Refraction Distortion. Reference scene: A glass sphere moves slowly in front of a mountain village. Cabins and mountains remain sharp outside it. Inside it, roofs appear upside down and bend with the curvature, while a small window reflection lies on the glass surface.
Implementation: Offset sampling coordinates using surface normals and the refractive index, or trace refracted rays. Include both scene color and depth.
Timing: Move the sphere horizontally by one diameter in about 2 seconds. Start with a refractive index near 1.5. Increase the environmental reflection at the rim as the angle of incidence grows.
Review: Edge sampling leaves no black holes, and the amount of distortion is consistent with the material's thickness. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-132"></a>

## 132 Color Grade Transitions and LUT Blending

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　High contrast / Smooth
- **Use cases**　Tutorial / Atmospheric background / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/132.mp4) · [HTML](index.en.html#entry-132)

- **In this clip**　One source frame blends into a grade with cool shadows and warm highlights. A readout tracks the strength.
- **Source**　[signal.js](studio/signal.js) · `python3 studio/make.py 132 --output out`
- **Reference scene**　At twilight, a rocket and launch tower stand among ground work lights. The original plate shifts smoothly into teal shadows and warm highlights while retaining tonal separation in the sky.
- **Uses or shot design**　A single shot transitions between two color moods.
- **Visual intent**　Shift the dark launchpad structure gradually toward teal and warm the highlights in the sky. Change the mood of dusk while preserving detail in the clouds and the tower.
- **Implementation**　Convert inputs to a common color space, blend the two grades and keep the output transform fixed.
- **Timing and parameters**　Use the same photograph and exposure. Blend from 0% to 100% of the new grade over 1.5 seconds. Pause at 50% to check the highlight roll-off.
- **Troubleshooting**　If the sky turns into a uniform orange-white patch, bring down the highlights or reduce the LUT blend. Compare the first and last frames side by side: the two brightest cloud tones should remain distinct, and crossbeams should still be visible in the tower shadows.
- **Playback check**　Preserve tonal detail in skin and highlights. Apply the display transform only once.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Color Grade Transitions and LUT Blending. Reference scene: At twilight, a rocket and launch tower stand among ground work lights. The original plate shifts smoothly into teal shadows and warm highlights while retaining tonal separation in the sky.
Implementation: Convert inputs to a common color space, blend the two grades and keep the output transform fixed.
Timing: Use the same photograph and exposure. Blend from 0% to 100% of the new grade over 1.5 seconds. Pause at 50% to check the highlight roll-off.
Review: Preserve tonal detail in skin and highlights. Apply the display transform only once. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-133"></a>

## 133 Color Channel Separation

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Showy / Sudden
- **Use cases**　Opening / Transition / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/133.mp4) · [HTML](index.en.html#entry-133)

- **In this clip**　Green stays aligned while red and blue shift and settle around the route sign. The rest of the street stays still.
- **Source**　[signal.js](studio/signal.js) · `python3 studio/make.py 133 --output out`
- **Reference scene**　A last-service sign for the riverside pier hangs over a street at night. A power fluctuation briefly pulls red and cyan edges from the route number and glowing letters, then brings them back into alignment. The streetlights stay steady in the rain.
- **Uses or shot design**　Separated colored edges, often red and cyan, appear along contours to punctuate a brief impact.
- **Visual intent**　Limit the impact to brief red and cyan edges on the bright lettering of the night-service sign. Keep the sign readable and let the channels snap back into alignment for a clear ending.
- **Implementation**　Apply different texture-coordinate offsets to the color channels as a function of radius or speed.
- **Timing and parameters**　At a reference width of 640 px, start with 2–4 px of offset on each side. Anchor the green channel. Hold the peak for 1 frame and return to zero over the next 4–6 frames.
- **Troubleshooting**　If the letters look permanently misregistered, make all three channels sample the same coordinates on the final frame. Compare frames before and after the impact. The edges of the white letters should be equally clean.
- **Playback check**　The channels realign at the end, leaving the body text free of a persistent double image.

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Color Channel Separation. Reference scene: A last-service sign for the riverside pier hangs over a street at night. A power fluctuation briefly pulls red and cyan edges from the route number and glowing letters, then brings them back into alignment. The streetlights stay steady in the rain.
Implementation: Apply different texture-coordinate offsets to the color channels as a function of radius or speed.
Timing: At a reference width of 640 px, start with 2–4 px of offset on each side. Anchor the green channel. Hold the peak for 1 frame and return to zero over the next 4–6 frames.
Review: The channels realign at the end, leaving the body text free of a persistent double image. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-134"></a>

## 134 Scanlines and CRT Displays

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Rhythmic
- **Use cases**　Opening / Narrative shot / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/134.mp4) · [HTML](index.en.html#entry-134)

- **In this clip**　Isobars, scan lines and the moving phosphor band have separate clocks inside the curved television screen.
- **Source**　[signal.js](studio/signal.js) · `python3 studio/make.py 134 --output out`
- **Reference scene**　A curved CRT on a wooden shelf shows a mountain weather forecast. Isobars drift across the image as a bright beam sweeps down its dark green phosphor screen.
- **Uses or shot design**　Horizontal scanning, phosphor persistence, and slight screen curvature recreate an old display.
- **Visual intent**　Treat the weather text, map, and curved glass as one CRT image surface. A passing luminous beam briefly brightens the area underneath it.
- **Implementation**　Generate scan lines in output pixel coordinates. Use a separate exponential decay for phosphor persistence.
- **Timing and parameters**　At a frame height of 360 px, try a scan line every 3 px, reducing brightness by about 12% on the dark lines. Sweep a wider beam over the screen height in roughly 1 second.
- **Troubleshooting**　If the forecast captions look like a broken barcode, reduce contrast in the dark scanlines and widen the beam. Pause at the intended playback size: temperature digits and weather symbols should remain intact.
- **Playback check**　Fine text stays readable and the lines remain stable after encoding.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Scanlines and CRT Displays. Reference scene: A curved CRT on a wooden shelf shows a mountain weather forecast. Isobars drift across the image as a bright beam sweeps down its dark green phosphor screen.
Implementation: Generate scan lines in output pixel coordinates. Use a separate exponential decay for phosphor persistence.
Timing: At a frame height of 360 px, try a scan line every 3 px, reducing brightness by about 12% on the dark lines. Sweep a wider beam over the screen height in roughly 1 second.
Review: Fine text stays readable and the lines remain stable after encoding. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-135"></a>

## 135 Signal Tearing and Block Glitches

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Showy / Sudden / Shaky
- **Use cases**　Transition / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 114 frames · silent · [MP4](media/135.mp4) · [HTML](index.en.html#entry-135)

- **In this clip**　Displaced strips and stored frames disturb a test card twice. Its running hand makes the return to live time visible.
- **Source**　[signal.js](studio/signal.js) · `python3 studio/make.py 135 --output out`
- **Reference scene**　A broadcast test card begins with a steady circular station ID and color wedges. A brief signal dropout misaligns several horizontal bands and freezes them momentarily before the original channel returns.
- **Uses or shot design**　Horizontal bands shift locally, color blocks freeze, or scanlines appear displaced.
- **Visual intent**　Establish the station ID on the test card first. A brief row displacement and frozen color blocks mark a single signal dropout. On recovery, viewers should immediately recognize the original station.
- **Implementation**　Seed the selection of time windows and horizontal bands. Displace selected areas or sample them from earlier frames.
- **Timing and parameters**　Play a clean image for 0.5 seconds. Shift 2–3 narrow bands sideways within 3 frames, then reuse image blocks from 2 frames earlier. Restore the current picture after about 6 frames.
- **Troubleshooting**　If the entire screen flickers randomly, limit the damaged region and keep a stretch of normal timecode visible. Compare the recovery frame against the test card one block at a time. The station ID and color-bar boundaries should return to their original positions.
- **Playback check**　The glitch has a controlled area and duration. The original picture returns when it ends.

**Adaptable production prompt**

~~~text
Create a 114-frame shot at 24 fps (1280 × 720) using Signal Tearing and Block Glitches. Reference scene: A broadcast test card begins with a steady circular station ID and color wedges. A brief signal dropout misaligns several horizontal bands and freezes them momentarily before the original channel returns.
Implementation: Seed the selection of time windows and horizontal bands. Displace selected areas or sample them from earlier frames.
Timing: Play a clean image for 0.5 seconds. Shift 2–3 narrow bands sideways within 3 frames, then reuse image blocks from 2 frames earlier. Restore the current picture after about 6 frames.
Review: The glitch has a controlled area and duration. The original picture returns when it ends. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-136"></a>

## 136 Film Grain and Gate Weave

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Retro / Shaky
- **Use cases**　Narrative shot / Atmospheric background / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/136.mp4) · [HTML](index.en.html#entry-136)

- **In this clip**　The film gate and perforations stay still. The photographic plate moves slightly as fresh silver grain and light leaks pass over it.
- **Source**　[signal.js](studio/signal.js) · `python3 studio/make.py 136 --output out`
- **Reference scene**　A black-and-white photograph of a photographer leaning toward a tripod weaves gently inside a fixed film gate. Silver grain changes from frame to frame in the gray sky, and light occasionally leaks in along the gate edge.
- **Uses or shot design**　Grain and a slight weave within the frame evoke physical film stock.
- **Visual intent**　Let the black-and-white photograph weave slightly within the gate while fine grain changes frame by frame in the silver midtones. The face remains legible, giving the impression of film running through a projector.
- **Implementation**　Index grain by output pixel and frame number. Apply a separate low-frequency displacement to the film image and adjust the strengths independently.
- **Timing and parameters**　At 640 px wide, try about 1 px of slow weave. Resample the grain every frame and start luminance variation at roughly 3%. Lock the film gate to screen coordinates.
- **Troubleshooting**　If it resembles camera shake with a dust sticker on top, separate the photograph's displacement from the grain's random seed. Watch the same gray wall. Its grain should change, while the gate edges stay still as the photograph weaves.
- **Playback check**　Grain preserves shadow detail, and the movement never exposes an unintended frame edge.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Film Grain and Gate Weave. Reference scene: A black-and-white photograph of a photographer leaning toward a tripod weaves gently inside a fixed film gate. Silver grain changes from frame to frame in the gray sky, and light occasionally leaks in along the gate edge.
Implementation: Index grain by output pixel and frame number. Apply a separate low-frequency displacement to the film image and adjust the strengths independently.
Timing: At 640 px wide, try about 1 px of slow weave. Resample the grain every frame and start luminance variation at roughly 3%. Lock the film gate to screen coordinates.
Review: Grain preserves shadow detail, and the movement never exposes an unintended frame edge. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-137"></a>

## 137 Afterimages and Multiple Exposures

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Fast / Showy
- **Use cases**　Action highlight / Music synchronization / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/137.mp4) · [HTML](index.en.html#entry-137)

- **In this clip**　Three earlier poses sampled at offsets of three, six and nine frames trail the sharp leading runner.
- **Source**　[signal.js](studio/signal.js) · `python3 studio/make.py 137 --output out`
- **Reference scene**　A side camera tracks a sprinter on a running track. Several exposures trail diagonally behind, each holding a different stride. The leading figure and toe remain sharp.
- **Uses or shot design**　Show a moving subject at several points in time within the same frame.
- **Visual intent**　Keep the current runner in front, with exposures of different strides trailing along the track. Leave enough space between them to read the leg movements and direction of travel.
- **Implementation**　Sample several earlier frames with diminishing weights. Isolate the subject with a mask when needed.
- **Timing and parameters**　Keep the current pose sharp. Composite subject masks from 3, 6 and 9 frames earlier at roughly 45%, 25% and 12% opacity.
- **Troubleshooting**　If it looks like four runners racing abreast, give the live pose more visual weight and remove the background from the older frames. The leading face and toe should be sharpest, with only one set of track lines.
- **Playback check**　The temporal order is clear, and no afterimage carries over from the preceding shot.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Afterimages and Multiple Exposures. Reference scene: A side camera tracks a sprinter on a running track. Several exposures trail diagonally behind, each holding a different stride. The leading figure and toe remain sharp.
Implementation: Sample several earlier frames with diminishing weights. Isolate the subject with a mask when needed.
Timing: Keep the current pose sharp. Composite subject masks from 3, 6 and 9 frames earlier at roughly 45%, 25% and 12% opacity.
Review: The temporal order is clear, and no afterimage carries over from the preceding shot. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-138"></a>

## 138 Posterization and Contour Lines

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　High contrast / Layered reveal
- **Use cases**　Opening / Ending / Live-action graphics
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/138.mp4) · [HTML](index.en.html#entry-138)

- **In this clip**　An original illustration of a fictional astronaut feeds the main view, two detail crops and the five-color print.
- **Source**　[signal.js](studio/signal.js) · `python3 studio/make.py 138 --output out`
- **Reference scene**　An original illustration of a fictional astronaut turns into a five-color print from left to right. Close-ups show the same changes around the eyes, cheek and helmet.
- **Uses or shot design**　The picture resolves into poster-like color blocks or outlined comic-book forms.
- **Visual intent**　Reduce the light and shadow on the astronaut's helmet and face to five broad color levels. Fine contours around the eyes, collar, and helmet rim preserve recognition.
- **Implementation**　Reduce the number of tonal levels in a defined color space. Recover outlines from gradients or surface normals.
- **Timing and parameters**　Hold the illustration for about half a second. Reveal the mapping over roughly three seconds. Test four cutoffs on the face and start with 1–2 pixel outlines.
- **Troubleshooting**　If the face turns into a mask, move the two middle thresholds to separate the eye sockets from the cheeks, then suppress minor edges in the suit fabric. Both eyes and the helmet rim should remain identifiable at a reduced size.
- **Playback check**　Gentle skin tones stay clean, and the thresholds preserve small subjects.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Posterization and Contour Lines. Reference scene: An original illustration of a fictional astronaut turns into a five-color print from left to right. Close-ups show the same changes around the eyes, cheek and helmet.
Implementation: Reduce the number of tonal levels in a defined color space. Recover outlines from gradients or surface normals.
Timing: Hold the illustration for about half a second. Reveal the mapping over roughly three seconds. Test four cutoffs on the face and start with 1–2 pixel outlines.
Review: Gentle skin tones stay clean, and the thresholds preserve small subjects. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-139"></a>

## 139 Point-Tracked Labels

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Focused / Lifelike
- **Use cases**　Captions / Product showcase / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/139.mp4) · [HTML](index.en.html#entry-139)

- **In this clip**　A color-weighted centroid locates the red light on each frame. Ring, line and label follow that measurement.
- **Source**　[composite.js](studio/composite.js) · `python3 studio/make.py 139 --output out`
- **Reference scene**　The camera moves across an old pump-station control cabinet, passing metal pipes, dial gauges, and warning lights. A callout's leader tip stays on the glowing center of the real red lamp.
- **Uses or shot design**　Attach a sticker, arrow, or effect to a tracked feature in live-action footage.
- **Visual intent**　Keep the leader tip pinned to the red light's center on the control cabinet. Leave a gap between the text and the light, with the connection still obvious as the camera tracks sideways.
- **Implementation**　Track corners and log confidence. Reject outliers and reacquire or manually reinitialize the target after it leaves the frame.
- **Timing and parameters**　Center the search window on the previous lamp position. Start with a window three lamp diameters wide and update the anchor from the centroid of the red pixels. Extrapolate briefly from the last velocity only when confidence drops.
- **Troubleshooting**　If the leader jumps to other red parts, limit the search radius and reject regions whose area changes abruptly. Overlay the first, middle, and last frames. The tip should be less than one quarter of a lamp diameter from the center.
- **Playback check**　The graphic stays registered after fast motion and occlusion. Its size is appropriate to the precision the track can support.

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Point-Tracked Labels. Reference scene: The camera moves across an old pump-station control cabinet, passing metal pipes, dial gauges, and warning lights. A callout's leader tip stays on the glowing center of the real red lamp.
Implementation: Track corners and log confidence. Reject outliers and reacquire or manually reinitialize the target after it leaves the frame.
Timing: Center the search window on the previous lamp position. Start with a window three lamp diameters wide and update the anchor from the centroid of the red pixels. Extrapolate briefly from the last velocity only when confidence drops.
Review: The graphic stays registered after fast motion and occlusion. Its size is appropriate to the precision the track can support. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-140"></a>

## 140 Four-Corner Planar Replacement

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Lifelike / Spatial depth
- **Use cases**　Product showcase / Map tour / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/140.mp4) · [HTML](index.en.html#entry-140)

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
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/141.mp4) · [HTML](index.en.html#entry-141)

- **In this clip**　Both panes use the same moving plaza. The bronze loop and its shadow follow the paving in the right pane.
- **Source**　[composite.js](studio/composite.js) · `python3 studio/make.py 141 --output out`
- **Reference scene**　Two synchronized views move across a stone-paved plaza. A twisted bronze ring appears only at right. Its base stays on the same paving joint as the buildings, sculpture, and near ground move at different speeds.
- **Uses or shot design**　A virtual object appears grounded in the filmed scene, with parallax consistent with the camera move.
- **Visual intent**　Use the unobstructed plaza at left for reference. The base of the bronze sculpture at right must stay on the same paving stone while camera movement naturally changes its alignment with the distant architecture.
- **Implementation**　Solve the camera and scene from static features, then match the focal length, ground plane and physical scale.
- **Timing and parameters**　Define the ground scale, origin and up direction. Render the sculpture through the solved plate camera for each frame. Check contact points and shadow direction at the beginning, middle and end of the shot.
- **Troubleshooting**　If the sculpture seems to slide with the camera, project the four corners of its base back onto ground reference lines. Correct the camera solve or ground plane before adjusting the shadow. On three sampled frames the same paving joint should still meet the base.
- **Playback check**　Near and distant objects show the correct relative parallax, and the inserted object stays anchored.

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using 3D Camera Matchmoving. Reference scene: Two synchronized views move across a stone-paved plaza. A twisted bronze ring appears only at right. Its base stays on the same paving joint as the buildings, sculpture, and near ground move at different speeds.
Implementation: Solve the camera and scene from static features, then match the focal length, ground plane and physical scale.
Timing: Define the ground scale, origin and up direction. Render the sculpture through the solved plate camera for each frame. Check contact points and shadow direction at the beginning, middle and end of the shot.
Review: Near and distant objects show the correct relative parallax, and the inserted object stays anchored. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-142"></a>

## 142 Green-Screen Keying and Despill

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Lifelike / High contrast
- **Use cases**　Talking heads and interviews / Narrative shot / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/142.mp4) · [HTML](index.en.html#entry-142)

- **In this clip**　A green-screen matte and edge spill correction reveal the spaces between the bird’s toes as the boundary passes.
- **Source**　[composite.js](studio/composite.js) · `python3 studio/make.py 142 --output out`
- **Reference scene**　A robin perches on a branch against studio green. The green screen gives way to a misty habitat. Distant mountains show between fine feathers and toes while the orange-red breast retains its original color.
- **Uses or shot design**　Isolate a person against a colored screen and place them over a new background.
- **Visual intent**　The misty habitat should show through narrow gaps between feathers. Keep the feather tips translucent while retaining the original color and solidity of the bird's belly and beak.
- **Implementation**　Estimate alpha in an appropriate color space. Treat spill, hair and semitransparent edges before compositing the foreground.
- **Timing and parameters**　Hold the green-screen view for about 0.5 seconds. Sample the subject, the feather fringe and the background to establish opaque, soft-edge and transparent regions. Despill any residual green locally at the feather edges.
- **Troubleshooting**　If the plumage looks clipped or has a green fringe, inspect the matte over both pure black and pure white. Restore fine feather transparency before despilling. The tips should remain soft on both backgrounds.
- **Playback check**　Hair retains its fine edges. Check both bright and dark backgrounds for residual green fringes.

**Adaptable production prompt**

~~~text
Create a 132-frame shot at 24 fps (1280 × 720) using Green-Screen Keying and Despill. Reference scene: A robin perches on a branch against studio green. The green screen gives way to a misty habitat. Distant mountains show between fine feathers and toes while the orange-red breast retains its original color.
Implementation: Estimate alpha in an appropriate color space. Treat spill, hair and semitransparent edges before compositing the foreground.
Timing: Hold the green-screen view for about 0.5 seconds. Sample the subject, the feather fringe and the background to establish opaque, soft-edge and transparent regions. Despill any residual green locally at the feather edges.
Review: Hair retains its fine edges. Check both bright and dark backgrounds for residual green fringes. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-143"></a>

## 143 Rotoscoping and Holdout Mattes

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Spatial depth / High contrast
- **Use cases**　Captions / Narrative shot / Live-action graphics
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/143.mp4) · [HTML](index.en.html#entry-143)

- **In this clip**　A high-contrast arrow replaces the sign graphics. The left pane shows the hiker’s moving foreground mask.
- **Source**　[composite.js](studio/composite.js) · `python3 studio/make.py 143 --output out`
- **Reference scene**　A hiker in an orange jacket passes a mileage sign on a mountain-lake trail. The shoulder and back obscure the lettering first, then the swinging arm and lower leg. The left view shows the actual foreground silhouette in sync.
- **Uses or shot design**　A moving foreground object correctly hides part of a composited layer as it passes.
- **Visual intent**　Have the hiker's shoulder, arm, and leg obscure the mileage label in sequence. The white outline on the left identifies which body part covers each area of text.
- **Implementation**　Keyframe the silhouette manually and propagate it with tracking. Correct frames with changing topology or fast motion separately.
- **Timing and parameters**　Mark the outline when the subject enters the sign, at maximum overlap and on exit. For fast limbs, add a control position every 2–3 frames. Use wider keyframe spacing for the torso.
- **Troubleshooting**　If letters leak through the hiker's cuff, correct the mask on the frame with the greatest overlap and check a frame on either side. Lettering should show through the gap between the arms and be fully hidden under the sleeve.
- **Playback check**　Check the front-to-back order and match the matte edge to the motion blur in the footage.

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using Rotoscoping and Holdout Mattes. Reference scene: A hiker in an orange jacket passes a mileage sign on a mountain-lake trail. The shoulder and back obscure the lettering first, then the swinging arm and lower leg. The left view shows the actual foreground silhouette in sync.
Implementation: Keyframe the silhouette manually and propagate it with tracking. Correct frames with changing topology or fast motion separately.
Timing: Mark the outline when the subject enters the sign, at maximum overlap and on exit. For fast limbs, add a control position every 2–3 frames. Use wider keyframe spacing for the torso.
Review: Check the front-to-back order and match the matte edge to the motion blur in the footage. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-144"></a>

## 144 Object Removal and Clean Plates

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Lifelike / High contrast
- **Use cases**　Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/144.mp4) · [HTML](index.en.html#entry-144)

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
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/145.mp4) · [HTML](index.en.html#entry-145)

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
- **Media**　1280 × 720 · 24 fps · 132 frames · audio · [MP4](media/146.mp4) · [HTML](index.en.html#entry-146)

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
- **Media**　1280 × 720 · 24 fps · 138 frames · audio · [MP4](media/147.mp4) · [HTML](index.en.html#entry-147)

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
- **Media**　1280 × 720 · 24 fps · 134 frames · audio · [MP4](media/148.mp4) · [HTML](index.en.html#entry-148)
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
- **Media**　1280 × 720 · 24 fps · 132 frames · audio · [MP4](media/149.mp4) · [HTML](index.en.html#entry-149)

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
- **Media**　1280 × 720 · 24 fps · 144 frames · audio · [MP4](media/150.mp4) · [HTML](index.en.html#entry-150)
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
- **Media**　1280 × 720 · 24 fps · 150 frames · audio · [MP4](media/151.mp4) · [HTML](index.en.html#entry-151)

- **In this clip**　Instrument entrances and the energy envelope expand the lighting across the original stage. Drum accents add shorter flashes.
- **Source**　[music.js](studio/music.js) · `python3 studio/make.py 151 --output out`
- **Reference scene**　A soloist begins in a single warm pool of light. The bass entry lights the bassist at center stage. On the drum downbeat, the rig brightens from the center outward and the full bank of lights sweeps across the stage front and the audience.
- **Uses or shot design**　Increase the scale of the space, the number of layers, or the particle display as the verse develops into the chorus.
- **Visual intent**　Give the solo, bass part, and drums a distinct layer of light or motion each. The stage should be fullest in the ensemble passage. Listeners should be able to identify the corresponding changes in the soundtrack alone.
- **Implementation**　Write a cue sheet for section boundaries and fills. Use it to control shot density and the upper limit of effect intensity.
- **Timing and parameters**　Mark two instrumental entrances in a four-second musical phrase. Begin with a single solo spotlight, spread the base lighting over about 0.3 seconds at the bass entrance, and introduce beat-driven movement when the drums arrive.
- **Troubleshooting**　If the stage seems to brighten at a constant rate throughout, align each visual layer's entrance with the actual change in instrumentation and leave some areas dark early on. Rewind to each entry point and identify the new visual layer.
- **Playback check**　At normal speed, the sections should feel distinct in scale or intensity, with room to breathe before the climax.

**Adaptable production prompt**

~~~text
Create a 150-frame shot at 24 fps (1280 × 720) using Musical Section Cues and Energy Buildup. Reference scene: A soloist begins in a single warm pool of light. The bass entry lights the bassist at center stage. On the drum downbeat, the rig brightens from the center outward and the full bank of lights sweeps across the stage front and the audience.
Implementation: Write a cue sheet for section boundaries and fills. Use it to control shot density and the upper limit of effect intensity.
Timing: Mark two instrumental entrances in a four-second musical phrase. Begin with a single solo spotlight, spread the base lighting over about 0.3 seconds at the bass entrance, and introduce beat-driven movement when the drums arrive.
Review: At normal speed, the sections should feel distinct in scale or intensity, with room to breathe before the climax. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-152"></a>

## 152 Multistage Fireworks (Cascading Emitters)

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Showy / Rhythmic / Layered reveal
- **Use cases**　Opening / Ending / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · audio · [MP4](media/152.mp4) · [HTML](index.en.html#entry-152)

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
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/153.mp4) · [HTML](index.en.html#entry-153)

- **In this clip**　Both panes share the same waterfall plate. The right palette advances once every three frames while both color tables stay visible.
- **Source**　[forces.js](studio/forces.js) · `python3 studio/make.py 153 --output out`
- **Reference scene**　Two moonlit canyon views share pixel-identical cliffs and pines. In the right view, the cyan and white palette entries on the waterfall cycle frame by frame, sending water down through a fixed opening in the cliff. The left view retains the original frame.
- **Uses or shot design**　Cycle one indexed image to animate flowing water, a conveyor, or chasing lights in a short pixel-art loop.
- **Visual intent**　Keep the left canyon still as a reference. On the right, only the bright bands in the waterfall should travel downward. Pixel boundaries along the water, cliffs, and moon should all confirm that the composition is fixed.
- **Implementation**　Store a palette index for each pixel. Reserve a contiguous palette range for the moving region. Cycle the lookup offset for that range by frame number and leave the remaining indices unchanged.
- **Timing and parameters**　Start with 4–6 water colors. Arrange bright and dark bands in flow order and rotate the lookup by one slot every 3 frames. A complete cycle must return exactly to the starting colors.
- **Troubleshooting**　If the cliffs flicker or the water rises, assign the waterfall its own group of palette colors and recheck the index order. Overlay the difference between two frames. Changes should stay inside the waterfall, with the bright bands stepping downward.
- **Playback check**　Pause and compare the two images. The edges of the cliffs and water channel should stay aligned. Across a full cycle, the water pattern must flow continuously in one direction while the background colors hold steady.

Research references · [Douyin video · Section 13](https://www.douyin.com/video/7702012321824064881) · [Source and classification review](references/research.en.html#new-153)

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Indexed Palette Cycling. Reference scene: Two moonlit canyon views share pixel-identical cliffs and pines. In the right view, the cyan and white palette entries on the waterfall cycle frame by frame, sending water down through a fixed opening in the cliff. The left view retains the original frame.
Implementation: Store a palette index for each pixel. Reserve a contiguous palette range for the moving region. Cycle the lookup offset for that range by frame number and leave the remaining indices unchanged.
Timing: Start with 4–6 water colors. Arrange bright and dark bands in flow order and rotate the lookup by one slot every 3 frames. A complete cycle must return exactly to the starting colors.
Review: Pause and compare the two images. The edges of the cliffs and water channel should stay aligned. Across a full cycle, the water pattern must flow continuously in one direction while the background colors hold steady. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-154"></a>

## 154 Anamorphic Alignment

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Focused / High contrast
- **Use cases**　Opening / Product showcase / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/154.mp4) · [HTML](index.en.html#entry-154)

- **In this clip**　Dial marks, pointers and rings are projected back to different depths from the alignment view. They separate again as the camera passes.
- **Source**　[forces.js](studio/forces.js) · `python3 studio/make.py 154 --output out`
- **Reference scene**　Suspended brass fragments appear scattered in depth from the side. As the camera reaches the center of the gallery, metal arcs and an eight-point needle align into a complete compass, then separate again beyond that viewpoint.
- **Uses or shot design**　The figure resolves only from a chosen viewpoint. Use it to reveal a title, present a spatial installation, or explain perspective projection.
- **Visual intent**　From the side, the compass fragments should occupy visibly different depths. At the alignment viewpoint, the outer ring and eight-point needle should close into one figure together, then separate again as the camera moves on.
- **Implementation**　Draw the complete outline from a chosen camera position. Place its vertices at different depths along the camera rays. Lock the fragments in world space and move the camera laterally through the alignment view.
- **Timing and parameters**　Start with near, middle and far layers. Move the camera from about −18° to +18°, holding the aligned 0° view for 4–6 frames. Use that view to back-project each fragment.
- **Troubleshooting**　If the aligned ring still has gaps, lock the camera at the alignment viewpoint, correct both ends of each segment, and only then adjust the lateral move. The ring should be closed on the alignment frame. A shift of a few degrees should reveal the gaps between layers.
- **Playback check**　On the alignment frame, check that the ring closes and the needle segments meet. Scrub to either side along the camera path: the segments should drift apart in opposite directions.

Research references · [Douyin video · Section 11](https://www.douyin.com/video/7702012321824064881) · [Source and classification review](references/research.en.html#new-154)

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using Anamorphic Alignment. Reference scene: Suspended brass fragments appear scattered in depth from the side. As the camera reaches the center of the gallery, metal arcs and an eight-point needle align into a complete compass, then separate again beyond that viewpoint.
Implementation: Draw the complete outline from a chosen camera position. Place its vertices at different depths along the camera rays. Lock the fragments in world space and move the camera laterally through the alignment view.
Timing: Start with near, middle and far layers. Move the camera from about −18° to +18°, holding the aligned 0° view for 4–6 frames. Use that view to back-project each fragment.
Review: On the alignment frame, check that the ring closes and the needle segments meet. Scrub to either side along the camera path: the segments should drift apart in opposite directions. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-155"></a>

## 155 Gesture-Controlled Particle States

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Showy / Layered reveal
- **Use cases**　Product showcase / Tutorial / Opening
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/155.mp4) · [HTML](index.en.html#entry-155)

- **In this clip**　The original hand motion cues three particle configurations and the forward movement of a lake photograph.
- **Source**　[forces.js](studio/forces.js) · `python3 studio/make.py 155 --output out`
- **Reference scene**　A pine tree made of light particles hangs over a dark workbench. An open palm spreads its needles into a spherical shell, a pinch brings forward a mountain-lake photograph, and releasing the hand draws the same particles back into a tree.
- **Uses or shot design**　Hand gestures control the particle formation and photo selection in an interactive exhibit or album. This clip composites a hand in the foreground and uses predetermined open-palm, pinch, and release cues to change states.
- **Visual intent**　An open palm produces a spherical shell, a pinch brings a photograph forward, and releasing the hand draws the particles back into a tree. Keep the gesture in the same frame so viewers can connect cause and effect.
- **Implementation**　Save a gesture for each frame or use a prerecorded trajectory. Give open-hand and pinch states separate entry and exit thresholds. Switch only after several stable frames, then interpolate each particle from its current position.
- **Timing and parameters**　Try 3 stable frames before changing state. Interpolate from tree to spherical shell in about 0.45 seconds. Push the photo forward for about 0.35 seconds after the pinch, then gather the particles again on release.
- **Troubleshooting**　If a single pinch makes the picture switch repeatedly, set different thresholds for entering and leaving the pinched state and hold through brief detection errors. A held gesture should trigger only once, and the treetop should still be recognizable after the return.
- **Playback check**　Slowly replay the input near the threshold. A single gesture should produce only one switch. Replaying the same trajectories should select the same photo at the same time.

Research references · [Douyin video · Gesture-controlled particle tree](https://www.douyin.com/video/7710044873190180777) · [Source and classification review](references/research.en.html#new-155)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Gesture-Controlled Particle States. Reference scene: A pine tree made of light particles hangs over a dark workbench. An open palm spreads its needles into a spherical shell, a pinch brings forward a mountain-lake photograph, and releasing the hand draws the same particles back into a tree.
Implementation: Save a gesture for each frame or use a prerecorded trajectory. Give open-hand and pinch states separate entry and exit thresholds. Switch only after several stable frames, then interpolate each particle from its current position.
Timing: Try 3 stable frames before changing state. Interpolate from tree to spherical shell in about 0.45 seconds. Push the photo forward for about 0.35 seconds after the pinch, then gather the particles again on release.
Review: Slowly replay the input near the threshold. A single gesture should produce only one switch. Replaying the same trajectories should select the same photo at the same time. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-156"></a>

## 156 Surface Snow Accumulation and Shedding

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Lifelike / Layered reveal
- **Use cases**　Tutorial / Narrative shot / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 138 frames · silent · [MP4](media/156.mp4) · [HTML](index.en.html#entry-156)

- **In this clip**　A moving snow layer follows the carriage roof. Clumps break from the rear edge as the vehicle pulls away.
- **Source**　[forces.js](studio/forces.js) · `python3 studio/make.py 156 --output out`
- **Reference scene**　A thin edge of snow gradually thickens on the roof of a dark green narrow-gauge cart. When the cart pulls sharply away from the platform, the snow slides backward, breaks into clumps, and falls beside the track.
- **Uses or shot design**　Store snow depth in the receiving surface's local coordinates. Snow builds up on a stationary object and sheds when the object moves.
- **Visual intent**　Build a visibly thick white edge of snow on the cart roof. Let the edge clumps slide off only when the cart accelerates. Keep snow falling in the air to give a continuous reference.
- **Implementation**　Cache snow depth in surface-local coordinates. Use surface normals and occlusion to determine where snow can collect. Subtract local snow according to motion intensity and draw the remaining thickness.
- **Timing and parameters**　Allow about 1.2 seconds for accumulation. When the change in vehicle speed crosses the trigger, let 2–3 edge clumps slide first. Subtract each departing clump’s snow from its original location before accumulating fresh snow.
- **Troubleshooting**　If snow clumps seem to duplicate on the car roof, inspect the roof's coverage mask at the release frame. Each departing clump should leave a corresponding dark gap while the remaining snow stays attached to the moving roof.
- **Playback check**　Snow continues accumulating while the object is stationary. During acceleration or shaking, shedding must correspond to the moving surface. If only the camera moves, the snow remains attached to the same location.

Research references · [Douyin video · Snow accumulating on a surface](https://www.douyin.com/video/7147262147267956008) · [Source and classification review](references/research.en.html#new-156)

**Adaptable production prompt**

~~~text
Create a 138-frame shot at 24 fps (1280 × 720) using Surface Snow Accumulation and Shedding. Reference scene: A thin edge of snow gradually thickens on the roof of a dark green narrow-gauge cart. When the cart pulls sharply away from the platform, the snow slides backward, breaks into clumps, and falls beside the track.
Implementation: Cache snow depth in surface-local coordinates. Use surface normals and occlusion to determine where snow can collect. Subtract local snow according to motion intensity and draw the remaining thickness.
Timing: Allow about 1.2 seconds for accumulation. When the change in vehicle speed crosses the trigger, let 2–3 edge clumps slide first. Subtract each departing clump’s snow from its original location before accumulating fresh snow.
Review: Snow continues accumulating while the object is stationary. During acceleration or shaking, shedding must correspond to the moving surface. If only the camera moves, the snow remains attached to the same location. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-157"></a>

## 157 Ground-Slam Shockwave and Hit Feedback

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　High impact / Sudden / Rhythmic
- **Use cases**　Character performance / Action highlight / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 134 frames · audio · [MP4](media/157.mp4) · [HTML](index.en.html#entry-157)

- **In this clip**　The ring starts at contact. Foreground stones rotate and the two targets react in sequence as the dust wall reaches them.
- **Source**　[forces.js](studio/forces.js) · `python3 studio/make.py 157 --output out`
- **Reference scene**　From a low camera at a steelworks test yard, a suspended cast-iron weight slams into concrete. A wall of dust rises at contact, stones cross the foreground, and two target boards at different distances tip and rebound as the wavefront reaches each one.
- **Uses or shot design**　Link ground contact, shock propagation, and the hit reaction into a readable chain of cause and effect for action shots and ability demonstrations.
- **Visual intent**　Show a visible chain of events: the weight hits the ground, the dust ring travels outward, and each target falls. Two targets at different distances make the shock's travel time readable.
- **Implementation**　Save the impact origin on the contact frame. Compute the wave radius from elapsed time. Trigger a target’s recoil and recovery the first time the wavefront reaches its distance from the origin.
- **Timing and parameters**　Emit the ring at the contact point on the impact frame. For targets at 60 and 120 px, try 240 px/s propagation so they react after about 0.25 and 0.5 seconds, respectively.
- **Troubleshooting**　If both targets seem to fall together by remote control, trigger each one when the expanding ring's radius reaches the base of that target. Tip it away from the impact center. Pause between the two arrivals: the farther target should still be upright.
- **Playback check**　On the frame before contact, no dust ring should be visible. Step through the sequence and verify that each target tips backward only when the ring reaches it and reacts only once.

Research references · [Douyin video · “Ground pound,” around 10–20 s](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-157)

**Adaptable production prompt**

~~~text
Create a 134-frame shot at 24 fps (1280 × 720) using Ground-Slam Shockwave and Hit Feedback. Reference scene: From a low camera at a steelworks test yard, a suspended cast-iron weight slams into concrete. A wall of dust rises at contact, stones cross the foreground, and two target boards at different distances tip and rebound as the wavefront reaches each one.
Implementation: Save the impact origin on the contact frame. Compute the wave radius from elapsed time. Trigger a target’s recoil and recovery the first time the wavefront reaches its distance from the origin.
Timing: Emit the ring at the contact point on the impact frame. For targets at 60 and 120 px, try 240 px/s propagation so they react after about 0.25 and 0.5 seconds, respectively.
Review: On the frame before contact, no dust ring should be visible. Step through the sequence and verify that each target tips backward only when the ring reaches it and reacts only once. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-158"></a>

## 158 Branching Lightning and Electric Arcs

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Showy / Sudden / High contrast
- **Use cases**　Opening / Action highlight / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 130 frames · audio · [MP4](media/158.mp4) · [HTML](index.en.html#entry-158)

- **In this clip**　The leader, main strike and return flash reuse a branching path. Clouds and water briefly catch the light.
- **Source**　[forces.js](studio/forces.js) · `python3 studio/make.py 158 --output out`
- **Reference scene**　In front of a dark mountain ridge, a thin electrical leader crosses the cloud base. The main flash connects and branches spread from the channel. A return flash follows the same jagged path, lighting the rock face before the valley goes dark again.
- **Uses or shot design**　The branching silhouette is derived from a physical model. A rapid breakdown, decay, and return flash adapt the connected shape to a thunderstorm above snowy peaks.
- **Visual intent**　Let the main flash connect the cloud to the ridge first. Thinner branches split away from it, and the next flash retraces the same jagged channel so viewers recognize the earlier arc.
- **Implementation**　Fix the main bolt’s endpoints, subdivide the path and perturb its interior vertices. Grow successively thinner branches from parent vertices. Reuse the path within a flash, and use short intensity curves for the initial stroke, afterglow and restrike.
- **Timing and parameters**　Light the trunk for 2 frames. Start branch width at one third of the trunk and decay over 3–5 frames. For the restrike, brighten the stored polyline for about 1 frame, keeping branches dimmer.
- **Troubleshooting**　If the result looks like several white trees flashing at random, anchor each branch to a node on the main channel and reuse the random seed for the return flash. Overlay two bright frames: the strike point and the major bends should coincide.
- **Playback check**　Step through the frames and verify that each side branch connects to the main channel and that the terminal contact point stays stable. In slow motion, the primary flash, decay, and return flash should read in that order.

Research references · [Douyin video · Physical model construction from about 48 s](https://www.douyin.com/video/7671677054781295899) · [Douyin video · Ball and chain lightning in a digital effects list](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-158)

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Branching Lightning and Electric Arcs. Reference scene: In front of a dark mountain ridge, a thin electrical leader crosses the cloud base. The main flash connects and branches spread from the channel. A return flash follows the same jagged path, lighting the rock face before the valley goes dark again.
Implementation: Fix the main bolt’s endpoints, subdivide the path and perturb its interior vertices. Grow successively thinner branches from parent vertices. Reuse the path within a flash, and use short intensity curves for the initial stroke, afterglow and restrike.
Timing: Light the trunk for 2 frames. Start branch width at one third of the trunk and decay over 3–5 frames. For the restrike, brighten the stored polyline for about 1 frame, keeping branches dimmer.
Review: Step through the frames and verify that each side branch connects to the main channel and that the terminal contact point stays stable. In slow motion, the primary flash, decay, and return flash should read in that order. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-159"></a>

## 159 Undulating Particle Surface

- **Family**　Particles, Flocks, and Environmental Emitters
- **Effect type**　Particles
- **Perceptual effect**　Spatial depth / Smooth / Calm
- **Use cases**　Opening / Atmospheric background / Tutorial
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/159.mp4) · [HTML](index.en.html#entry-159)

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
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/160.mp4) · [HTML](index.en.html#entry-160)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/161.mp4) · [HTML](index.en.html#entry-161)

- **In this clip**　Each nested window repeats at one third the scale. Exponential travel omits the repeated end frame.
- **Source**　[waveforms.js](studio/waveforms.js) · `python3 studio/make.py 161 --output out`
- **Reference scene**　The camera pushes through a vermilion geometric window lattice. Beyond each layer of diamonds and angular wooden bars, the small central opening becomes the entire outer window of the next layer.
- **Uses or shot design**　Let motifs at neighboring scales take over from one another for a continuous inward push. This works for looping backgrounds and for moving from an overview into a detail.
- **Visual intent**　Hold attention on the central lattice. As the inset pattern grows, it should coincide with the initial outer layer so the viewer perceives continuous forward movement through the loop.
- **Implementation**　Make a unit with a self-similar image inside it. Set a constant scale ratio between adjacent levels. Zoom exponentially so the inner level replaces its parent when their sizes coincide.
- **Timing and parameters**　For an inner window one third of the outer width, zoom exponentially from 1× to 3× over a four-second cycle. Omit the repeated end frame that matches the first frame of the next loop.
- **Troubleshooting**　If the loop seems to blink at the join, check that the inner and outer patterns align at the same relative scale in center, orientation, stroke weight, and color. Play two cycles and watch the star points. Their forward speed should stay consistent at the join.
- **Playback check**　Play two cycles continuously. The center should keep advancing through the loop point. Compare displacement and scale changes in neighboring frames and check that edges and textures join.

Research references · [Douyin video · Section 3, infinite zoom and seamless looping](https://www.douyin.com/video/7702012321824064881) · [Source and classification review](references/research.en.html#new-161)

**Adaptable production prompt**

~~~text
Create a 120-frame shot at 24 fps (1280 × 720) using Infinite Zoom Loop. Reference scene: The camera pushes through a vermilion geometric window lattice. Beyond each layer of diamonds and angular wooden bars, the small central opening becomes the entire outer window of the next layer.
Implementation: Make a unit with a self-similar image inside it. Set a constant scale ratio between adjacent levels. Zoom exponentially so the inner level replaces its parent when their sizes coincide.
Timing: For an inner window one third of the outer width, zoom exponentially from 1× to 3× over a four-second cycle. Omit the repeated end frame that matches the first frame of the next loop.
Review: Play two cycles continuously. The center should keep advancing through the loop point. Compare displacement and scale changes in neighboring frames and check that edges and textures join. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-162"></a>

## 162 Funnel Vortex

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　High impact / Spatial depth
- **Use cases**　Narrative shot / Action highlight / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/162.mp4) · [HTML](index.en.html#entry-162)

- **In this clip**　The original funnel gains a denser inner spiral, dust at ground level and debris rising in successive layers.
- **Source**　[waveforms.js](studio/waveforms.js) · `python3 studio/make.py 162 --output out`
- **Reference scene**　A storm bears down on an abandoned field. The broad top of a funnel meets the low cloud, while its narrow tail sweeps up dust. Debris climbs around the vortex core along widening orbits before reaching the cloud base.
- **Uses or shot design**　Send dust, mist, or burning particles up and around a vertical axis. The wide top and narrow base can suggest a tornado or a fire whirl.
- **Visual intent**　Make particles near the ground circle a narrow core and rise along progressively wider orbits. These paths at different heights describe the funnel below the storm cloud.
- **Implementation**　Vary the vortex radius with height along the central axis. Combine tangential and upward velocity, integrate the tracer particles at a fixed step and tighten their orbits near the ground.
- **Timing and parameters**　Start the upper radius at 3–4 times the ground radius. Let a particle complete a turn in about 0.8 seconds while rising roughly one quarter of the funnel height. Vary birth times and initial angular phase.
- **Troubleshooting**　If the entire funnel spins like a drill bit, give different radii slightly different angular speeds and narrow the particle birth zone on the ground. Follow one particle: it should turn, rise, and move farther from the axis at the same time.
- **Playback check**　Follow one cluster to see it turn as it rises. The lower tip should keep its position while the height at which the upper rim spreads changes continuously.

Research references · [Douyin video · The opening montage lists “fire tornado” around 5–9 s](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-162)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Funnel Vortex. Reference scene: A storm bears down on an abandoned field. The broad top of a funnel meets the low cloud, while its narrow tail sweeps up dust. Debris climbs around the vortex core along widening orbits before reaching the cloud base.
Implementation: Vary the vortex radius with height along the central axis. Combine tangential and upward velocity, integrate the tracer particles at a fixed step and tighten their orbits near the ground.
Timing: Start the upper radius at 3–4 times the ground radius. Let a particle complete a turn in about 0.8 seconds while rising roughly one quarter of the funnel height. Vary birth times and initial angular phase.
Review: Follow one cluster to see it turn as it rises. The lower tip should keep its position while the height at which the upper rim spreads changes continuously. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-163"></a>

## 163 Surface Ripples and Wave Superposition

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Calm / Lifelike
- **Use cases**　Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/163.mp4) · [HTML](index.en.html#entry-163)

- **In this clip**　Two signed wave slopes combine to displace pebbles and vary the brightness of overlapping ripples.
- **Source**　[waveforms.js](studio/waveforms.js) · `python3 studio/make.py 163 --output out`
- **Reference scene**　Two drops strike a shallow pool in succession. Their rings travel outward and form alternating bright and dark interference bands between the sources. The stone bed and leaves resting on the water remain visible.
- **Uses or shot design**　The source contents list ripples. This clip starts two wave sources at different times and lets them act together to show how waves superimpose when they meet.
- **Visual intent**　Show clear rings around each source before the two wave trains meet. In the middle, alternate regions of reinforcement and cancellation while keeping both source centers identifiable.
- **Implementation**　Record each impact position and time. Calculate wave arrival from distance to the impact and attenuate the amplitude after propagation. Sum signed wave heights first, then shade from the combined surface slope.
- **Timing and parameters**　Add positive and negative wave heights before shading. Start with equal wavelengths and frequencies and source spacing of about 2.5 wavelengths. Leave enough of the area between the sources visible to observe interference.
- **Troubleshooting**　If every crossing is brighter, check for an absolute-value operation on each wave before summing. Inspect a section through the centers: a crest meeting a trough should flatten, while two crests together should rise higher than a single-source crest.
- **Playback check**　The first ripple should arrive later with increasing distance from the impact. Overlap should show reinforcement in phase and cancellation out of phase, with both waves continuing after they pass through one another.

Research references · [Douyin video · The contents list “ripples” around 5–9 s](https://www.douyin.com/video/7704507716705832242) · [Source and classification review](references/research.en.html#new-163)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Surface Ripples and Wave Superposition. Reference scene: Two drops strike a shallow pool in succession. Their rings travel outward and form alternating bright and dark interference bands between the sources. The stone bed and leaves resting on the water remain visible.
Implementation: Record each impact position and time. Calculate wave arrival from distance to the impact and attenuate the amplitude after propagation. Sum signed wave heights first, then shade from the combined surface slope.
Timing: Add positive and negative wave heights before shading. Start with equal wavelengths and frequencies and source spacing of about 2.5 wavelengths. Leave enough of the area between the sources visible to observe interference.
Review: The first ripple should arrive later with increasing distance from the impact. Overlap should show reinforcement in phase and cancellation out of phase, with both waves continuing after they pass through one another. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-164"></a>

## 164 Fourier Epicycle Drawing

- **Family**　Paths, Vectors, and Contour Morphing
- **Effect type**　Text and graphics
- **Perceptual effect**　Layered reveal / Rhythmic
- **Use cases**　Tutorial / Data explanation
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/164.mp4) · [HTML](index.en.html#entry-164)

- **In this clip**　The 38 strongest Fourier terms of a resampled swallow outline move the red pen along a closed path.
- **Source**　[waveforms.js](studio/waveforms.js) · `python3 studio/make.py 164 --output out`
- **Reference scene**　On a drafting table, a chain of rotating vectors of different lengths drives a vermilion pen tip. Large circles trace a swallow’s wings, shorter vectors shape its tail feathers and beak, and the final stroke returns to the starting point.
- **Uses or shot design**　The source contents include Fourier mathematics. This example uses rotating vectors to explain how circular motions can combine to trace a periodic contour.
- **Visual intent**　Use long vectors to establish the overall contour and shorter ones to trace fine reversals. Viewers should be able to follow the final endpoint directly onto the newly drawn line.
- **Implementation**　Sample the closed contour by arc length and compute its complex Fourier coefficients. Store amplitude, phase and signed frequency for each rotating vector. Sum the vectors tip to tail and record the final endpoint.
- **Timing and parameters**　Start with 5–9 rotating components at integer multiples of the fundamental. Complete one cycle in 4 seconds. Trace the endpoint every frame, adding 3 intermediate samples per frame at sharp corners if needed.
- **Troubleshooting**　If arrows obscure the drawing, dim the vector lines and emphasize the pen point at the end. Play one cycle: the trace should return to its starting point without an extra straight segment at the seam.
- **Playback check**　Verify frame by frame that adjacent vectors remain connected head to tail and that the endpoint follows the newest ink. After one full period it should return to the drawing's starting point.

Research references · [Douyin video · The contents list “Fourier math” around 9 s](https://www.douyin.com/video/7704147125357055272) · [Source and classification review](references/research.en.html#new-164)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Fourier Epicycle Drawing. Reference scene: On a drafting table, a chain of rotating vectors of different lengths drives a vermilion pen tip. Large circles trace a swallow’s wings, shorter vectors shape its tail feathers and beak, and the final stroke returns to the starting point.
Implementation: Sample the closed contour by arc length and compute its complex Fourier coefficients. Store amplitude, phase and signed frequency for each rotating vector. Sum the vectors tip to tail and record the final endpoint.
Timing: Start with 5–9 rotating components at integer multiples of the fundamental. Complete one cycle in 4 seconds. Trace the endpoint every frame, adding 3 intermediate samples per frame at sharp corners if needed.
Review: Verify frame by frame that adjacent vectors remain connected head to tail and that the endpoint follows the newest ink. After one full period it should return to the drawing's starting point. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-165"></a>

## 165 Glitter and Microflake Highlights

- **Family**　Lighting, Shadows, and Lens Effects
- **Effect type**　Lighting and optics
- **Perceptual effect**　Showy / Dreamlike / High contrast
- **Use cases**　Product showcase / Atmospheric background / Opening
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/165.mp4) · [HTML](index.en.html#entry-165)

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
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/166.mp4) · [HTML](index.en.html#entry-166)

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
- **Media**　1280 × 720 · 24 fps · 120 frames · silent · [MP4](media/167.mp4) · [HTML](index.en.html#entry-167)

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
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/168.mp4) · [HTML](index.en.html#entry-168)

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
- **Media**　1280 × 720 · 24 fps · 115 frames · silent · [MP4](media/169.mp4) · [HTML](index.en.html#entry-169)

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
- **Media**　1280 × 720 · 24 fps · 146 frames · silent · [MP4](media/170.mp4) · [HTML](index.en.html#entry-170)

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
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/171.mp4) · [HTML](index.en.html#entry-171)

- **In this clip**　Each row samples the articulated hand at its own trigger time. Above the line the hand holds still while the lower part keeps moving.
- **Source**　[reveals.js](studio/reveals.js) · `python3 studio/make.py 171 --output out`
- **Reference scene**　In front of a tiled wall, a hand sweeps down and to the right along a scan line. Each scanned row holds the fingers at that instant, stretching the fingertips into ribbons while the wall grid stays straight.
- **Uses or shot design**　A horizontal line scans across a portrait. The recorded area behind it freezes while the person can still move ahead of the line to stretch the brim of a hat.
- **Visual intent**　Choose a gesture in front of the scan line that explains the result on its own. Use the wall's stationary vertical lines as a reference. The fingers should leave a clear, continuous contour as successive rows stretch them out.
- **Implementation**　Record the input frames in advance. Sample each row at the time the scan reaches it and retain that row. Keep the unswept region live and drive the visible scan line from the same timetable.
- **Timing and parameters**　Start with a 1.2–2 second full-height scan. Move the hand slowly about one palm width in the scan direction as the line reaches it. Hold the complete frozen image for 0.5 seconds.
- **Troubleshooting**　If the horizontal line seems only to brighten the whole image, compare a moving hand with a stationary one. The scanned part should retain its earlier position while the unscanned part continues moving. A seam in the background should be imperceptible.

How related techniques differ 031 reveals the image by angular sector.077 freezes the entire frame. A slit scan records a different instant on each line.

Source evidence The blue scan line and the performer's movement are visible on the phone in the source. Sampling successive lines is the code-based explanation.

Research references · [ZHANGGUOWEI🐟 · Creative freeze-frame photos and the blue-line challenge](https://www.douyin.com/video/7020668144930868516) · [Research and clip evaluation criteria](references/expansion.en.html#new-171)

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Slit-Scan Time Freeze. Reference scene: In front of a tiled wall, a hand sweeps down and to the right along a scan line. Each scanned row holds the fingers at that instant, stretching the fingertips into ribbons while the wall grid stays straight.
Implementation: Record the input frames in advance. Sample each row at the time the scan reaches it and retain that row. Keep the unswept region live and drive the visible scan line from the same timetable.
Timing: Start with a 1.2–2 second full-height scan. Move the hand slowly about one palm width in the scan direction as the line reaches it. Hold the complete frozen image for 0.5 seconds.
Review: If the horizontal line seems only to brighten the whole image, compare a moving hand with a stationary one. The scanned part should retain its earlier position while the unscanned part continues moving. A seam in the background should be imperceptible. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-172"></a>

## 172 Traveling Time-Lapse (Hyperlapse)

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Motion
- **Perceptual effect**　Fast / Smooth
- **Use cases**　Opening / Map tour / Narrative shot
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/172.mp4) · [HTML](index.en.html#entry-172)

- **In this clip**　The clock tower stays on one axis. Arches, railings and pedestrians pass at different rates as sunlight changes.
- **Source**　[reveals.js](studio/reveals.js) · `python3 studio/make.py 172 --output out`
- **Reference scene**　A clock tower on the square stays on the same sightline. Stone arches, railings, and people hurrying to catch their rides cross the foreground, middle distance, and background at different speeds.
- **Uses or shot design**　Take large steps across a square while keeping the clock-tower face in the same part of the frame. Pedestrians and clouds cross in compressed time.
- **Visual intent**　Use the same clock face as a visual anchor. Nearby railings should pass continuously while distant buildings shift slowly. Preserve both the speed of pedestrian traffic and the stability of the landmark.
- **Implementation**　Track a fixed world anchor across sampled frames. Resample the route by distance traveled, stabilize rotation and translation, then calculate the usable crop bounds.
- **Timing and parameters**　Capture or simulate 24–48 equally spaced positions for a 1–2 second test at 24 fps. Use a smaller step on bends and leave about 10–20% crop margin for stabilization.
- **Troubleshooting**　If the view nods with every step, inspect the anchor trajectory and horizon before changing smoothing strength. If building edges warp, use rigid transformations over shorter segments to preserve their shape.

How related techniques differ 084 uses a continuous dolly move.145 stabilizes footage. A hyperlapse also compresses discrete positions recorded over an extended period into a continuous journey through space.

Source evidence The tutorial specifically addresses stabilizing a handheld moving time-lapse in post. Step length and crop amount are suggested starting points.

Research references · [ZE · Stabilizing a moving time-lapse in post](https://www.douyin.com/video/6860031300443737357) · [Research and clip evaluation criteria](references/expansion.en.html#new-172)

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Traveling Time-Lapse (Hyperlapse). Reference scene: A clock tower on the square stays on the same sightline. Stone arches, railings, and people hurrying to catch their rides cross the foreground, middle distance, and background at different speeds.
Implementation: Track a fixed world anchor across sampled frames. Resample the route by distance traveled, stabilize rotation and translation, then calculate the usable crop bounds.
Timing: Capture or simulate 24–48 equally spaced positions for a 1–2 second test at 24 fps. Use a smaller step on bends and leave about 10–20% crop margin for stabilization.
Review: If the view nods with every step, inspect the anchor trajectory and horizon before changing smoothing strength. If building edges warp, use rigid transformations over shorter segments to preserve their shape. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-173"></a>

## 173 Tiny-Planet Panorama Unfold

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Space and structure
- **Perceptual effect**　Spatial depth / Showy
- **Use cases**　Opening / Map tour / Transition
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/173.mp4) · [HTML](index.en.html#entry-173)

- **In this clip**　A spherical projection unfolds a continuous campus panorama. The clock tower returns to the center as the horizon levels.
- **Source**　[reveals.js](studio/reveals.js) · `python3 studio/make.py 173 --output out`
- **Reference scene**　A ring-shaped campus hangs in a cloudy sky with buildings standing along the tiny planet's rim. The camera turns into a conventional view with a level horizon.
- **Uses or shot design**　A campus plaza first appears as a little planet rimmed by buildings. As the camera descends, it returns gradually to a recognizable street view.
- **Visual intent**　Place a recognizable, clearly oriented building at the planet's rim. Viewers should still be able to locate it after the panorama unfolds. The sky should join into a continuous ring around the outside.
- **Implementation**　Sample an equirectangular panorama or procedural spherical environment and project it onto the image plane. Animate pitch and field of view about a shared center and handle the longitude seam.
- **Timing and parameters**　Hold the planet for about 0.6 seconds so it reads, then unfold it over 1–1.6 seconds. Put the strongest distortion in open sky away from faces and ease the change in field of view before leveling out.
- **Troubleshooting**　If the skyline has a seam, first check the longitude wrap and exposure match. If buildings at the rim stretch into spikes, narrow the field of view or move the projection center. Blurring the spikes would conceal the projection error.

How related techniques differ 121 repeats a polar pattern.059 flies over a map. This effect reprojects the entire spherical field of view.

Source evidence The campus video uses panoramic footage for the tiny-planet view. Unfolding it into a conventional field of view is an optional shot design.

Research references · [Shanghai University of Sport · A tiny-planet view of campus](https://www.douyin.com/video/7675222922646102771) · [Research and clip evaluation criteria](references/expansion.en.html#new-173)

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Tiny-Planet Panorama Unfold. Reference scene: A ring-shaped campus hangs in a cloudy sky with buildings standing along the tiny planet's rim. The camera turns into a conventional view with a level horizon.
Implementation: Sample an equirectangular panorama or procedural spherical environment and project it onto the image plane. Animate pitch and field of view about a shared center and handle the longitude seam.
Timing: Hold the planet for about 0.6 seconds so it reads, then unfold it over 1–1.6 seconds. Put the strongest distortion in open sky away from faces and ease the change in field of view before leveling out.
Review: If the skyline has a seam, first check the longitude wrap and exposure match. If buildings at the rim stretch into spikes, narrow the field of view or move the projection center. Blurring the spikes would conceal the projection error. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-174"></a>

## 174 Tilt-Shift Miniature Effect

- **Family**　Camera Movement, Parallax, and Focus
- **Effect type**　Lighting and optics
- **Perceptual effect**　Dreamlike / Focused
- **Use cases**　Product showcase / Map tour / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 132 frames · silent · [MP4](media/174.mp4) · [HTML](index.en.html#entry-174)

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
- **Media**　1280 × 720 · 24 fps · 127 frames · silent · [MP4](media/175.mp4) · [HTML](index.en.html#entry-175)

- **In this clip**　A moving light follows the shoe outline by distance. Only after closure do the mesh, laces and reflection appear.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 175 --output out`
- **Reference scene**　A warm light traces the outline of a running shoe section by section. Only after the outline closes do the tabletop and shoe upper emerge from the dark.
- **Uses or shot design**　In a dark studio, a moving light traces a running shoe's outline. Soft light reveals the shoe upper only after the path is complete.
- **Visual intent**　Give the moving light tip, the thin line it has already drawn, and the physical object revealed at the end distinct brightness levels so viewers can distinguish all three.
- **Implementation**　Add the moving light source’s energy over the exposure interval. Sample by path arc length and normalize the accumulation. Expose the subject and environment separately.
- **Timing and parameters**　Try a 1–1.5 second trace. Begin slightly dimmer and reduce emission where the light slows at corners. Hold the complete outline for about half a second after closing it.
- **Troubleshooting**　If slow curves burn into white blobs, reduce the energy deposited per unit of arc length. Once the light tip has moved on, revisit the start of the stroke: its trail should remain, with a distinct core and outer halo.

How related techniques differ 106 normally lets trails fade according to their lifetime.137 superimposes frames. Light painting accumulates the positions visited by a light source within an exposure window.

Source evidence The creator uses a long exposure to capture a moving light trail. The sneaker motif is an interchangeable design choice.

Research references · [Xing 📷 · Capturing a moving light trail with a long exposure](https://www.douyin.com/video/7539022264513187132) · [Research and clip evaluation criteria](references/expansion.en.html#new-175)

**Adaptable production prompt**

~~~text
Create a 127-frame shot at 24 fps (1280 × 720) using Long-Exposure Light Painting. Reference scene: A warm light traces the outline of a running shoe section by section. Only after the outline closes do the tabletop and shoe upper emerge from the dark.
Implementation: Add the moving light source’s energy over the exposure interval. Sample by path arc length and normalize the accumulation. Expose the subject and environment separately.
Timing: Try a 1–1.5 second trace. Begin slightly dimmer and reduce emission where the light slows at corners. Hold the complete outline for about half a second after closing it.
Review: If slow curves burn into white blobs, reduce the energy deposited per unit of arc length. Once the light tip has moved on, revisit the start of the stroke: its trail should remain, with a distinct core and outer halo. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-176"></a>

## 176 Rolling-Shutter Distortion

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Shaky / High contrast
- **Use cases**　Tutorial / Narrative shot / Action highlight
- **Frame method**　A · Input analysis
- **Media**　1280 × 720 · 24 fps · 139 frames · silent · [MP4](media/176.mp4) · [HTML](index.en.html#entry-176)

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
- **Media**　1280 × 720 · 24 fps · 156 frames · silent · [MP4](media/177.mp4) · [HTML](index.en.html#entry-177)

- **In this clip**　Twelve spokes pass through a stationary-looking interval at two turns per second. A red valve keeps tracing the actual rotation.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 177 --output out`
- **Reference scene**　A bicycle wheel turns continuously forward in sidelight. Its repeated silver spokes appear to slow and nearly stop, while the red valve marker continues forward.
- **Uses or shot design**　The red wheel hub continues forward while the equally spaced spokes appear to slow, nearly stop, and then turn backward.
- **Visual intent**　Show the true direction of the wheel and the apparent direction of its spokes in the same shot. Hold the near-stationary phase long enough for viewers to notice it.
- **Implementation**　Sample the true forward wheel angle at a fixed display frame rate. Identical spokes make different phases appear equivalent. Retain an asymmetric mark or direction indicator for comparison.
- **Timing and parameters**　At 24 fps with 12 identical spokes, 2 revolutions per second advances exactly one spoke interval per frame. Accelerate from just below 2 revolutions per second to just above it and use a short virtual exposure.
- **Troubleshooting**　If the wheel turns into a gray disc, reduce motion blur first. Step through the frames: the red marker should always advance, with only the repeated spoke pattern changing its apparent direction.

How related techniques differ 080 actually reverses the playback sequence. Here playback continues forward, and the relationship between rotation period and sampling rate produces the illusion.

Source evidence The source explains that a wheel can appear to turn forward, stop, or turn backward at a fixed frame rate. Twelve spokes and 24 fps make the arithmetic easy in this example.

Research references · [Shicuojue · Stroboscopic effects in wheels and the phenakistiscope](https://www.douyin.com/video/7707272957063630121) · [Research and clip evaluation criteria](references/expansion.en.html#new-177)

**Adaptable production prompt**

~~~text
Create a 156-frame shot at 24 fps (1280 × 720) using Stroboscopic Sampling and the Wagon-Wheel Effect. Reference scene: A bicycle wheel turns continuously forward in sidelight. Its repeated silver spokes appear to slow and nearly stop, while the red valve marker continues forward.
Implementation: Sample the true forward wheel angle at a fixed display frame rate. Identical spokes make different phases appear equivalent. Retain an asymmetric mark or direction indicator for comparison.
Timing: At 24 fps with 12 identical spokes, 2 revolutions per second advances exactly one spoke interval per frame. Accelerate from just below 2 revolutions per second to just above it and use a short virtual exposure.
Review: If the wheel turns into a gray disc, reduce motion blur first. Step through the frames: the red marker should always advance, with only the repeated spoke pattern changing its apparent direction. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-178"></a>

## 178 Red–Cyan Anaglyph Stereo

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Spatial depth / Retro
- **Use cases**　Product showcase / Tutorial / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 125 frames · silent · [MP4](media/178.mp4) · [HTML](index.en.html#entry-178)

- **In this clip**　The two eyes render stalls, pedestrians and umbrella at different horizontal offsets. Their luminance goes into red and cyan.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 178 --output out`
- **Reference scene**　Street stalls appear in red–cyan stereo. Horizontal disparity decreases with depth from a nearby umbrella to pedestrians and then the distant buildings.
- **Uses or shot design**　A person walks through a market. Through red–cyan glasses, the foreground awning, person, and distant passage should form three depth layers.
- **Visual intent**　Place the face in a low-disparity region. Let the near edge project only slightly in front of the screen so viewers can fuse the left and right images.
- **Implementation**　Rectify the stereo views. According to the glasses, put one eye in the red channel and the other in cyan. Choose the subject’s zero-parallax plane and control horizontal disparity on both sides of that depth.
- **Timing and parameters**　Hold the camera for half a second. Try a typical subject-edge disparity of about 0.3–0.8% of frame width, then adjust on the target screen with the intended glasses. Put captions on the screen plane.
- **Troubleshooting**　If all outlines have the same color offset, check for a simple translation of a single image. Align the horizons, remove vertical disparity, and view through the matching glasses to check the near–far relationships.

How related techniques differ 133 directly offsets color channels. In an anaglyph, the colors encode left and right viewpoints. Occlusion and displacement vary with depth.

Source evidence Red and cyan separation is visible along foreground and background outlines in the street scene. The two-camera setup is a recommendation from this guide.

Research references · [3D Liti Shipin PS · A crowded street in red–cyan stereo](https://www.douyin.com/video/7263824086277557565) · [Research and clip evaluation criteria](references/expansion.en.html#new-178)

**Adaptable production prompt**

~~~text
Create a 125-frame shot at 24 fps (1280 × 720) using Red–Cyan Anaglyph Stereo. Reference scene: Street stalls appear in red–cyan stereo. Horizontal disparity decreases with depth from a nearby umbrella to pedestrians and then the distant buildings.
Implementation: Rectify the stereo views. According to the glasses, put one eye in the red channel and the other in cyan. Choose the subject’s zero-parallax plane and control horizontal disparity on both sides of that depth.
Timing: Hold the camera for half a second. Try a typical subject-edge disparity of about 0.3–0.8% of frame width, then adjust on the target screen with the intended glasses. Put captions on the screen plane.
Review: If all outlines have the same color offset, check for a simple translation of a single image. Align the horizons, remove vertical disparity, and view through the matching glasses to check the near–far relationships. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-179"></a>

## 179 Same-Actor Split-Screen Dialogue

- **Family**　Tracking, Keying, and Live-Action Compositing
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Playful / Lifelike
- **Use cases**　Character performance / Narrative shot / Live-action graphics
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 146 frames · silent · [MP4](media/179.mp4) · [HTML](index.en.html#entry-179)

- **In this clip**　Both hands share one continuous ticket path. The first traveler lets go before the second draws the ticket back.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 179 --output out`
- **Reference scene**　Two versions of the same curly-haired traveler sit opposite each other beside a window. The one on the left slides a ticket to the center of the table. The one on the right takes it, looks down, and draws it back.
- **Uses or shot design**　The same person sits on both sides of a counter in conversation. One version reaches out with a ticket and the other takes it.
- **Visual intent**　Let the two characters look at each other before one hand reaches into the other's space. Their hands, the ticket, and their lines of sight establish that they share the room.
- **Implementation**　Lock the camera for two performance passes. Record eyelines and contact times, mask in depth order, and retain a clean plate. Give exactly one layer ownership of the prop as it crosses the matte.
- **Timing and parameters**　Use a spoken cue or beat sheet to align the ticket handoff. Try letting the receiving hand start 3–5 frames after the offering gesture. Keep only one ticket visible in transit and allow about half a beat before the reaction.
- **Troubleshooting**　If the composite seam is noticeable, freeze on contact and correct any doubled prop, inconsistent shadow direction, or mismatched eyeline height. With the sound off, it should still be clear who passes the ticket and who receives it.

How related techniques differ 137 superimposes afterimages of the same action. Each double here has its own performance and occlusions, allowing the two to respond to each other.

Source evidence The source demonstrates a performer duplicated and recombined in one frame. Passing a ticket is a shot designed to test interaction in the composite.

Research references · [Daxie de Yi · Duplicating and recombining a performer](https://www.douyin.com/video/7090879493426007330) · [Research and clip evaluation criteria](references/expansion.en.html#new-179)

**Adaptable production prompt**

~~~text
Create a 146-frame shot at 24 fps (1280 × 720) using Same-Actor Split-Screen Dialogue. Reference scene: Two versions of the same curly-haired traveler sit opposite each other beside a window. The one on the left slides a ticket to the center of the table. The one on the right takes it, looks down, and draws it back.
Implementation: Lock the camera for two performance passes. Record eyelines and contact times, mask in depth order, and retain a clean plate. Give exactly one layer ownership of the prop as it crosses the matte.
Timing: Use a spoken cue or beat sheet to align the ticket handoff. Try letting the receiving hand start 3–5 frames after the offering gesture. Keep only one ticket visible in transit and allow about half a beat before the reaction.
Review: If the composite seam is noticeable, freeze on contact and correct any doubled prop, inconsistent shadow direction, or mismatched eyeline height. With the sound off, it should still be clear who passes the ticket and who receives it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-180"></a>

## 180 Photomosaic Zoom Reveal

- **Family**　Multiple Views and Window Layouts
- **Effect type**　Compositing and transitions
- **Perceptual effect**　Layered reveal / High contrast
- **Use cases**　Opening / Ending / Product showcase
- **Frame method**　K · Assets or keyframes
- **Media**　1280 × 720 · 24 fps · 149 frames · silent · [MP4](media/180.mp4) · [HTML](index.en.html#entry-180)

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
- **Media**　1280 × 720 · 24 fps · 137 frames · audio · [MP4](media/181.mp4) · [HTML](index.en.html#entry-181)

- **In this clip**　Four mechanical clicks set the flap timing. Old and new digits exchange faces as each flap turns edge-on.
- **Source**　[exposure.js](studio/exposure.js) · `python3 studio/make.py 181 --output out`
- **Reference scene**　As an airport clock reaches the hour, its four digits flip in staggered succession. Upper flaps fold toward the central hinge, lower flaps open, and the clock settles at 10:00.
- **Uses or shot design**　A platform clock flips from 09:59 to 10:00. Its flaps settle in sequence around a fixed horizontal hinge.
- **Visual intent**　Give viewers time to read the old digit, see the thickness of the turning flap, and finally read the new digit. Keep the central seam thin enough to preserve the character's essential strokes.
- **Implementation**　Split the glyph into upper and lower leaves. Define the moving leaf’s front and back and the next stationary half-glyph. Rotate about the center line and switch the visible face as it passes edge-on.
- **Timing and parameters**　At 24 fps, try 8–12 frames per flip, with only 1–2 frames near edge-on. Stagger a carry to the neighboring digit by 1–2 frames and hold the completed number.
- **Troubleshooting**　If a digit reads upside down halfway through the flip, correct the reverse texture and occlusion order. Step through the flip to check that the hinge stays fixed and that the upper and lower halves align completely when settled.

How related techniques differ 014 Rolling type moves continuously around a drum and past a window. On a split-flap display, half of each character falls around a fixed central hinge.

Source evidence The source shows a physical clock. Splitting the flaps into layers and staggering the carry between digits are digital implementation choices.

Research references · [Yan Shuma · Mechanical split-flap clock](https://www.douyin.com/video/7664904457838185762) · [Research and clip evaluation criteria](references/expansion.en.html#new-181)

**Adaptable production prompt**

~~~text
Create a 137-frame shot at 24 fps (1280 × 720) using Split-Flap Clock. Reference scene: As an airport clock reaches the hour, its four digits flip in staggered succession. Upper flaps fold toward the central hinge, lower flaps open, and the clock settles at 10:00.
Implementation: Split the glyph into upper and lower leaves. Define the moving leaf’s front and back and the next stationary half-glyph. Rotate about the center line and switch the visible face as it passes edge-on.
Timing: At 24 fps, try 8–12 frames per flip, with only 1–2 frames near edge-on. Stagger a carry to the neighboring digit by 1–2 frames and hold the completed number.
Review: If a digit reads upside down halfway through the flip, correct the reverse texture and occlusion order. Step through the flip to check that the hinge stays fixed and that the upper and lower halves align completely when settled. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-182"></a>

## 182 Type Wrapped Around an Object

- **Family**　Titles and Typography
- **Effect type**　Text and graphics
- **Perceptual effect**　Spatial depth / Smooth
- **Use cases**　Product showcase / Opening / Captions
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 142 frames · silent · [MP4](media/182.mp4) · [HTML](index.en.html#entry-182)

- **In this clip**　Letter widths determine positions around a circular path. Separate rear and front passes let the bottle hide the far letters.
- **Source**　[screens.js](studio/screens.js) · `python3 studio/make.py 182 --output out`
- **Reference scene**　A ring of golden type wraps around a teal perfume bottle. The bottle hides the rear letters, and the visible letters narrow continuously as they approach the silhouette.
- **Uses or shot design**　A short phrase wraps around the bottle like a label band. The bottle occludes the back of the ring, and the front remains readable.
- **Visual intent**　Let viewers read the main word fully on the front before following the text around the back of the bottle. Characters may narrow at the sides, but front-facing weight and spacing should stay steady.
- **Implementation**　Accumulate actual glyph widths along the circumference and place each letter tangent to the ring. Use its angle for depth, occlusion and foreshortening. Slow the main word as it passes across the front.
- **Timing and parameters**　Start with a readable forward arc of about 70°–100°. Keep the main word inside it for at least 0.7 seconds. Leave one word space across the phrase seam and recalculate circumference when changing type size.
- **Troubleshooting**　If it resembles a scrolling caption, hide the rear half of the ring first. If side spacing varies erratically, accumulate arc length using each glyph's actual advance width. Equal angles for every character will distort the spacing.

How related techniques differ 024 moves one object along a path. Wrapped lettering must also preserve reading order, orient each glyph, and pass correctly in front of and behind the object.

Source evidence The source demonstrates orbiting text in Jianying (CapCut). Path typography and front-to-back depth around a bottle are general implementation choices.

Research references · [Xiao Y ✂️ · Orbiting text effect](https://www.douyin.com/video/7710181409721306395) · [Research and clip evaluation criteria](references/expansion.en.html#new-182)

**Adaptable production prompt**

~~~text
Create a 142-frame shot at 24 fps (1280 × 720) using Type Wrapped Around an Object. Reference scene: A ring of golden type wraps around a teal perfume bottle. The bottle hides the rear letters, and the visible letters narrow continuously as they approach the silhouette.
Implementation: Accumulate actual glyph widths along the circumference and place each letter tangent to the ring. Use its angle for depth, occlusion and foreshortening. Slow the main word as it passes across the front.
Timing: Start with a readable forward arc of about 70°–100°. Keep the main word inside it for at least 0.7 seconds. Leave one word space across the phrase seam and recalculate circumference when changing type size.
Review: If it resembles a scrolling caption, hide the rear half of the ring first. If side spacing varies erratically, accumulate arc length using each glyph's actual advance width. Equal angles for every character will distort the spacing. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-183"></a>

## 183 Mechanical Flip-Dot Display

- **Family**　3D Objects, Structures, and Scenes
- **Effect type**　Space and structure
- **Perceptual effect**　Rhythmic / Retro
- **Use cases**　Data explanation / Opening / Music synchronization
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 118 frames · silent · [MP4](media/183.mp4) · [HTML](index.en.html#entry-183)

- **In this clip**　A comparison of the EAST and WEST dot patterns turns only the discs whose displayed values change.
- **Source**　[screens.js](studio/screens.js) · `python3 studio/make.py 183 --output out`
- **Reference scene**　A station sign changes from EAST to WEST. Each yellow-and-black disc whose state must change flips on a horizontal axle. Unchanged discs keep their faces toward the passengers.
- **Uses or shot design**　A station's dot display changes from an arrow to the station name. Only discs whose bright or dark face must change turn over.
- **Visual intent**　Show one row of discs turn edge-on and then reveal their opposite faces. Let the entire sign resolve quickly, with unchanged regions remaining still.
- **Implementation**　Convert the old and new patterns to binary grids and compare their cells. Assign an axis angle, trigger time and small settling motion only to disks that change state.
- **Timing and parameters**　At 24 fps, try 4–7 frames per flip and a 1-frame delay between columns. Reduce the delay for thin letterforms. Hold the complete pattern for at least 0.7 seconds.
- **Troubleshooting**　If the flip looks like an LED getting brighter, add a shaded rim and a narrow side-on view to show physical rotation. Compare two consecutive identical patterns: matching elements should remain completely stationary.

How related techniques differ 096 builds structures from instances.147 drives lights with frequency bands. The flip-dot display stores the state of each two-sided mechanical element and flips only the dots that change.

Source evidence The physical installation demonstrates a magnetic flip-dot display. Differential updates, timing, and dot patterns are procedural suggestions.

Research references · [Weilai Shiye Technology (Mechanical Matrix) · Magnetic flip-dot display](https://www.douyin.com/video/7140537131390274846) · [Research and clip evaluation criteria](references/expansion.en.html#new-183)

**Adaptable production prompt**

~~~text
Create a 118-frame shot at 24 fps (1280 × 720) using Mechanical Flip-Dot Display. Reference scene: A station sign changes from EAST to WEST. Each yellow-and-black disc whose state must change flips on a horizontal axle. Unchanged discs keep their faces toward the passengers.
Implementation: Convert the old and new patterns to binary grids and compare their cells. Assign an axis angle, trigger time and small settling motion only to disks that change state.
Timing: At 24 fps, try 4–7 frames per flip and a 1-frame delay between columns. Reduce the delay for thin letterforms. Hold the complete pattern for at least 0.7 seconds.
Review: If the flip looks like an LED getting brighter, add a shaded rim and a narrow side-on view to show physical rotation. Compare two consecutive identical patterns: matching elements should remain completely stationary. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-184"></a>

## 184 Segmented Pixel Sorting

- **Family**　Color, Image Styles, and Signal Distortion
- **Effect type**　Style and materials
- **Perceptual effect**　Fast / High contrast
- **Use cases**　Music synchronization / Transition / Opening
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/184.mp4) · [HTML](index.en.html#entry-184)

- **In this clip**　Bright pixels start local intervals along each row. A stable luminance sort stretches them before the original storefront returns.
- **Source**　[screens.js](studio/screens.js) · `python3 studio/make.py 184 --output out`
- **Reference scene**　Warm nightclub window lights and a cool street stretch into streaks one row at a time. The sorting region sweeps downward, and the sign's outline reassembles at its trailing edge.
- **Uses or shot design**　A sports car passes a neon sign at night. The bright tail lights stretch into colored ribbons in the direction of travel while the front emblem stays sharp.
- **Visual intent**　Grow the streaks from actual bright edges and keep the main outline readable throughout. Preserve the colors present in the original texture within each streak.
- **Implementation**　Find contiguous row or column runs with a luminance threshold. Stable-sort within each run by lightness or hue and mask the length and intensity. Protect faces and brand marks.
- **Timing and parameters**　Start with the brightest 15–25% of the image. Limit streaks to about 8–15% of frame width. Introduce them over 4–8 frames, then take about twice as long to remove them.
- **Troubleshooting**　If it resembles full-screen motion blur, restrict sorting to contiguous selected segments. Compare the set of colors in each segment before and after. Reduce frame-to-frame threshold jumps if the boundaries flicker.

How related techniques differ 135 offsets blocks to simulate a signal fault.129 integrates samples along a motion path. Pixel sorting reorders the pixels already present within each selected segment.

Source evidence The source is a still-image treatment. A time envelope, protected regions, and smoothly varying thresholds are suggested ways to animate it.

Research references · [Bingsan Yier Jiayi · Pixel-sorting glitch effect in Photoshop](https://www.douyin.com/video/6827591480715136260) · [Research and clip evaluation criteria](references/expansion.en.html#new-184)

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Segmented Pixel Sorting. Reference scene: Warm nightclub window lights and a cool street stretch into streaks one row at a time. The sorting region sweeps downward, and the sign's outline reassembles at its trailing edge.
Implementation: Find contiguous row or column runs with a luminance threshold. Stable-sort within each run by lightness or hue and mask the length and intensity. Protect faces and brand marks.
Timing: Start with the brightest 15–25% of the image. Limit streaks to about 8–15% of frame width. Introduce them over 4–8 frames, then take about twice as long to remove them.
Review: If it resembles full-screen motion blur, restrict sorting to contiguous selected segments. Compare the set of colors in each segment before and after. Reduce frame-to-frame threshold jumps if the boundaries flicker. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-185"></a>

## 185 Moiré from Overlaid Grids

- **Family**　Procedural Textures, Surfaces, and Print
- **Effect type**　Style and materials
- **Perceptual effect**　Dreamlike / High contrast
- **Use cases**　Product showcase / Tutorial / Atmospheric background
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 134 frames · silent · [MP4](media/185.mp4) · [HTML](index.en.html#entry-185)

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
- **Media**　1280 × 720 · 24 fps · 130 frames · silent · [MP4](media/186.mp4) · [HTML](index.en.html#entry-186)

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
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/187.mp4) · [HTML](index.en.html#entry-187)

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
- **Media**　1280 × 720 · 24 fps · 151 frames · silent · [MP4](media/188.mp4) · [HTML](index.en.html#entry-188)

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
- **Media**　1280 × 720 · 24 fps · 137 frames · silent · [MP4](media/189.mp4) · [HTML](index.en.html#entry-189)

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
- **Media**　1280 × 720 · 24 fps · 150 frames · silent · [MP4](media/190.mp4) · [HTML](index.en.html#entry-190)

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
- **Media**　1280 × 720 · 24 fps · 142 frames · silent · [MP4](media/191.mp4) · [HTML](index.en.html#entry-191)

- **In this clip**　A varying arrival time spreads branching crystals through a reflective drop. Roughness changes only in the frozen region.
- **Source**　[fluids.js](studio/fluids.js) · `python3 studio/make.py 191 --output out`
- **Reference scene**　A droplet on dark glass begins to freeze at a single point on the left. Branching ice crystals grow along an irregular front, while the unfrozen liquid on the right still reflects soft light.
- **Uses or shot design**　A single freezing point appears in a transparent droplet on a cold stage. The front advances outward until the entire drop loses its original transparency.
- **Visual intent**　Use sidelight to establish the droplet's curved surface, then focus attention on the single white nucleation point. The unfrozen region should keep its liquid appearance until the ice front reaches it.
- **Implementation**　Store a freezing-front arrival time for each pixel or voxel. Allow different propagation speeds along the surface and inward. Use local phase fraction to drive roughness, transmission and the visible boundary.
- **Timing and parameters**　For an instructional slow-motion shot, show nucleation over 2–4 frames, sideways front propagation over about 0.6 seconds and the internal change for another 0.5 seconds. These times are deliberately expanded for visibility.
- **Troubleshooting**　If the droplet looks covered in white fog, reduce overall whitening and sharpen the boundary between phases. Watch a fixed point near the edge: its material should change only when the front reaches it.

How related techniques differ 156 accumulates falling snow on a surface.123 produces a pattern by diffusion. In this shot, the liquid changes phase in place and the change propagates.

Source evidence The creator describes high-speed capture of nucleation, lateral growth at the interface, and complete freezing. The teaching shot's timing is illustrative.

Research references · [Qianyanlang High-Speed Cameras · Droplet nucleation and ice-crystal growth at an interface](https://www.douyin.com/video/7645154647887465763) · [Research and clip evaluation criteria](references/expansion.en.html#new-191)

**Adaptable production prompt**

~~~text
Create a 142-frame shot at 24 fps (1280 × 720) using Nucleation and the Freezing Front. Reference scene: A droplet on dark glass begins to freeze at a single point on the left. Branching ice crystals grow along an irregular front, while the unfrozen liquid on the right still reflects soft light.
Implementation: Store a freezing-front arrival time for each pixel or voxel. Allow different propagation speeds along the surface and inward. Use local phase fraction to drive roughness, transmission and the visible boundary.
Timing: For an instructional slow-motion shot, show nucleation over 2–4 frames, sideways front propagation over about 0.6 seconds and the internal change for another 0.5 seconds. These times are deliberately expanded for visibility.
Review: If the droplet looks covered in white fog, reduce overall whitening and sharpen the boundary between phases. Watch a fixed point near the edge: its material should change only when the front reaches it. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-192"></a>

## 192 Ferrofluid Peaks

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Showy / Lifelike
- **Use cases**　Product showcase / Tutorial / Music synchronization
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 146 frames · silent · [MP4](media/192.mp4) · [HTML](index.en.html#entry-192)

- **In this clip**　Staggered peaks share a height field. Moving excitation and delayed relaxation reshape the cyan and magenta strip reflections.
- **Source**　[fluids.js](studio/fluids.js) · `python3 studio/make.py 192 --output out`
- **Reference scene**　Under a lightbox, a low mound in a pool of black ferrofluid rises into a cluster of peaks. Strip reflections narrow toward their tips, and the peaks sink back toward the oil surface as the magnetic field weakens.
- **Uses or shot design**　A black droplet settles into a smooth low mound. A nearby magnet pulls its top into a cluster of distinct peaks that subside when the magnet moves away.
- **Visual intent**　Keep one continuous broad highlight across the liquid as it first bulges and then splits into peaks. The tallest points should shift as the magnetic source moves.
- **Implementation**　Build local field strength from the magnetic source position. Above threshold, set the spacing and height of neighboring peaks. Narrow the surrounding base as each peak rises, and damp the relaxation independently.
- **Timing and parameters**　Approach the magnet over about 0.5 seconds and grow peak height over 0.2–0.4 seconds. Allow a slightly longer collapse on withdrawal. Start with 6–12 major peaks before adding fine texture.
- **Troubleshooting**　If the spikes jump around like random noise, lock the random seed and constrain spacing between adjacent peaks. With the magnet still, the peaks should settle. Removing it should restore a continuous liquid surface.

How related techniques differ 115 shows flowing and splashing liquid. Here an external field creates stable peaks that sink again when it weakens.

Source evidence The physical demonstration provides a shape reference. The field-strength threshold and constraints on the peaks are visual approximations.

Research references · [Quchuang Laboratory · A magnet draws ferrofluid into spikes](https://www.douyin.com/video/7617848728115842304) · [Research and clip evaluation criteria](references/expansion.en.html#new-192)

**Adaptable production prompt**

~~~text
Create a 146-frame shot at 24 fps (1280 × 720) using Ferrofluid Peaks. Reference scene: Under a lightbox, a low mound in a pool of black ferrofluid rises into a cluster of peaks. Strip reflections narrow toward their tips, and the peaks sink back toward the oil surface as the magnetic field weakens.
Implementation: Build local field strength from the magnetic source position. Above threshold, set the spacing and height of neighboring peaks. Narrow the surrounding base as each peak rises, and damp the relaxation independently.
Timing: Approach the magnet over about 0.5 seconds and grow peak height over 0.2–0.4 seconds. Allow a slightly longer collapse on withdrawal. Start with 6–12 major peaks before adding fine texture.
Review: If the spikes jump around like random noise, lock the random seed and constrain spacing between adjacent peaks. With the magnet still, the peaks should settle. Removing it should restore a continuous liquid surface. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-193"></a>

## 193 Granular Deposition and Slope Failure

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Calm / Lifelike
- **Use cases**　Data explanation / Tutorial / Product showcase
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 144 frames · silent · [MP4](media/193.mp4) · [HTML](index.en.html#entry-193)

- **In this clip**　A height field accounts for sand on the slope and in flight. Crossing the critical slope triggers three slides.
- **Source**　[fluids.js](studio/fluids.js) · `python3 studio/make.py 193 --output out`
- **Reference scene**　A sieve releases a thin stream of sand and the pile grows higher. The slope gives way in three small slides. A few grains continue rolling to the bottom after the feed stops.
- **Uses or shot design**　A thin stream from an hourglass falls on the top of a sand pile. As the peak grows, the slope briefly slides and the base spreads.
- **Visual intent**　Keep the bulk of the sand pile still. Concentrate movement at the feed point and in the narrow bands of occasional slides. The incoming stream and grains in the pile should share the same material color.
- **Implementation**　Simulate granular collisions offline or deposit material into a mass-conserving height field. Move material downslope when the local gradient exceeds the angle of repose. Fix the seed and total mass released.
- **Timing and parameters**　For an illustration, start with an angle of repose of 28°–35°. Feed grains evenly for 1 second, then close the gate. Let the last falling grains land before the slope settles.
- **Troubleshooting**　If the sand resembles yellow smoke, reduce the airborne count and strengthen contact shadows. Watch the base of the pile: material should accumulate below as the sliding region thins.

How related techniques differ 108 allows drifting dust to disappear.104 controls a burst of emitted material. Here incoming grains make a lasting deposit that can trigger local slope failure.

Source evidence The installation description mentions falling digits, accumulating sand, and adjustable parameters. The angle of repose is a general starting point for a test shot.

Research references · [Wuxi Maiding Technology Co., Ltd. · Falling time and a sand-grain clock](https://www.douyin.com/video/7613335644227554594) · [Research and clip evaluation criteria](references/expansion.en.html#new-193)

**Adaptable production prompt**

~~~text
Create a 144-frame shot at 24 fps (1280 × 720) using Granular Deposition and Slope Failure. Reference scene: A sieve releases a thin stream of sand and the pile grows higher. The slope gives way in three small slides. A few grains continue rolling to the bottom after the feed stops.
Implementation: Simulate granular collisions offline or deposit material into a mass-conserving height field. Move material downslope when the local gradient exceeds the angle of repose. Fix the seed and total mass released.
Timing: For an illustration, start with an angle of repose of 28°–35°. Feed grains evenly for 1 second, then close the gate. Let the last falling grains land before the slope settles.
Review: If the sand resembles yellow smoke, reduce the airborne count and strengthen contact shadows. Watch the base of the pile: material should accumulate below as the sliding region thins. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-194"></a>

## 194 Viscous Liquid Bridge Thinning and Breakup

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Smooth / Lifelike
- **Use cases**　Product showcase / Tutorial / Action highlight
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 142 frames · silent · [MP4](media/194.mp4) · [HTML](index.en.html#entry-194)

- **In this clip**　The neck narrows and separates. The upper thread retracts, the lower drop falls and three ripples spread from the impact.
- **Source**　[fluids.js](studio/fluids.js) · `python3 studio/make.py 194 --output out`
- **Reference scene**　A wooden dipper pulls a bridge of honey into a thin neck. After it breaks, the upper end retracts and the lower drop sends three ripples across the surface.
- **Uses or shot design**　As a spoon lifts away from honey, a thick liquid bridge links the underside to the pool. Its middle narrows, then each end retracts after the bridge breaks.
- **Visual intent**　Hold several frames while the liquid bridge is still connected. Use light from the rear and side to outline the narrowest neck against a clean patch of background.
- **Implementation**　Anchor the liquid bridge to both contact points. Derive cross section from length and retained volume. Break the thinnest neck first, then update recoil and falling motion independently for the two ends.
- **Timing and parameters**　Lift the spoon over 0.6–1 second to stretch the bridge. Keep the thinnest neck about 2–3 px wide at delivery size. After breakup, let the top retract and the bottom drop back, offset by 2–4 frames if needed.
- **Troubleshooting**　If it behaves like a rubber band, let the middle thin as it stretches and keep thicker menisci at the attachment points. Pause one frame before breakup: the liquid must still connect the spoon to the pool.

How related techniques differ 115 covers fluid motion in general.027 shows a rope that remains intact. A liquid bridge changes connectivity when the neck breaks.

Source evidence The source uses honey filaments to illustrate viscosity. The procedural breakup criterion is an approximation for the shot.

Research references · [Hengmei Laboratory · Honey filaments and rheology](https://www.douyin.com/video/7591680966112955674) · [Research and clip evaluation criteria](references/expansion.en.html#new-194)

**Adaptable production prompt**

~~~text
Create a 142-frame shot at 24 fps (1280 × 720) using Viscous Liquid Bridge Thinning and Breakup. Reference scene: A wooden dipper pulls a bridge of honey into a thin neck. After it breaks, the upper end retracts and the lower drop sends three ripples across the surface.
Implementation: Anchor the liquid bridge to both contact points. Derive cross section from length and retained volume. Break the thinnest neck first, then update recoil and falling motion independently for the two ends.
Timing: Lift the spoon over 0.6–1 second to stretch the bridge. Keep the thinnest neck about 2–3 px wide at delivery size. After breakup, let the top retract and the bottom drop back, offset by 2–4 frames if needed.
Review: If it behaves like a rubber band, let the middle thin as it stretches and keep thicker menisci at the attachment points. Pause one frame before breakup: the liquid must still connect the spoon to the pool. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-195"></a>

## 195 Thin-Film Rupture and Bubble Popping

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Sudden / Lifelike
- **Use cases**　Action highlight / Tutorial / Narrative shot
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 130 frames · audio · [MP4](media/195.mp4) · [HTML](index.en.html#entry-195)

- **In this clip**　A sound cue at frame 60 opens a hole. Surface distance controls the retreating film and the release of each droplet.
- **Source**　[fluids.js](studio/fluids.js) · `python3 studio/make.py 195 --output out`
- **Reference scene**　Slanting light catches the hollow shell of a bubble. A small hole at the upper-right rim rapidly sweeps across the whole surface. The iridescent edge retracts, leaving tiny droplets flying radially outward.
- **Uses or shot design**　Leave space around the first opening so slow playback shows both the retreating rim and its spray of fine droplets.
- **Visual intent**　Make the point of contact and the first stretch of retracting film clearly visible. Keep enough difference in scale between the disappearing membrane and the tiny droplets.
- **Implementation**　Store the film surface and contact point. Use propagation distance along the surface to determine when the hole reaches each point. Keep a briefly thickened retracting rim and emit droplets where it breaks up.
- **Timing and parameters**　At normal speed the rupture may occupy only a few frames. For an explainer, stretch retraction to 8–14 frames at 24 fps. Hold the intact bubble for about half a second before showing the rupture and residual droplets.
- **Troubleshooting**　If the bubble simply fades, pause partway through. The same frame should contain intact curved film, a hole, and its retreating edge. The hole must spread over the curved surface while the background brightness stays steady.

How related techniques differ 026 splits and merges shapes.115 focuses on splashing water. Here a hole starts at one point on a two-dimensional liquid film, which then retracts along its original curved surface.

Source evidence The slow-motion footage shows the rupturing film and fine droplets. Surface distance and the frame count for educational slow motion are suggested parameters.

Research references · [Yulin Science and Technology Museum · The full sequence of a bubble bursting](https://www.douyin.com/video/7170988221143207199) · [Research and clip evaluation criteria](references/expansion.en.html#new-195)

**Adaptable production prompt**

~~~text
Create a 130-frame shot at 24 fps (1280 × 720) using Thin-Film Rupture and Bubble Popping. Reference scene: Slanting light catches the hollow shell of a bubble. A small hole at the upper-right rim rapidly sweeps across the whole surface. The iridescent edge retracts, leaving tiny droplets flying radially outward.
Implementation: Store the film surface and contact point. Use propagation distance along the surface to determine when the hole reaches each point. Keep a briefly thickened retracting rim and emit droplets where it breaks up.
Timing: At normal speed the rupture may occupy only a few frames. For an explainer, stretch retraction to 8–14 frames at 24 fps. Hold the intact bubble for about half a second before showing the rupture and residual droplets.
Review: If the bubble simply fades, pause partway through. The same frame should contain intact curved film, a hole, and its retreating edge. The hole must spread over the curved surface while the background brightness stays steady. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-196"></a>

## 196 Inflation with Seam Constraints

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Playful / Layered reveal
- **Use cases**　Opening / Product showcase / Captions
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 126 frames · silent · [MP4](media/196.mp4) · [HTML](index.en.html#entry-196)

- **In this clip**　Pressure rises in three stages inside fixed seams and counters. The calculated surface normals shape the foil highlights.
- **Source**　[finale.js](studio/finale.js) · `python3 studio/make.py 196 --output out`
- **Reference scene**　Flat film letters spelling POP gradually inflate. A bright band climbs the sides of the air-filled strokes, while the counters and heat-sealed outer seams stay in place.
- **Uses or shot design**　Inflate flat festive lettering from within. The strokes thicken first, with the edge seams and counters constraining the shapes into readable balloon letters.
- **Visual intent**　Convey the increase in volume through the changing curvature of highlights. The middle of each letter stroke can swell higher while the counters and seams keep the outline anchored.
- **Implementation**　Increase internal pressure in a closed, double-surface letterform. Pin seams and any required counter edges. Limit stretching and self-intersection and cache the deformation.
- **Timing and parameters**　Start at about 10% of the target thickness and increase pressure over 0.6–1 second. Allow roughly 0.3 seconds at the end for settling. Thin strokes reach their limit before broad ones.
- **Troubleshooting**　If it looks like a uniform scale change, hold the outline fixed and compare highlights and cast shadows before and after. If the counters close up, pin the inner outlines and reduce pressure before adjusting elasticity.

How related techniques differ 114 emphasizes a soft body's compression and rebound under load. Here internal pressure drives the increase in volume while seams constrain the shape.

Source evidence The source title identifies balloon lettering. Internal pressure and welded seams are reconstruction choices made for this guide.

Research references · [Shen Shiliu Visuals · Animated balloon letters in Cinema 4D](https://www.douyin.com/video/7651936043448421641) · [Research and clip evaluation criteria](references/expansion.en.html#new-196)

**Adaptable production prompt**

~~~text
Create a 126-frame shot at 24 fps (1280 × 720) using Inflation with Seam Constraints. Reference scene: Flat film letters spelling POP gradually inflate. A bright band climbs the sides of the air-filled strokes, while the counters and heat-sealed outer seams stay in place.
Implementation: Increase internal pressure in a closed, double-surface letterform. Pin seams and any required counter edges. Limit stretching and self-intersection and cache the deformation.
Timing: Start at about 10% of the target thickness and increase pressure over 0.6–1 second. Allow roughly 0.3 seconds at the end for settling. Thin strokes reach their limit before broad ones.
Review: If it looks like a uniform scale change, hold the outline fixed and compare highlights and cast shadows before and after. If the counters close up, pin the inner outlines and reduce pressure before adjusting elasticity. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-197"></a>

## 197 Alternating Vortex Shedding (Kármán Vortex Street)

- **Family**　Physics, Deformation, and Volumetric Simulation
- **Effect type**　Physics
- **Perceptual effect**　Rhythmic / Lifelike
- **Use cases**　Tutorial / Data explanation / Atmospheric background
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 154 frames · silent · [MP4](media/197.mp4) · [HTML](index.en.html#entry-197)

- **In this clip**　A teaching model offsets counter-rotating vortices by half a cycle. They deform two tracer bands as they travel downstream.
- **Source**　[finale.js](studio/finale.js) · `python3 studio/make.py 197 --output out`
- **Reference scene**　Two bands of dye pass a cylinder in an illustrative flow tank. Alternating vortices travel downstream while the upstream bands stay parallel.
- **Uses or shot design**　Water flows past a fixed cylinder. Vortices shed successively from opposite sides downstream and form a long, staggered wake.
- **Visual intent**　Retain straight upstream flow as a baseline. Make the first downstream pair of vortices the largest and clearest. Farther downstream the vortex street should fade while retaining its alternating orientation.
- **Implementation**　For simulation, bake the velocity field. For an instructional approximation, release vortex cores with alternating rotation and a half-cycle offset. Advect them downstream and decay the tracer concentration.
- **Timing and parameters**　Offset upper and lower releases by half a period. Check the framing after 3–5 vortex pairs. When flow speed changes, also update downstream spacing so shedding frequency stays consistent with the flow.
- **Troubleshooting**　If the two sides resemble synchronized springs, check the shedding phase and direction of rotation. Follow one dye line: it should roll up at the cylinder's side and continue downstream.

How related techniques differ 109 depicts a general flow field.162 winds around a common axis into a funnel. Here vortices detach alternately from opposite sides of an obstacle and travel downstream.

Source evidence The source explains a vortex flowmeter. Tracer vortices can illustrate the phenomenon. A quantitative visualization requires a reliable flow field.

Research references · [Tanjing Huagong · How a vortex flowmeter works](https://www.douyin.com/video/7711205043734629658) · [Research and clip evaluation criteria](references/expansion.en.html#new-197)

**Adaptable production prompt**

~~~text
Create a 154-frame shot at 24 fps (1280 × 720) using Alternating Vortex Shedding (Kármán Vortex Street). Reference scene: Two bands of dye pass a cylinder in an illustrative flow tank. Alternating vortices travel downstream while the upstream bands stay parallel.
Implementation: For simulation, bake the velocity field. For an instructional approximation, release vortex cores with alternating rotation and a half-cycle offset. Advect them downstream and decay the tracer concentration.
Timing: Offset upper and lower releases by half a period. Check the framing after 3–5 vortex pairs. When flow speed changes, also update downstream spacing so shedding frequency stays consistent with the flow.
Review: If the two sides resemble synchronized springs, check the shedding phase and direction of rotation. Follow one dye line: it should roll up at the cylinder's side and continue downstream. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-198"></a>

## 198 Vibrating-Plate Sand Patterns (Chladni Figures)

- **Family**　Audio-Driven Visuals
- **Effect type**　Audio-driven effects
- **Perceptual effect**　Layered reveal / Showy
- **Use cases**　Tutorial / Data explanation / Music synchronization
- **Frame method**　S · Cached simulation
- **Media**　1280 × 720 · 24 fps · 151 frames · audio · [MP4](media/198.mp4) · [HTML](index.en.html#entry-198)

- **In this clip**　The soundtrack switches between 162 and 245 Hz. Over 10,000 grains move toward two illustrative sets of nodal lines.
- **Source**　[finale.js](studio/finale.js) · `python3 studio/make.py 198 --output out`
- **Reference scene**　Sand on a simulated plate gathers along one set of nodal lines, disperses at the pitch change and reforms in a different symmetric pattern.
- **Uses or shot design**　Start with loose sand on a vibrating plate. At a steady frequency the grains collect into symmetrical curves. Changing frequency rearranges the pattern.
- **Visual intent**　Show the loose grains first, then let sparse nodal lines connect into a complete figure. Allow time for the old pattern to disperse and reform after the frequency changes so the cause is legible.
- **Implementation**　Use a measured plate mode or an explicitly illustrative mode-shape field. Move grains away from strong vibration and retain them near nodes. A frequency change triggers the transition to a new mode.
- **Timing and parameters**　Hold the first frequency band for about 1–2 seconds, then switch to the second. Let the old nodal lines loosen over roughly 0.3 seconds. Make individual grains visibly smaller than the lines on the target screen.
- **Troubleshooting**　If the result resembles a generic particle puzzle, overlay the vibration mode's nodal lines as a check. Once settled, grains should lie near the nodes. For science education, state the boundary conditions and data source.

How related techniques differ 105 samples points from a specified shape.147 maps frequency bands to lights. Here the pattern is determined by the nodes of the plate's vibration mode.

Source evidence The original is a physical experiment. An educational approximation and a measurable experiment on a real plate are both possible.

Research references · [Guilin Chuangfang Education · Chladni figure experiment](https://www.douyin.com/video/7473387423653793051) · [Research and clip evaluation criteria](references/expansion.en.html#new-198)

**Adaptable production prompt**

~~~text
Create a 151-frame shot at 24 fps (1280 × 720) using Vibrating-Plate Sand Patterns (Chladni Figures). Reference scene: Sand on a simulated plate gathers along one set of nodal lines, disperses at the pitch change and reforms in a different symmetric pattern.
Implementation: Use a measured plate mode or an explicitly illustrative mode-shape field. Move grains away from strong vibration and retain them near nodes. A frequency change triggers the transition to a new mode.
Timing: Hold the first frequency band for about 1–2 seconds, then switch to the second. Let the old nodal lines loosen over roughly 0.3 seconds. Make individual grains visibly smaller than the lines on the target screen.
Review: If the result resembles a generic particle puzzle, overlay the vibration mode's nodal lines as a check. Once settled, grains should lie near the nodes. For science education, state the boundary conditions and data source. Deliver runnable code and the rendered MP4.
~~~

<a id="entry-199"></a>

## 199 Sankey Flow Redistribution

- **Family**　Charts, Metrics, and Explanatory Diagrams
- **Effect type**　Information and interface
- **Perceptual effect**　Layered reveal / Smooth
- **Use cases**　Data explanation / Tutorial / Product showcase
- **Frame method**　D · Frame functions
- **Media**　1280 × 720 · 24 fps · 146 frames · silent · [MP4](media/199.mp4) · [HTML](index.en.html#entry-199)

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
- **Media**　1280 × 720 · 24 fps · 198 frames · silent · [MP4](media/200.mp4) · [HTML](index.en.html#entry-200)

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
