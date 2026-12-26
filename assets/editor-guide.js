// What the "?" in the editor shows. Loaded when it is first opened.
// Each section: { title, text (HTML), examples: [{ label?, code, insert? }] }.
// `insert: false` is for code that belongs elsewhere than at the caret.
const tex = String.raw;

export const TEMPLATES = {
  post: { label: 'Post', about: 'Sections, maths, a figure, a table, code and references', files: ['main.tex', 'assets/example.svg'] },
  paper: { label: 'Paper', about: 'Two columns, authors, \\input files and a .bib', files: ['main.tex', 'sections/introduction.tex', 'references.bib', 'assets/example.svg'] },
  slides: { label: 'Slides', about: 'A beamer deck', files: ['main.tex', 'assets/example.svg'] },
};

export const MANUAL = 'hatex/docs/';

export const GUIDE = [
  {
    title: 'The first lines',
    text: `<p>Comment lines at the top of <code>main.tex</code> say what the list of posts shows. LaTeX ignores them.</p>
      <p>The tag is also the folder of the post. Without an excerpt, the start of the text is used.</p>`,
    examples: [{ insert: false, code: tex`% ---
% title: What I learned
% date: 2026-01-31
% tag: Math
% excerpt: One sentence for the list of posts.
% ---` }],
  },
  {
    title: 'Text and sections',
    text: `<p>A blank line starts a paragraph. <code>\\documentclass</code> and the preamble are optional; <code>\\newcommand</code> works anywhere.</p>`,
    examples: [
      { label: 'Section', code: tex`\section{Background}\label{sec:background}
Some \textbf{bold}, \emph{emphasised} and \texttt{fixed-width} text,
a \href{https://arxiv.org}{link} and a note\footnote{At the end of the post.}.` },
      { label: 'List', code: tex`\begin{itemize}
  \item One point.
  \item Another. Use \texttt{enumerate} for numbers.
\end{itemize}` },
    ],
  },
  {
    title: 'Maths',
    text: `<p><code>$…$</code> in a line, <code>\\[…\\]</code> on its own, and the numbered environments. Refer to an equation with <code>\\eqref</code>.</p>`,
    examples: [
      { label: 'Equation', code: tex`\begin{equation}\label{eq:score}
  s_\theta(x_t, t) = \nabla_{x_t} \log p_t(x_t)
\end{equation}` },
      { label: 'Aligned', code: tex`\begin{align}
  a &= b + c \label{eq:first} \\
    &= d
\end{align}` },
    ],
  },
  {
    title: 'Figures',
    text: `<p>Paste an image, drop it on the source, or use <b>Files ▸ Add files</b>. It goes into <code>assets/</code> of this post, and readers fetch it when they get to it. PNG, JPG, WebP, SVG, GIF and PDF all work.</p>
      <p>A figure whose file is missing shows an empty frame; the rest of the post is not affected.</p>`,
    examples: [
      { label: 'One figure', code: tex`\begin{figure}[t]
  \centering
  \includegraphics[width=0.8\linewidth]{assets/example.svg}
  \caption{What to see here.}\label{fig:example}
\end{figure}` },
      { label: 'Side by side', code: tex`\begin{figure}[t]
  \begin{subfigure}{0.48\linewidth}
    \includegraphics[width=\linewidth]{assets/left.png}
    \caption{Before}
  \end{subfigure}
  \hfill
  \begin{subfigure}{0.48\linewidth}
    \includegraphics[width=\linewidth]{assets/right.png}
    \caption{After}
  \end{subfigure}
  \caption{Two pictures under one number.}\label{fig:pair}
\end{figure}` },
    ],
  },
  {
    title: 'Tables',
    text: `<p><code>booktabs</code> rules, <code>\\multicolumn</code>, <code>\\multirow</code>, <code>tabularx</code> and coloured cells work.</p>`,
    examples: [{ code: tex`\begin{table}[t]
  \centering
  \caption{Results. Lower is better.}\label{tab:results}
  \begin{tabular}{lcc}
    \toprule
    Method & FID & NFE \\
    \midrule
    Baseline & 4.21 & 50 \\
    \textbf{Ours} & \textbf{2.97} & \textbf{10} \\
    \bottomrule
  \end{tabular}
\end{table}` }],
  },
  {
    title: 'References',
    text: `<p><b>Menu ▸ References</b> turns BibTeX, a DOI or an arXiv link into an entry. Or keep a <code>.bib</code> file among the files of the post and name it at the end.</p>`,
    examples: [
      { label: 'From a .bib file', code: tex`\bibliographystyle{plainnat}
\bibliography{references}` },
      { label: 'In the text', code: tex`\begin{thebibliography}{9}
\bibitem{ho2020} J. Ho, A. Jain, and P. Abbeel. Denoising Diffusion Probabilistic Models. In \emph{NeurIPS}, 2020.
\end{thebibliography}` },
    ],
  },
  {
    title: 'Theorems and algorithms',
    text: `<p><code>theorem</code>, <code>lemma</code>, <code>proposition</code>, <code>definition</code>, <code>example</code>, <code>remark</code> and <code>proof</code> are ready to use. <code>\\newtheorem</code> adds others.</p>`,
    examples: [
      { label: 'Theorem', code: tex`\begin{theorem}[A name]\label{thm:main}
State what holds.
\end{theorem}
\begin{proof}
Say why.
\end{proof}` },
      { label: 'Algorithm', code: tex`\begin{algorithm}[t]
  \caption{Training}\label{alg:train}
  \begin{algorithmic}[1]
    \Require data $p$, step size $\eta$
    \While{not converged}
      \State $x \sim p$
      \State $\theta \gets \theta - \eta \nabla_\theta \ell(x)$
    \EndWhile
  \end{algorithmic}
\end{algorithm}` },
    ],
  },
  {
    title: 'Code',
    text: `<p><code>lstlisting</code>, <code>minted</code> and <code>verbatim</code>. Readers get a copy button.</p>`,
    examples: [{ code: tex`\begin{lstlisting}[language=Python]
def step(x, t):
    return x - model(x, t)
\end{lstlisting}` }],
  },
  {
    title: 'TikZ',
    text: `<p>Pictures are compiled with real TeX in the preview; the first one takes a few seconds. Saving puts the result into the item, so readers get a picture at once.</p>`,
    examples: [{ code: tex`\begin{center}
\begin{tikzpicture}[node distance=2.4cm]
  \node[draw, rounded corners] (x) {$x_t$};
  \node[draw, rounded corners, right of=x] (y) {$x_{t-1}$};
  \draw[->] (x) -- (y);
\end{tikzpicture}
\end{center}` }],
  },
  {
    title: 'Slides',
    text: `<p>A post with <code>\\documentclass{beamer}</code> is a deck. Start from the Slides template. Then every slide is a frame:</p>`,
    examples: [{ code: tex`\begin{frame}{One idea per slide}
  \begin{itemize}
    \item<1-> A point
    \item<2-> Another one
  \end{itemize}
\end{frame}` }],
  },
  {
    title: 'A conference paper',
    text: `<p>Bring it as it is: <b>Files ▸ Import</b> takes the zip of Overleaf or the <code>.tar.gz</code> of arXiv, with its style files, <code>\\input</code> files, <code>.bib</code> or <code>.bbl</code> and figures. NeurIPS, ICML, ICLR, CVPR, ICCV, ECCV, ACL, EMNLP, AAAI, IJCAI, KDD and other ACM, IEEE and JMLR papers have been tried.</p>
      <p>The import adds the first lines from <code>\\title</code> and the abstract; look them over. Commands that are not understood keep their text, and an <code>\\input</code> file that is missing is left out. <b>Problems</b> lists both.</p>`,
  },
  {
    title: 'What is saved',
    text: `<p>A post is one zip file, an <i>item</i>: the text first, so that it shows at once, then the figures.</p>
      <pre>items/Math/What-I-learned.zip
├─ main.tex      the post
├─ sections/…    other text, if any
├─ assets/…      figures
└─ tikz/…        compiled pictures</pre>
      <p><b>Save</b> packs it in this browser. <b>Publish</b> pushes it to GitHub with the list of posts.</p>
      <p>To write elsewhere, download a template or this item from <b>Files</b>, and work on it with your own editor and LaTeX. Then import the zip here, or upload it to <code>items/&lt;Tag&gt;/</code> on GitHub, where an Action adds it to the list.</p>`,
  },
  {
    title: 'Keys',
    text: `<table>
      <tr><td><kbd>⌘/Ctrl S</kbd></td><td>compile</td></tr>
      <tr><td><kbd>⌘/Ctrl F</kbd></td><td>find and replace</td></tr>
      <tr><td><kbd>Tab</kbd></td><td>expand a snippet (<b>Menu ▸ Snippets</b>), then go to its next field</td></tr>
      <tr><td>double-click in the preview</td><td>go to its source</td></tr>
      <tr><td><b>Light</b> / <b>Dark</b> above the preview</td><td>show the paper in the other colours, to check both. The site keeps its own theme.</td></tr>
      <tr><td>right-click in the source</td><td>formats and insertions</td></tr>
    </table>`,
  },
];
