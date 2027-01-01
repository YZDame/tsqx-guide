const code = (text) => String.fromCharCode(96) + text + String.fromCharCode(96);

export const sdkUrl =
  "https://github.com/YZDame/tsqx-compiler/tree/main/packages/core";
export const sdkBuild = "npm ci\nnode scripts/package-core.mjs";

export const sdkExample = `import { analyzeTsqx } from 'tsqx-core'

const source = [
  'A = (0, 0)',
  'B = (4, 0)',
  'C = (1, 3)',
  'A--B--C--cycle',
].join('\\n')

const result = analyzeTsqx(source)
if (result.supported && result.svg) {
  console.log(result.svg)
} else {
  console.error(result.fallbackReason, result.diagnostics)
}`;

export const tutorials = [
  [
    "Getting started",
    `## Start in the browser

Open the [Playground](/playground.html), choose a construction and move a blue handle. Edit the source to see the geometry update. Reset restores the exact archived file. Download your edits before leaving.

## Work locally

Install [TSQX Compiler](https://marketplace.visualstudio.com/items?itemName=LYDT.tsqx-compiler) and open a .tsqx file in VS Code. The built-in TypeScript preview needs no Python. To use the upstream CLI, install Python 3.11 or later and run the following inside a virtual environment.

~~~bash
python3 -m pip install 'git+https://github.com/vEnhance/tsqx.git@v2.0.0'
~~~

## Your first figure

Save the following as triangle.tsqx.

~~~tsqx
A = (1, 3)
B = (0, 0)
C = (4, 0)
D = foot A B C
A--B--C--cycle
A--D / dashed
~~~

Lines 1–3 define three free points. The fourth line computes the foot of the altitude from A to line BC. The fifth closes the triangular outline; the last draws the altitude as a dashed segment. Change just A to see which parts of the figure depend on it.

With Asymptote and a TeX distribution installed, compile to a vector PDF.

~~~bash
tsqx -p triangle.tsqx > triangle.asy
asy -f pdf triangle.asy
~~~

The examples with semantic pens need [ldgeo and a theme](/themes.html). For those examples, download the self-contained .asy file from the Playground. Run ${code("tsqx --version")} and ${code("asy --version")} if either executable is missing or an option behaves unexpectedly.

## Embed a preview in JavaScript

The [TSQX Core SDK](${sdkUrl}) exposes the same TypeScript engine used in TSQX Compiler. It supports ESM in browsers, Web Workers and Node.js. Check npm for the published version before installing.

~~~bash
npm view tsqx-core version
npm install tsqx-core
~~~

You can build and install the SDK without an npm account. In the Compiler checkout, build the package from the repository root.

~~~bash
${sdkBuild}
~~~

From your application, run ${code("npm install /path/to/tsqx-compiler/dist/tsqx-core-<version>.tgz")}, replacing the path and version with the generated archive. Then import the SDK as usual.

~~~js
${sdkExample}
~~~

Check diagnostics and the constraint report before displaying the output. The result can include transpiled Asymptote as **result.transpiled?.asy**. A browser preview only covers the supported language subset. Use Asymptote and TeX for publication output. See the [worker integration](https://github.com/YZDame/tsqx-guide/blob/main/site/play/worker.js) for rendering off the main thread and applying edits.`,
  ],
  [
    "V2 syntax and constructions",
    `## Points and labels

A line such as ${code("A NE = (1, 2)")} places the label northeast of $A$. A numeric direction is measured in degrees. Use **dir 105** to construct a point on the unit circle. The operator ${code(":=")} defines a helper without a visible dot and label. Use ${code("d=")} for a dot only, ${code("l=")} for a label only and ${code("dl=")} to request both explicitly. The default direction points away from the origin. Use ${code("4E2N")} to weight compass directions or ${code("1.5R30")} to scale a 30-degree displacement. Names such as ${code("M_a")} and ${code("F'")} become math labels.

The ${code("~triangle A B C")} macro places vertices on the unit circle at $110^\\circ$, $210^\\circ$ and $330^\\circ$. The ${code("~regular")} macro distributes the named vertices evenly, starting at the top.

## Dependencies

~~~tsqx
A = dir 105
B = dir 215
C = dir 330
M = midpoint B--C
D = foot A B C
O = circumcenter A B C
A--B--C--cycle
A--D / dashed
CP O A
~~~

The foot $D$ lies on the line through $B,C$, possibly outside the segment. Moving $A$ recomputes the foot and circumcenter. The path ${code("CP O A")} draws the circle centered at $O$ through $A$.

## Paths and intersections

Join vertices with ${code("--")} and close a polygon with ${code("--cycle")}. A slash introduces a pen. Use **extension A B C D** for the intersection of two lines. The constructors **incenter**, **orthocenter** and **centroid** take three vertices. To draw circles, use **circumcircle A B C**, **incircle A B C**, or **CR O r** for a circle of radius **r**. Use **refl P A B** to reflect P in line AB and **reflpoint P M** to reflect P through M.

Use **second O A P** for the other intersection of line AP with the circle centered at O through A. This identifies the known point explicitly. **IP** and **OP** choose intersections in path order. The [tangent example](/lesson-6.html) uses the ldgeo helper **otherPt** when a circle path is already available.

## Expression rules

- Put coordinates in parentheses, as in **(1, 2)**. Use **#** for a TSQX comment.
- Spaces separate shorthand function arguments. **foot A B C** and **foot(A, B, C)** call the same construction. A space before the parenthesis changes how the argument is parsed.
- **f A -B** passes two arguments; **f A - B** passes one difference. Parenthesize shorthand calls before multiplying them, as in **2*(foot A B C)**.
- Use ${code("B/2")} for division and a slash with spaces on both sides for styles. For example, ${code("A--B/2 / red")} draws a red segment to the scaled point.
- Use a stroke after one slash, or a fill and stroke after two. Put fills before subsequent line work so they stay underneath it. A bare number in the fill is its opacity.

Consult the [V2 specification](https://github.com/vEnhance/tsqx/blob/v2.0.0/docs/SPEC.md) for the full grammar.`,
  ],
  [
    "Native code and checks",
    `## Escape to Asymptote

A leading exclamation mark passes a statement to Asymptote. End the statement with a semicolon in the source. The browser evaluates a supported subset only. Custom functions and loops require local compilation. Shorthand geometry commands expand only in TSQX statements. In native Asymptote use expressions such as **projection(A, B)*P** and **circle(O, r)**.

The upstream CLI flags ${code("-p")} (preamble), ${code("-s 7.5cm")} (output width), ${code("-b")} (soft labels), and ${code("-t")} (omit the source comment block) control the generated Asymptote. The **ldgeo** library adds semantic pens, tangent and intersection helpers and geometric assertions. The theme wrapper loads it for the examples.

## Test the construction

~~~tsqx
!check_perp(A, D, B, C, "AD perpendicular to BC");
!check_collinear(O, G, H, "Euler line");
~~~

These lines assume the points from [the Euler line example](/lesson-2.html) and the ldgeo library. Use **check_cyclic** for concyclicity and **check_equal_dist** for length comparisons. A numerical check applies to this configuration. A proof must cover all admissible positions. Useful checks include **check_parallel** for opposite sides and **check_on_circle** when you know the center and a point on the circle. If a check fails, examine the reported deviation before changing the tolerance.`,
  ],
  [
    "Drawing with AI",
    `## From statement to figure

Give the [drawing skill](https://github.com/YZDame/tsqx-gen-skill) the hypotheses, free points and required labels. Ask for V2 source with explicit checks. Avoid assuming the conclusion in the construction.

~~~bash
npx skills add YZDame/tsqx-gen-skill -a codex -g
~~~

Restart Codex after installation. Ask the skill to separate the givens from layout choices, return runnable source, and name assumptions and open questions. Review the generated source before rendering. Move a free point to check that each dependent object follows the intended definition. Then compile the source with Asymptote to validate any features that require the full engine.

## Reflections and intersections

Try this prompt.

> Let $B=(0,0)$, $C=(4,0)$ and $A=(3,3)$. Construct the foot $D$ on $BC$ and the midpoint $M$ of $BC$. Reflect $A$ across $BC$ to obtain $P$ and across $M$ to obtain $Q$. Find the other intersection of $BA$ with the circle centered at $M$ through $B$.

Move $A$ to $(1,2)$. Verify $D=(1,0)$, $P=(1,-2)$ and $Q=(3,-2)$. The interactive checks use $P=2D-A$ and $Q=2M-A$. Reset restores the fixed assertions.

## Verify from the command line

From a checkout of the Guide, compile the archived reflection example with the upstream CLI and inspect the first diagnostic if a fixed assertion fails.

~~~bash
tsqx -p book/examples/figures/reflection.tsqx > reflection.asy
asy -f pdf reflection.asy
~~~`,
  ],
  [
    "Themes and semantic pens",
    `## Style by role

Use **given** for the original figure, **aux** for construction lines, **key** for the main relation and **mark** for angle marks. A fill precedes the outline, as in **A--B--C--cycle / fill1 / given**.

## Change the palette

Switch themes in the preview of the [nine-point circle](/lesson-4.html). Explicit colors such as blue are independent of semantic pens. The canvas background applies to SVG and PNG. Publication output uses the selected pens on paper. Use **okabe-ito** for colorblind-aware contrast, **latte** or **tol-muted** for a softer palette, **matlab** for stronger engineering-style color, or **colormath** for deeper print tones. Use **print** for monochrome handouts.

Use **aux2** and **circ2** when a second auxiliary role needs a different line style. A project-level **.tsqxrc.json** can set a shared theme or figure width; pass a command-line value to override it for an individual build.

## Local workflow

From a checkout of [TSQX Guide](https://github.com/YZDame/tsqx-guide), run the following to build the examples with the bundled ldgeo library.

~~~bash
python3 book/scripts/build_tsqx.py book/examples/figures/ --theme okabe-ito --standalone
~~~`,
  ],
  [
    "Export and LaTeX",
    String.raw`## Choose a format

Download .tsqx for editing, SVG for scalable web graphics or PNG for slides. For a typeset figure, review the exported .asy source and run **asy -f pdf figure.asy** with TeX installed. Never execute untrusted Asymptote.

## Include a PDF

Load the graphicx package in your preamble and insert the diagram at the intended print width.

~~~latex
\includegraphics[width=7.5cm]{figures/figure.pdf}
~~~

## Batch builds

Use compact (5.5 cm), standard (7.5 cm) or wide (11.5 cm) according to your layout.

~~~bash
python3 book/scripts/build_tsqx.py book/examples/figures/ --scale standard --output-dir /tmp/out --check-png
~~~

The PNG check requires Poppler. For predictable sizing, match the Asymptote width to the **includegraphics** width. Batch builds preserve the sources and can place generated figures in a separate output directory.

Run **npm run build** in the Guide repository to generate the English book alongside the site. The command uses Pandoc and pdfLaTeX for the book. Run **sh book/examples/build.sh** with Asymptote, the upstream CLI, latexmk, XeLaTeX and CJK fonts to rebuild the Chinese manual.`,
  ],
  [
    "Troubleshooting",
    `## No preview

Choose a diagnostic line to locate the error. Check the spelling and order of point definitions. If two points coincide or a triangle becomes collinear, move a free point back or reset. Some constructions, including [custom bisection](/lesson-8.html), require Asymptote.

## Missing pens or PDF

For unknown pens, export .asy with the library included. Run ${code("asy --version")} and ${code("pdflatex --version")} from the same environment used to build. Check the first error in the log. Install Poppler if PDF works but raster conversion fails.

## Different geometry

Check the chosen branch of each intersection and whether a foot is on a line or segment. Use a known point to identify the other intersection. Compare the archived drawing with the original source before changing several parameters at once.`,
  ],
];
export const cases = [
  [
    "Incenter and contact points",
    "Construct the incenter $I$ of $ABC$. Drop perpendiculars to the three sides to locate the contact points $D,E,F$.",
    `Start with ${code("~triangle A B C")}. The three checks verify that $ID$ is perpendicular to $BC$ and $ID=IE=IF$. Use **rightanglemark** to mark the foot.`,
  ],
  [
    "Orthic triangle and Euler line",
    "The orthic triangle $DEF$ joins the feet of the three altitudes. The example projects their intersection $H$ onto the three sidelines.",
    "Vary a vertex with **dir**. The circumcenter $O$, centroid $G$ and orthocenter $H$ remain collinear. Check both the altitude and the Euler line.",
  ],
  [
    "The arc midpoint lemma",
    "Let $L$ bisect the arc $BC$ opposite $A$. The incenter $I$ and the excenter $I_A$ are reflections across $L$.",
    "For the chosen angles $210^\\circ$ and $330^\\circ$, set $L$ at $270^\\circ$. Construct $I_A=2L-I$ and check $LB=LI=LC=LI_A$. If you move $B$ or $C$, recompute the arc midpoint. Draw fills before outlines.",
  ],
  [
    "Nine-point circle",
    "The side midpoints, altitude feet and midpoints of $AH,BH,CH$ lie on one circle, where $H$ is the orthocenter.",
    "Construct its center $N$ as the circumcenter of $M_aM_bM_c$. Use **check_cyclic** to test each foot against the midpoint triangle. Drag $A$ to see the dependent points move.",
  ],
  [
    "Radical axes and radical center",
    "Each pair of circles has a line of equal power. The three axes meet at the radical center $R$ in this configuration.",
    "Define paths with native statements. Intersect the first two axes with **IP r12 r23**. Check that $R$ lies on the third axis and that the first axis is perpendicular to the line of centers.",
  ],
  [
    "Tangents and the symmedian",
    "Tangents at $B$ and $C$ meet at $T$. Compare the median $AM$ with the symmedian $AT$.",
    "Use **perpPt** for the tangent directions and **extension** for $T$. The helper **otherPt w A T** excludes the known point $A$ to find $K$. Mark $BM=MC$ with matching ticks.",
  ],
  [
    "Polars and harmonic division",
    "Tangents from $P$ touch the circle at $A,B$. A secant through $P$ cuts the circle at $C,D$ and the polar $AB$ at $Q$.",
    "Select the two branches of **tangentPtR** and find $D$ with **otherPt**. The harmonic relation is $(P,Q;C,D)=-1$. The code checks tangency and collinearity.",
  ],
  [
    "Solving an angle by bisection",
    String.raw`Find $P$ on $BC$ so that $\angle BAP=2\angle ACB$.`,
    "In this triangle the angle changes monotonically along the segment and brackets the target. The native function bisects the interval 60 times, then returns the point to TSQX. Compile locally to verify that the angle error is below $10^{-6}$ degrees.",
  ],
];
