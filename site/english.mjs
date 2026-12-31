export const tutorials = [
  [
    "Getting started",
    `## Start in the browser

Open the [Playground](/en/playground.html), choose a construction and move a blue handle. Edit the source to see the geometry update. Reset restores the exact archived file. Download your edits before leaving.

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

With Asymptote and a TeX distribution installed, compile to a vector PDF.

~~~bash
tsqx -p triangle.tsqx > triangle.asy
asy -f pdf triangle.asy
~~~

The examples with semantic pens need [ldgeo and a theme](/en/themes.html). For those examples, download the self-contained .asy file from the Playground.`,
  ],
  [
    "V2 syntax and constructions",
    `## Points and labels

A line such as **A NE = (1, 2)** places the label northeast of $A$. A numeric direction is measured in degrees. Use **dir 105** to construct a point on the unit circle. The operator **:=** defines a helper without a visible dot and label.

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

The foot $D$ lies on the line through $B,C$, possibly outside the segment. Moving $A$ recomputes the foot and circumcenter. The path **CP O A** draws the circle centered at $O$ through $A$.

## Paths and intersections

Join vertices with **--** and close a polygon with **--cycle**. A slash introduces a pen. Use **extension A B C D** for the intersection of two lines. For a known point on a circle, see [the second intersection](/en/lesson-6.html). Consult the [V2 specification](https://github.com/vEnhance/tsqx/blob/v2.0.0/docs/SPEC.md) for the full grammar.`,
  ],
  [
    "Native code and checks",
    `## Escape to Asymptote

A leading exclamation mark passes a statement to Asymptote. End the statement with a semicolon in the source. The browser evaluates a supported subset only. Custom functions and loops require local compilation.

## Test the construction

~~~tsqx
!check_perp(A, D, B, C, "AD perpendicular to BC");
!check_collinear(O, G, H, "Euler line");
~~~

These lines assume the points from [the Euler line example](/en/lesson-2.html) and the ldgeo library. Use **check_cyclic** for concyclicity and **check_equal_dist** for length comparisons. A numerical check applies to this configuration. A proof must cover all admissible positions.`,
  ],
  [
    "Drawing with AI",
    `## From statement to figure

Give the [drawing skill](https://github.com/YZDame/tsqx-gen-skill) the hypotheses, free points and required labels. Ask for V2 source with explicit checks. Avoid assuming the conclusion in the construction.

## Reflections and intersections

Try this prompt.

> Let $B=(0,0)$, $C=(4,0)$ and $A=(3,3)$. Construct the foot $D$ on $BC$ and the midpoint $M$ of $BC$. Reflect $A$ across $BC$ to obtain $P$ and across $M$ to obtain $Q$. Find the other intersection of $BA$ with the circle centered at $M$ through $B$.

Move $A$ to $(1,2)$. Verify $D=(1,0)$, $P=(1,-2)$ and $Q=(3,-2)$. The interactive checks use $P=2D-A$ and $Q=2M-A$. Reset restores the fixed assertions.`,
  ],
  [
    "Themes and semantic pens",
    `## Style by role

Use **given** for the original figure, **aux** for construction lines, **key** for the main relation and **mark** for angle marks. A fill precedes the outline, as in **A--B--C--cycle / fill1 / given**.

## Change the palette

Switch themes in the preview of the [nine-point circle](/en/lesson-4.html). Explicit colors such as blue are independent of semantic pens. The canvas background applies to SVG and PNG. Publication output uses the selected pens on paper.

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

The PNG check requires Poppler. Run **sh book/examples/build.sh** in the repository to rebuild the Chinese manual.`,
  ],
  [
    "Troubleshooting",
    `## No preview

Choose a diagnostic line to locate the error. Check the spelling and order of point definitions. If two points coincide or a triangle becomes collinear, move a free point back or reset. Some constructions, including [custom bisection](/en/lesson-8.html), require Asymptote.

## Missing pens or PDF

For unknown pens, export .asy with the library included. Run **asy --version** and **pdflatex --version** from the same environment used to build. Check the first error in the log. Install Poppler if PDF works but raster conversion fails.

## Different geometry

Check the chosen branch of each intersection and whether a foot is on a line or segment. Use a known point to identify the other intersection. Compare the archived drawing with the original source before changing several parameters at once.`,
  ],
];
export const cases = [
  [
    "Incenter and contact points",
    "Construct the incenter $I$ of $ABC$. Drop perpendiculars to the three sides to locate the contact points $D,E,F$.",
    "Start with **~triangle A B C**. The three checks establish that $ID$ is perpendicular to $BC$ and $ID=IE=IF$. Use **rightanglemark** to mark the foot.",
  ],
  [
    "Orthic triangle and Euler line",
    "Drop perpendiculars from the orthocenter $H$ to obtain the orthic triangle $DEF$.",
    "Vary a vertex with **dir**. The circumcenter $O$, centroid $G$ and orthocenter $H$ remain collinear. Check both the altitude and the Euler line.",
  ],
  [
    "The arc midpoint lemma",
    "Let $L$ bisect the arc $BC$ opposite $A$. The incenter $I$ and the excenter $I_A$ are reflections across $L$.",
    "For the chosen angles $210°$ and $330°$, set $L$ at $270°$. Construct $I_A=2L-I$ and check $LB=LI=LC=LI_A$. If you move $B$ or $C$, recompute the arc midpoint. Draw fills before outlines.",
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
    "In this triangle the angle changes monotonically along the segment and brackets the target. The native function bisects the interval 60 times, then returns the point to TSQX. Compile locally to check the tolerance $10^{-6}$.",
  ],
];
